window.BrainRenderer = (() => {
const { BRAIN_REGIONS, BRAIN_PATHWAYS, REGION_ORDER } = window.BrainData;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Smooth gyri/sulci folding field for realistic wrinkled cortex appearance
function sulcusNoise(x, y, z) {
  const w1 = Math.sin(x * 11.2 + Math.cos(z * 8.4) * 1.4) * Math.cos(y * 10.6 + z * 4.2);
  const w2 = Math.sin(z * 14.5 - y * 9.8) * Math.sin(x * 9.1 + y * 5.7);
  const w3 = Math.cos((x + y + z) * 12.1);
  return (w1 * 0.48 + w2 * 0.34 + w3 * 0.18);
}

// Sculpt a unit hemisphere direction into an anatomically recognizable brain lobe shape
function sculptCortexPoint(nx, ny, nz, side) {
  // Base ellipsoid proportions: slightly taller in back-middle, elongated front-back
  let x = nx * 0.48;
  let y = ny * 0.72;
  let z = nz * 1.18;

  // Flatten the medial longitudinal fissure wall so hemispheres nest closely
  if (x * side < 0) {
    x *= 0.24;
  } else {
    x += side * 0.08;
  }

  // Push outward laterally to create natural rounded hemisphere width
  x += side * Math.max(0, 1 - Math.abs(ny) * 0.85) * 0.26 * (nx * side > -0.1 ? 1 : 0.1);

  // Frontal lobe rounding & slight downward taper
  if (z > 0.3) {
    const f = clamp((z - 0.3) / 0.88, 0, 1);
    x *= 1 - f * 0.16;
    if (y < 0) y *= 1 - f * 0.48;
  }

  // Occipital lobe taper & tuck above cerebellum
  if (z < -0.35) {
    const b = clamp((-z - 0.35) / 0.85, 0, 1);
    x *= 1 - b * 0.2;
    if (y < 0) y = Math.max(y, -0.34 + b * 0.28);
  }

  // Temporal lobe bulge on lower lateral sides (middle z)
  const tempMask =
    Math.exp(-Math.pow((z + 0.04) / 0.56, 2)) *
    Math.exp(-Math.pow((y + 0.24) / 0.26, 2)) *
    clamp(nx * side, 0, 1);
  x += side * tempMask * 0.24;
  y -= tempMask * 0.2;

  // Sylvian fissure (lateral sulcus groove above temporal lobe)
  const sylvianMask =
    Math.exp(-Math.pow((y + 0.01 - z * 0.14) / 0.08, 2)) *
    Math.exp(-Math.pow((z - 0.05) / 0.48, 2)) *
    clamp(nx * side, 0, 1);
  x -= side * sylvianMask * 0.065;

  // Slight arch on superior curve
  y += Math.exp(-Math.pow(z / 0.9, 2)) * 0.1;

  // Carve subtle ventral concavity for brainstem/limbic interior
  if (y < -0.22 && Math.abs(x) < 0.34 && z > -0.35 && z < 0.42) {
    y += 0.14;
  }

  // Apply organic cortical folds (gyri/sulci)
  const fold = sulcusNoise(x * 1.15, y * 1.15, z * 1.15);
  const bump = fold * 0.036;
  const len = Math.hypot(x, y, z) || 1;
  x += (x / len) * bump;
  y += (y / len) * bump;
  z += (z / len) * bump;

  return { x, y, z, fold };
}

class BrainRenderer {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onSelectRegion = callbacks.onSelectRegion || (() => {});
    this.onHoverRegion = callbacks.onHoverRegion || (() => {});

    // Camera orbit angles (radians). Starting on a dramatic 3/4 side view facing right
    this.yaw = 0.62;
    this.pitch = 0.18;
    this.targetYaw = 0.62;
    this.targetPitch = 0.18;
    this.zoom = 1.0;
    this.targetZoom = 1.0;

    this.autoOrbit = true;
    this.showLabels = true;
    this.xray = 0.25; // 0 = rich cortical shell, 1 = deep limbic X-ray
    this.targetXray = 0.25;

    this.isDragging = false;
    this.dragMoved = false;
    this.lastPointer = { x: 0, y: 0 };

    this.selectedRegionId = null;
    this.hoveredRegionId = null;

    // Live vs target activations for buttery smooth glow transitions
    this.currentAct = {};
    this.targetAct = {};
    for (const id of REGION_ORDER) {
      this.currentAct[id] = id === 'thalamus' ? 0.26 : 0.12;
      this.targetAct[id] = this.currentAct[id];
    }

    this.projectedRegions = [];
    this.pulses = [];
    this.time = 0;
    this.audioLevel = 0;
    this.targetAudioLevel = 0;
    this.phase = 'idle';
    this.density = 'max'; // 'high' | 'max'
    this.lastFrame = performance.now();
    this.rafId = null;

    this._buildGeometry();
    this._bindEvents();
    this._resize();
    this.start();
  }

  _buildGeometry() {
    const rand = seededRand(421337);
    const isMax = this.density === 'max';
    this.surfacePoints = [];
    this.sulcusEdges = [];

    // 1. Two cerebral hemispheres (high-density Fibonacci sphere sampling + sculpting)
    const perHemi = isMax ? 2600 : 1280;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (const side of [-1, 1]) {
      for (let i = 0; i < perHemi; i++) {
        const t = i / (perHemi - 1);
        const ny = 1 - t * 2;
        const r = Math.sqrt(Math.max(0, 1 - ny * ny));
        const theta = golden * i + (side === 1 ? 0.7 : 0);
        const nx = Math.cos(theta) * r;
        const nz = Math.sin(theta) * r;
        const p = sculptCortexPoint(nx, ny, nz, side);

        // Precompute influence weights from nearby brain regions
        const weights = [];
        for (const id of REGION_ORDER) {
          const reg = BRAIN_REGIONS[id];
          if (id === 'cerebellum' || id === 'brainstem') continue;
          let minD = Infinity;
          for (const h of reg.hemispheres) {
            const d = Math.hypot(p.x - h.x, p.y - h.y, p.z - h.z);
            if (d < minD) minD = d;
          }
          const sigma = reg.isDeep ? reg.radius * 2.1 : reg.radius * 1.65;
          const w = Math.exp(-(minD * minD) / (2 * sigma * sigma));
          if (w > 0.08) weights.push({ id, w });
        }
        weights.sort((a, b) => b.w - a.w);

        this.surfacePoints.push({
          x: p.x,
          y: p.y,
          z: p.z,
          part: 'cortex',
          side,
          fold: p.fold,
          size: (isMax ? 1.08 : 1.32) + (p.fold > 0.15 ? 0.55 : 0) + rand() * 0.42,
          weights: weights.slice(0, 3),
        });
      }
    }

    // 2. Cerebellum lobes with distinctive horizontal folia grooves
    const cerebPerSide = isMax ? 520 : 280;
    for (const side of [-1, 1]) {
      for (let i = 0; i < cerebPerSide; i++) {
        const t = i / (cerebPerSide - 1);
        const ny = 1 - t * 2;
        const r = Math.sqrt(Math.max(0, 1 - ny * ny));
        const theta = golden * i * 1.15;
        let x = Math.cos(theta) * r * 0.31 + side * 0.25;
        let y = ny * 0.24 - 0.56;
        let z = Math.sin(theta) * r * 0.28 - 0.56;
        const folia = Math.sin(y * 54 + z * 10);
        z += folia * 0.014;
        y += folia * 0.008;
        this.surfacePoints.push({
          x,
          y,
          z,
          part: 'cerebellum',
          side,
          fold: folia * 0.55,
          size: (isMax ? 1.15 : 1.42) + rand() * 0.38,
          weights: [{ id: 'cerebellum', w: 1.0 }],
        });
      }
    }

    // 3. Brainstem (midbrain -> pons bulge -> medulla taper)
    const stemRings = isMax ? 32 : 24;
    const stemPerRing = isMax ? 20 : 18;
    for (let r = 0; r < stemRings; r++) {
      const u = r / (stemRings - 1);
      const y = lerp(-0.24, -1.08, u);
      const zCenter = lerp(-0.08, -0.26, u);
      const ponsBulge = Math.exp(-Math.pow((u - 0.35) / 0.16, 2)) * 0.08;
      const rad = lerp(0.18, 0.095, u) + ponsBulge;
      for (let k = 0; k < stemPerRing; k++) {
        const ang = (k / stemPerRing) * Math.PI * 2;
        const x = Math.cos(ang) * rad * 0.92;
        const z = zCenter + Math.sin(ang) * rad * (1 + ponsBulge * 1.4);
        this.surfacePoints.push({
          x,
          y,
          z,
          part: 'brainstem',
          side: 0,
          fold: 0.1,
          size: (isMax ? 1.18 : 1.4) + rand() * 0.32,
          weights: [
            { id: 'brainstem', w: 0.95 },
            { id: 'hypothalamus', w: Math.max(0, 0.45 - u * 0.8) },
          ],
        });
      }
    }

    // 4. Deep-brain volumetric nuclei clusters (Amygdala, Hippocampus, NAcc, Thalamus, Hypothalamus, Insula)
    const deepCount = isMax ? 85 : 34;
    for (const id of REGION_ORDER) {
      const reg = BRAIN_REGIONS[id];
      if (!reg.isDeep || id === 'brainstem') continue;
      for (const h of reg.hemispheres) {
        for (let i = 0; i < deepCount; i++) {
          const u = rand() * Math.PI * 2;
          const v = Math.acos(2 * rand() - 1);
          const rr = Math.pow(rand(), 0.45) * reg.radius * 0.85;
          this.surfacePoints.push({
            x: h.x + Math.sin(v) * Math.cos(u) * rr,
            y: h.y + Math.sin(v) * Math.sin(u) * rr,
            z: h.z + Math.cos(v) * rr * 1.15,
            part: 'deep',
            side: h.x < 0 ? -1 : 1,
            fold: 0.35,
            size: 1.05 + rand() * 0.5,
            weights: [{ id, w: 1.0 }],
          });
        }
      }
    }

    // 5. Corpus callosum arch bridging both hemispheres (inter-hemispheric fibers)
    const ccArch = isMax ? 24 : 12;
    const ccSteps = isMax ? 18 : 10;
    for (let a = 0; a < ccArch; a++) {
      const z = lerp(-0.55, 0.52, a / (ccArch - 1));
      const archY = 0.24 + Math.sin((a / (ccArch - 1)) * Math.PI) * 0.14;
      for (let s = 0; s < ccSteps; s++) {
        const u = s / (ccSteps - 1);
        const x = lerp(-0.34, 0.34, u);
        const y = archY - Math.pow(x, 2) * 0.45 + (rand() - 0.5) * 0.03;
        this.surfacePoints.push({
          x,
          y,
          z: z + (rand() - 0.5) * 0.025,
          part: 'deep',
          side: 0,
          fold: 0.2,
          size: 0.92 + rand() * 0.32,
          weights: [
            { id: 'acc', w: Math.max(0.2, 1 - Math.abs(z - 0.25) * 1.6) },
            { id: 'pfc', w: Math.max(0.15, z * 0.9) },
            { id: 'hippocampus', w: Math.max(0.15, -z * 0.85) },
          ],
        });
      }
    }

    this.neuronCount = this.surfacePoints.length;

    // 4. Build curved anatomical neural pathways (bilateral where applicable)
    this.pathCurves = [];
    for (const [fromId, toId] of BRAIN_PATHWAYS) {
      const fromReg = BRAIN_REGIONS[fromId];
      const toReg = BRAIN_REGIONS[toId];
      if (!fromReg || !toReg) continue;

      const pairs = [];
      if (fromReg.hemispheres.length === 2 && toReg.hemispheres.length === 2) {
        pairs.push([fromReg.hemispheres[0], toReg.hemispheres[0]]);
        pairs.push([fromReg.hemispheres[1], toReg.hemispheres[1]]);
      } else if (fromReg.hemispheres.length === 2) {
        pairs.push([fromReg.hemispheres[0], toReg.hemispheres[0]]);
        pairs.push([fromReg.hemispheres[1], toReg.hemispheres[0]]);
      } else if (toReg.hemispheres.length === 2) {
        pairs.push([fromReg.hemispheres[0], toReg.hemispheres[0]]);
        pairs.push([fromReg.hemispheres[0], toReg.hemispheres[1]]);
      } else {
        pairs.push([fromReg.hemispheres[0], toReg.hemispheres[0]]);
      }

      for (const [p0, p2] of pairs) {
        const midX = (p0.x + p2.x) * 0.5;
        const midY = (p0.y + p2.y) * 0.5 + 0.08 + rand() * 0.08;
        const midZ = (p0.z + p2.z) * 0.5;
        const pts = [];
        for (let i = 0; i <= 10; i++) {
          const t = i / 10;
          const mt = 1 - t;
          pts.push({
            x: mt * mt * p0.x + 2 * mt * t * midX + t * t * p2.x,
            y: mt * mt * p0.y + 2 * mt * t * midY + t * t * p2.y,
            z: mt * mt * p0.z + 2 * mt * t * midZ + t * t * p2.z,
          });
        }
        this.pathCurves.push({ fromId, toId, pts });
      }
    }

    // 5. Seed subtle ambient neural dust
    this.ambientDust = Array.from({ length: 42 }, () => ({
      x: (rand() - 0.5) * 3.8,
      y: (rand() - 0.5) * 2.8,
      z: (rand() - 0.5) * 3.2,
      size: 0.8 + rand() * 1.3,
      speed: 0.15 + rand() * 0.35,
      phase: rand() * Math.PI * 2,
    }));
  }

  _bindEvents() {
    this._onResize = () => this._resize();
    window.addEventListener('resize', this._onResize);

    if (window.ResizeObserver && this.canvas.parentElement) {
      this._ro = new ResizeObserver(() => this._resize());
      this._ro.observe(this.canvas.parentElement);
    }

    this.canvas.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.dragMoved = false;
      this.lastPointer = { x: e.clientX, y: e.clientY };
      this.canvas.setPointerCapture(e.pointerId);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      if (this.isDragging) {
        const dx = e.clientX - this.lastPointer.x;
        const dy = e.clientY - this.lastPointer.y;
        if (Math.hypot(dx, dy) > 2.5) this.dragMoved = true;
        this.targetYaw += dx * 0.0075;
        this.targetPitch = clamp(this.targetPitch + dy * 0.0065, -1.2, 1.2);
        this.lastPointer = { x: e.clientX, y: e.clientY };
        return;
      }

      const hit = this._pickRegion(mx, my);
      const nextHover = hit ? hit.id : null;
      if (nextHover !== this.hoveredRegionId) {
        this.hoveredRegionId = nextHover;
        this.canvas.style.cursor = nextHover ? 'pointer' : 'grab';
        this.onHoverRegion(nextHover);
      }
    });

    this.canvas.addEventListener('pointerup', (e) => {
      const wasClick = !this.dragMoved;
      this.isDragging = false;
      try {
        this.canvas.releasePointerCapture(e.pointerId);
      } catch {}
      if (wasClick) {
        const rect = this.canvas.getBoundingClientRect();
        const hit = this._pickRegion(e.clientX - rect.left, e.clientY - rect.top);
        const nextId = hit ? (hit.id === this.selectedRegionId ? null : hit.id) : null;
        this.selectedRegionId = nextId;
        this.onSelectRegion(nextId);
      }
    });

    this.canvas.addEventListener('pointerleave', () => {
      this.hoveredRegionId = null;
      this.onHoverRegion(null);
    });

    this.canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.targetZoom = clamp(this.targetZoom - e.deltaY * 0.0008, 0.72, 1.65);
      },
      { passive: false }
    );
  }

  _resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth || 800;
    const h = parent.clientHeight || 600;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = w;
    this.height = h;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setActivations(activationMap, triggerBurst = true) {
    for (const id of REGION_ORDER) {
      this.targetAct[id] = clamp(activationMap[id] ?? 0.08, 0.04, 1);
    }
    if (triggerBurst) {
      this._spawnBurst();
    }
  }

  _spawnBurst() {
    // Launch a dramatic wave of signal pulses across the strongest pathways
    for (const curve of this.pathCurves) {
      const strength = Math.max(this.targetAct[curve.fromId] || 0, this.targetAct[curve.toId] || 0);
      if (strength > 0.45 && Math.random() < strength * 0.85) {
        this.pulses.push({
          curve,
          t: Math.random() * 0.2,
          speed: 0.55 + strength * 0.75 + Math.random() * 0.25,
          strength,
          color: BRAIN_REGIONS[curve.toId].rgb,
        });
      }
    }
    if (this.pulses.length > 140) {
      this.pulses.splice(0, this.pulses.length - 140);
    }
  }

  setView(preset) {
    switch (preset) {
      case 'side':
        this.targetYaw = 1.54;
        this.targetPitch = 0.06;
        this.targetXray = 0.2;
        this.targetZoom = 1.02;
        break;
      case 'front':
        this.targetYaw = 0.0;
        this.targetPitch = 0.1;
        this.targetXray = 0.28;
        this.targetZoom = 1.06;
        break;
      case 'top':
        this.targetYaw = 0.02;
        this.targetPitch = 1.18;
        this.targetXray = 0.24;
        this.targetZoom = 1.04;
        break;
      case 'xray':
        this.targetYaw = 0.72;
        this.targetPitch = 0.14;
        this.targetXray = 0.88;
        this.targetZoom = 1.1;
        break;
      default:
        this.targetYaw = 0.62;
        this.targetPitch = 0.18;
        this.targetXray = 0.25;
        this.targetZoom = 1.0;
    }
  }

  setSelectedRegion(id) {
    this.selectedRegionId = id;
  }

  setAutoOrbit(val) {
    this.autoOrbit = val;
  }

  setShowLabels(val) {
    this.showLabels = val;
  }

  setXray(val) {
    this.targetXray = clamp(val, 0, 1);
  }

  setAudioLevel(val) {
    this.targetAudioLevel = clamp(val || 0, 0, 1);
  }

  setPhase(phase) {
    this.phase = phase || 'idle';
  }

  setDensity(mode) {
    const next = mode === 'high' ? 'high' : 'max';
    if (next === this.density) return;
    this.density = next;
    this._buildGeometry();
  }

  getStats() {
    return {
      neurons: this.neuronCount,
      pathways: this.pathCurves.length,
      pulses: this.pulses.length,
      density: this.density,
    };
  }

  pulseBurst() {
    this._spawnBurst();
  }

  _project(x, y, z) {
    const cy = Math.cos(this.yaw);
    const sy = Math.sin(this.yaw);
    const cp = Math.cos(this.pitch);
    const sp = Math.sin(this.pitch);

    // Rotate around Y (yaw)
    const rx = x * cy - z * sy;
    const rz1 = x * sy + z * cy;
    // Rotate around X (pitch)
    const ry = y * cp - rz1 * sp;
    const rz = y * sp + rz1 * cp;

    const camDist = 4.25;
    const baseScale = Math.min(this.width, this.height) * 0.42 * this.zoom;
    const persp = camDist / (camDist - rz);

    return {
      sx: this.width * 0.5 + rx * baseScale * persp,
      sy: this.height * 0.51 - ry * baseScale * persp,
      z: rz,
      persp,
    };
  }

  _pickRegion(mx, my) {
    let best = null;
    let bestDist = 30;
    for (const r of this.projectedRegions) {
      const d = Math.hypot(mx - r.sx, my - r.sy);
      const hitRad = Math.max(18, r.radiusPx * 0.85);
      if (d < hitRad && d < bestDist) {
        bestDist = d;
        best = r;
      }
    }
    return best;
  }

  start() {
    const loop = (now) => {
      const dt = Math.min((now - this.lastFrame) / 1000, 0.05);
      this.lastFrame = now;
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  destroy() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this._onResize);
    if (this._ro) this._ro.disconnect();
  }

  update(dt) {
    this.time += dt;
    if (this.autoOrbit && !this.isDragging && !this.selectedRegionId) {
      this.targetYaw += dt * 0.14;
    }

    const smooth = 1 - Math.exp(-dt * 6.5);
    this.yaw = lerp(this.yaw, this.targetYaw, smooth);
    this.pitch = lerp(this.pitch, this.targetPitch, smooth);
    this.zoom = lerp(this.zoom, this.targetZoom, smooth);
    this.xray = lerp(this.xray, this.targetXray, smooth);

    const actSmooth = 1 - Math.exp(-dt * 4.2);
    for (const id of REGION_ORDER) {
      this.currentAct[id] = lerp(this.currentAct[id], this.targetAct[id], actSmooth);
    }

    const audioSmooth = 1 - Math.exp(-dt * 12);
    this.audioLevel = lerp(this.audioLevel, this.targetAudioLevel, audioSmooth);
    this.targetAudioLevel *= Math.exp(-dt * 3.5);

    // Extra live pulses while speaking loudly
    if (this.audioLevel > 0.22 && this.pulses.length < 110 && Math.random() < dt * 28 * this.audioLevel) {
      const idx = Math.floor(Math.random() * this.pathCurves.length);
      const curve = this.pathCurves[idx];
      const strength = clamp(Math.max(this.currentAct[curve.fromId], this.currentAct[curve.toId], 0.55), 0.35, 1);
      this.pulses.push({
        curve,
        t: 0,
        speed: 0.65 + this.audioLevel * 0.9,
        strength,
        color: BRAIN_REGIONS[curve.toId].rgb,
      });
    }

    // Spawn steady signal pulses along active pathways (richer in Max density + DMN pondering!)
    const maxPulses = this.density === 'max' ? 190 : 90;
    const spawnRate = this.phase === 'fast' ? 62 : this.phase === 'pondering' ? 38 : this.density === 'max' ? 46 : 26;
    if (this.pulses.length < maxPulses && Math.random() < dt * spawnRate) {
      const idx = Math.floor(Math.random() * this.pathCurves.length);
      const curve = this.pathCurves[idx];
      const isDMN =
        this.phase === 'pondering' &&
        ['pfc', 'hippocampus', 'acc', 'temporal'].includes(curve.fromId) &&
        ['pfc', 'hippocampus', 'acc', 'temporal'].includes(curve.toId);
      const strength = Math.max(this.currentAct[curve.fromId], this.currentAct[curve.toId], isDMN ? 0.58 : 0);
      if (strength > 0.25) {
        this.pulses.push({
          curve,
          t: 0,
          speed: isDMN ? 0.34 + Math.random() * 0.25 : 0.42 + strength * 0.68,
          strength,
          color: isDMN ? [192, 132, 252] : BRAIN_REGIONS[curve.toId].rgb,
        });
      }
    }

    // Advance traveling pulses
    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const p = this.pulses[i];
      p.t += dt * p.speed;
      if (p.t >= 1) this.pulses.splice(i, 1);
    }
  }

  render() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    if (!w || !h) return;

    // 1. Deep space neuro-observatory backdrop
    ctx.clearRect(0, 0, w, h);
    const avgAct = REGION_ORDER.reduce((s, id) => s + this.currentAct[id], 0) / REGION_ORDER.length;
    const bgGlow = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.55);
    bgGlow.addColorStop(0, `rgba(26, 42, 78, ${0.34 + avgAct * 0.14 + this.audioLevel * 0.18})`);
    bgGlow.addColorStop(0.48, 'rgba(10, 16, 32, 0.24)');
    bgGlow.addColorStop(1, 'rgba(4, 7, 16, 0)');
    ctx.fillStyle = bgGlow;
    ctx.fillRect(0, 0, w, h);

    // 2. Ambient floating particles
    ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
    for (const d of this.ambientDust) {
      const py = d.y + Math.sin(this.time * d.speed + d.phase) * 0.08;
      const p = this._project(d.x, py, d.z);
      ctx.globalAlpha = 0.14 + (p.z + 2) * 0.06;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, d.size * p.persp * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 3. Draw faint interior white-matter connectome tracts
    const focusId = this.hoveredRegionId || this.selectedRegionId;
    ctx.lineCap = 'round';
    for (const curve of this.pathCurves) {
      const s = Math.max(this.currentAct[curve.fromId], this.currentAct[curve.toId]);
      const isFocused = focusId && (curve.fromId === focusId || curve.toId === focusId);
      const baseAlpha = isFocused ? 0.58 : (0.04 + s * 0.16) * (0.65 + this.xray * 0.8);
      if (baseAlpha < 0.03) continue;

      const rgb = BRAIN_REGIONS[curve.toId].rgb;
      ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${clamp(baseAlpha, 0, 0.75)})`;
      ctx.lineWidth = isFocused ? 1.8 : 0.75 + s * 0.65;
      ctx.beginPath();
      curve.pts.forEach((pt, idx) => {
        const pr = this._project(pt.x, pt.y, pt.z);
        if (idx === 0) ctx.moveTo(pr.sx, pr.sy);
        else ctx.lineTo(pr.sx, pr.sy);
      });
      ctx.stroke();
    }

    // 4. Additive volumetric glow orbs for active brain regions (inside the shell)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    this.projectedRegions = [];

    for (const id of REGION_ORDER) {
      const reg = BRAIN_REGIONS[id];
      const act = this.currentAct[id];
      const breathe =
        1 +
        Math.sin(this.time * (2.2 + act * 3.4) + reg.layer * 1.3) * 0.09 +
        this.audioLevel * (id === 'temporal' || id === 'thalamus' ? 0.32 : 0.16);
      const isFocused = focusId === id;
      const dimFactor = focusId && !isFocused ? 0.35 : 1;

      // Pick the front-most hemisphere node for clean hit-testing & callouts
      let bestNode = null;
      for (const node of reg.hemispheres) {
        const pr = this._project(node.x, node.y, node.z);
        const coreR = reg.radius * (Math.min(w, h) * 0.42 * this.zoom) * pr.persp;
        const glowR = coreR * (1.2 + act * 1.35) * breathe * (isFocused ? 1.25 : 1);
        const intensity = clamp(
          (0.08 + Math.pow(act, 1.35) * 0.72) * (reg.isDeep ? 0.78 + this.xray * 0.55 : 0.85) * dimFactor,
          0.02,
          0.92
        );

        const grad = ctx.createRadialGradient(pr.sx, pr.sy, 0, pr.sx, pr.sy, glowR);
        grad.addColorStop(0, `rgba(${reg.rgb[0]}, ${reg.rgb[1]}, ${reg.rgb[2]}, ${intensity})`);
        grad.addColorStop(0.32, `rgba(${reg.rgb[0]}, ${reg.rgb[1]}, ${reg.rgb[2]}, ${intensity * 0.5})`);
        grad.addColorStop(0.7, `rgba(${reg.rgb[0]}, ${reg.rgb[1]}, ${reg.rgb[2]}, ${intensity * 0.14})`);
        grad.addColorStop(1, `rgba(${reg.rgb[0]}, ${reg.rgb[1]}, ${reg.rgb[2]}, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pr.sx, pr.sy, glowR, 0, Math.PI * 2);
        ctx.fill();

        // Crisp bright core node when active or in X-ray mode
        if (act > 0.32 || this.xray > 0.45 || isFocused) {
          const dotR = (2.8 + act * 4.2 + (isFocused ? 3 : 0)) * pr.persp;
          ctx.fillStyle = `rgba(255, 255, 255, ${clamp((act * 0.58 + (isFocused ? 0.38 : 0)) * dimFactor, 0, 0.95)})`;
          ctx.beginPath();
          ctx.arc(pr.sx, pr.sy, dotR * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }

        if (!bestNode || pr.z > bestNode.z) {
          bestNode = {
            id,
            sx: pr.sx,
            sy: pr.sy,
            z: pr.z,
            radiusPx: coreR,
            act,
            name: reg.shortName,
            fullName: reg.name,
            color: reg.color,
          };
        }
      }
      if (bestNode) this.projectedRegions.push(bestNode);
    }

    // 5. Traveling glowing action-potential pulses along pathways
    for (const pulse of this.pulses) {
      const pts = pulse.curve.pts;
      const fIdx = pulse.t * (pts.length - 1);
      const i0 = Math.floor(fIdx);
      const i1 = Math.min(pts.length - 1, i0 + 1);
      const frac = fIdx - i0;
      const x = lerp(pts[i0].x, pts[i1].x, frac);
      const y = lerp(pts[i0].y, pts[i1].y, frac);
      const z = lerp(pts[i0].z, pts[i1].z, frac);
      const pr = this._project(x, y, z);

      const fade = Math.sin(pulse.t * Math.PI);
      const r = (2.2 + pulse.strength * 2.4) * pr.persp;
      const grad = ctx.createRadialGradient(pr.sx, pr.sy, 0, pr.sx, pr.sy, r * 2.6);
      grad.addColorStop(0, `rgba(255, 255, 255, ${0.9 * fade * pulse.strength})`);
      grad.addColorStop(0.35, `rgba(${pulse.color[0]}, ${pulse.color[1]}, ${pulse.color[2]}, ${0.75 * fade})`);
      grad.addColorStop(1, `rgba(${pulse.color[0]}, ${pulse.color[1]}, ${pulse.color[2]}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(pr.sx, pr.sy, r * 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 6. Sculpted 3D brain surface point cloud (sorted back-to-front)
    const projectedPts = new Array(this.surfacePoints.length);
    for (let i = 0; i < this.surfacePoints.length; i++) {
      const sp = this.surfacePoints[i];
      const pr = this._project(sp.x, sp.y, sp.z);
      projectedPts[i] = { sp, pr };
    }
    projectedPts.sort((a, b) => a.pr.z - b.pr.z);

    const cortexOpacity = lerp(0.95, 0.22, this.xray);
    for (let i = 0; i < projectedPts.length; i++) {
      const { sp, pr } = projectedPts[i];
      const depthNorm = clamp((pr.z + 1.35) / 2.7, 0, 1);

      // Blend color from nearby weighted brain regions
      let cr = 115;
      let cg = 148;
      let cb = 198;
      let boost = 0;

      if (sp.weights.length > 0) {
        let totalW = 0;
        let ar = 0;
        let ag = 0;
        let ab = 0;
        let maxBoost = 0;
        for (const wt of sp.weights) {
          const act = this.currentAct[wt.id] || 0.1;
          const isFocused = focusId === wt.id;
          const eff = act * wt.w * (isFocused ? 1.45 : focusId ? 0.45 : 1);
          if (eff > 0.12) {
            const rgb = BRAIN_REGIONS[wt.id].rgb;
            ar += rgb[0] * eff;
            ag += rgb[1] * eff;
            ab += rgb[2] * eff;
            totalW += eff;
            if (eff > maxBoost) maxBoost = eff;
          }
        }
        if (totalW > 0.04) {
          const mix = clamp(maxBoost * 1.45, 0, 0.96);
          cr = lerp(cr, ar / totalW, mix);
          cg = lerp(cg, ag / totalW, mix);
          cb = lerp(cb, ab / totalW, mix);
          boost = clamp(maxBoost, 0, 1);
        }
      }

      // Highlight cortical ridges (gyri) slightly brighter than sulci valleys
      const ridgeShade = 0.72 + clamp(sp.fold, -0.5, 0.6) * 0.42;
      cr = Math.min(255, cr * ridgeShade + boost * 28);
      cg = Math.min(255, cg * ridgeShade + boost * 28);
      cb = Math.min(255, cb * ridgeShade + boost * 28);

      const baseAlpha =
        sp.part === 'deep'
          ? lerp(0.55, 1.0, this.xray)
          : sp.part === 'cortex'
          ? cortexOpacity
          : Math.max(0.55, cortexOpacity);
      const alpha = clamp(
        (0.12 + depthNorm * 0.34 + boost * 0.58) * baseAlpha,
        0.04,
        0.96
      );
      const dotSize = (sp.size * (0.62 + depthNorm * 0.55) + boost * 1.15) * pr.persp * 0.78;

      ctx.fillStyle = `rgba(${cr | 0}, ${cg | 0}, ${cb | 0}, ${alpha})`;
      ctx.beginPath();
      ctx.arc(pr.sx, pr.sy, dotSize, 0, Math.PI * 2);
      ctx.fill();
    }

    // 7. Crisp foreground pinpoints for active regions + highlight ring on focus
    ctx.save();
    for (const node of this.projectedRegions) {
      const isFocused = focusId === node.id;
      const isStrong = node.act >= 0.62;
      if (!isFocused && !isStrong && this.xray < 0.5) continue;

      const reg = BRAIN_REGIONS[node.id];
      const dim = focusId && !isFocused ? 0.32 : 1;
      const pulse = 1 + Math.sin(this.time * (3.6 + node.act * 2.5) + reg.layer) * 0.16;

      // Soft outer glint ring
      ctx.globalAlpha = (isFocused ? 0.92 : 0.38 * node.act) * dim;
      ctx.strokeStyle = node.color;
      ctx.lineWidth = isFocused ? 2.2 : 1.15;
      ctx.beginPath();
      ctx.arc(node.sx, node.sy, (isFocused ? 14 + node.act * 10 : 6 + node.act * 6) * pulse, 0, Math.PI * 2);
      ctx.stroke();

      // Tiny bright core dot
      ctx.globalAlpha = (isFocused ? 1 : 0.85) * dim;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(node.sx, node.sy, isFocused ? 3.8 : 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 8. Smart floating callout labels for the most active regions
    if (this.showLabels) {
      this._drawLabels(ctx, focusId);
    }

    // 9. Subtle Front/Back orientation marker on bottom edge of canvas
    const frontPt = this._project(0, -0.95, 1.25);
    const backPt = this._project(0, -0.95, -1.25);
    ctx.font = '600 10px Inter, system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.fillText('FRONT', frontPt.sx, clamp(frontPt.sy, 24, h - 18));
    ctx.fillText('BACK', backPt.sx, clamp(backPt.sy, 24, h - 18));
  }

  _drawLabels(ctx, focusId) {
    // Show top 5 active regions + hovered/selected region
    const sorted = [...this.projectedRegions].sort((a, b) => b.act - a.act);
    const chosen = sorted.filter((r) => r.act >= 0.44).slice(0, 5);
    if (focusId) {
      const f = this.projectedRegions.find((r) => r.id === focusId);
      if (f && !chosen.includes(f)) chosen.unshift(f);
    }

    const placed = [];
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;

    ctx.font = '600 11.5px Inter, system-ui, -apple-system, sans-serif';

    for (const r of chosen) {
      const pct = Math.round(r.act * 100);
      const text = `${r.name}  ${pct}%`;
      const tw = ctx.measureText(text).width + 20;
      const th = 23;

      // Push label outward radially from brain center so it frames cleanly
      let dx = r.sx - cx;
      let dy = r.sy - cy;
      const len = Math.hypot(dx, dy) || 1;
      dx /= len;
      dy /= len;

      let lx = r.sx + dx * 48;
      let ly = r.sy + dy * 38;

      // Clamp within viewport margins
      lx = clamp(lx, tw * 0.5 + 14, this.width - tw * 0.5 - 14);
      ly = clamp(ly, 42, this.height - 54);

      // Avoid label collisions gently
      for (const box of placed) {
        if (Math.abs(lx - box.x) < (tw + box.w) * 0.5 + 6 && Math.abs(ly - box.y) < th + 6) {
          ly += ly >= box.y ? th + 6 : -(th + 6);
          ly = clamp(ly, 42, this.height - 54);
        }
      }
      placed.push({ x: lx, y: ly, w: tw, h: th });

      const isFocused = focusId === r.id;

      // Connector leader line
      ctx.strokeStyle = isFocused ? r.color : 'rgba(203, 213, 225, 0.32)';
      ctx.lineWidth = isFocused ? 1.4 : 0.9;
      ctx.beginPath();
      ctx.moveTo(r.sx, r.sy);
      ctx.lineTo(lx, ly);
      ctx.stroke();

      // Tiny anchor dot
      ctx.fillStyle = r.color;
      ctx.beginPath();
      ctx.arc(r.sx, r.sy, 3, 0, Math.PI * 2);
      ctx.fill();

      // Glass pill label
      const rx = lx - tw * 0.5;
      const ry = ly - th * 0.5;
      ctx.fillStyle = isFocused ? 'rgba(15, 23, 42, 0.94)' : 'rgba(8, 13, 26, 0.8)';
      ctx.strokeStyle = isFocused ? r.color : `rgba(255, 255, 255, ${0.12 + r.act * 0.25})`;
      ctx.lineWidth = isFocused ? 1.5 : 1;
      ctx.beginPath();
      ctx.roundRect(rx, ry, tw, th, 999);
      ctx.fill();
      ctx.stroke();

      // Color indicator dot
      ctx.fillStyle = r.color;
      ctx.beginPath();
      ctx.arc(rx + 10, ly, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Text
      ctx.fillStyle = isFocused ? '#ffffff' : 'rgba(241, 245, 249, 0.92)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, rx + 18, ly + 0.5);
    }
    ctx.textBaseline = 'alphabetic';
  }
}

return BrainRenderer;
})();
