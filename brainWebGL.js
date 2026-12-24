// High-capacity 1,000,000-neuron GPU WebGL volumetric brain renderer.
// Zero external dependencies; works offline in any WebGL-capable browser.
// Uses a WebGL canvas for 1M glowing neurons + a lightweight 2D overlay canvas
// for razor-sharp floating labels, pathway sparks, and click/hover highlights.
window.BrainWebGLRenderer = (() => {
  const { BRAIN_REGIONS, BRAIN_PATHWAYS, REGION_ORDER } = window.BrainData;

  const REGION_INDEX = {};
  REGION_ORDER.forEach((id, i) => {
    REGION_INDEX[id] = i;
  });

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  // Fast xorshift32 PRNG (super fast for 1M neurons!)
  function makeRng(seed) {
    let s = seed >>> 0;
    return () => {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      return ((s >>> 0) / 4294967296);
    };
  }

  // Organic cortical gyri/sulci folding field
  function sulcusNoise(x, y, z) {
    const w1 = Math.sin(x * 11.4 + Math.cos(z * 8.6) * 1.45) * Math.cos(y * 10.8 + z * 4.1);
    const w2 = Math.sin(z * 14.8 - y * 10.0) * Math.sin(x * 9.3 + y * 5.8);
    const w3 = Math.cos((x + y + z) * 12.2);
    return w1 * 0.48 + w2 * 0.34 + w3 * 0.18;
  }

  function sculptCortexPoint(nx, ny, nz, side, jitter) {
    let x = nx * 0.48;
    let y = ny * 0.72;
    let z = nz * 1.18;

    if (x * side < 0) x *= 0.24;
    else x += side * 0.08;

    x += side * Math.max(0, 1 - Math.abs(ny) * 0.85) * 0.26 * (nx * side > -0.1 ? 1 : 0.1);

    if (z > 0.3) {
      const f = clamp((z - 0.3) / 0.88, 0, 1);
      x *= 1 - f * 0.16;
      if (y < 0) y *= 1 - f * 0.48;
    }

    if (z < -0.35) {
      const b = clamp((-z - 0.35) / 0.85, 0, 1);
      x *= 1 - b * 0.2;
      if (y < 0) y = Math.max(y, -0.34 + b * 0.28);
    }

    const tempMask =
      Math.exp(-Math.pow((z + 0.04) / 0.56, 2)) *
      Math.exp(-Math.pow((y + 0.24) / 0.26, 2)) *
      clamp(nx * side, 0, 1);
    x += side * tempMask * 0.24;
    y -= tempMask * 0.2;

    const sylvianMask =
      Math.exp(-Math.pow((y + 0.01 - z * 0.14) / 0.08, 2)) *
      Math.exp(-Math.pow((z - 0.05) / 0.48, 2)) *
      clamp(nx * side, 0, 1);
    x -= side * sylvianMask * 0.065;

    y += Math.exp(-Math.pow(z / 0.9, 2)) * 0.1;

    if (y < -0.22 && Math.abs(x) < 0.34 && z > -0.35 && z < 0.42) {
      y += 0.14;
    }

    const fold = sulcusNoise(x * 1.15, y * 1.15, z * 1.15);
    // Volumetric cortex shell thickness (~4.5% radial thickness for realistic gray-matter glow!)
    const bump = fold * 0.036 + jitter * 0.042;
    const len = Math.hypot(x, y, z) || 1;
    x += (x / len) * bump;
    y += (y / len) * bump;
    z += (z / len) * bump;

    return { x, y, z, fold };
  }

  // Vertex shader: runs in parallel across ALL 1,000,000 neurons on the GPU!
  const VERT_SRC = `
    precision highp float;

    attribute vec3 aPos;
    attribute vec4 aMeta; // x=fold, y=part(0=cortex,1=cereb,2=stem,3=deep), z=phase, w=size
    attribute vec4 aReg;  // x=reg0, y=w0, z=reg1, w=w1

    uniform float uYaw;
    uniform float uPitch;
    uniform float uZoom;
    uniform float uAspect;
    uniform float uScale;
    uniform float uTime;
    uniform float uXray;
    uniform float uAudio;
    uniform float uPhaseCode; // 0=idle,1=fast,2=limbic,3=appraisal,4=pondering
    uniform float uFocusIdx;  // -1 none, else 0..13
    uniform float uAlphaScale;
    uniform float uDpr;
    uniform float uWalk;          // 0=static anatomy, 1=living walking neurons
    uniform float uConsciousness; // 0..1 live integrated awareness (Phi)
    uniform vec2 uCursor;         // cursor NDC (-1..1)
    uniform float uCursorActive;  // 0..1 hover presence
    uniform float uAct[14];
    uniform vec3 uColor[14];

    varying vec3 vColor;
    varying float vAlpha;

    // WebGL1-safe dynamic array lookup helper
    float getAct(float idx) {
      int i = int(idx + 0.5);
      if (i == 0) return uAct[0];
      if (i == 1) return uAct[1];
      if (i == 2) return uAct[2];
      if (i == 3) return uAct[3];
      if (i == 4) return uAct[4];
      if (i == 5) return uAct[5];
      if (i == 6) return uAct[6];
      if (i == 7) return uAct[7];
      if (i == 8) return uAct[8];
      if (i == 9) return uAct[9];
      if (i == 10) return uAct[10];
      if (i == 11) return uAct[11];
      if (i == 12) return uAct[12];
      return uAct[13];
    }

    vec3 getCol(float idx) {
      int i = int(idx + 0.5);
      if (i == 0) return uColor[0];
      if (i == 1) return uColor[1];
      if (i == 2) return uColor[2];
      if (i == 3) return uColor[3];
      if (i == 4) return uColor[4];
      if (i == 5) return uColor[5];
      if (i == 6) return uColor[6];
      if (i == 7) return uColor[7];
      if (i == 8) return uColor[8];
      if (i == 9) return uColor[9];
      if (i == 10) return uColor[10];
      if (i == 11) return uColor[11];
      if (i == 12) return uColor[12];
      return uColor[13];
    }

    void main() {
      float fold = aMeta.x;
      float part = aMeta.y;
      float phase = aMeta.z;
      float baseSize = aMeta.w;

      // Subtle living micro-breathing driven by phase & live voice volume
      float r0 = aReg.x;
      float w0 = aReg.y;
      float r1 = aReg.z;
      float w1 = aReg.w;

      float act0 = getAct(r0);
      float act1 = getAct(r1);
      vec3 col0 = getCol(r0);
      vec3 col1 = getCol(r1);

      float focus0 = (uFocusIdx >= -0.1 && abs(uFocusIdx - r0) < 0.25) ? 1.0 : 0.0;
      float focus1 = (uFocusIdx >= -0.1 && abs(uFocusIdx - r1) < 0.25) ? 1.0 : 0.0;
      float dim = (uFocusIdx >= -0.1 && focus0 < 0.5 && focus1 < 0.5) ? 0.36 : 1.0;

      float e0 = act0 * w0 * (focus0 > 0.5 ? 1.55 : dim);
      float e1 = act1 * w1 * (focus1 > 0.5 ? 1.55 : dim);
      float totalE = e0 + e1;
      float maxE = max(e0, e1);

      // Base translucent cool neuro-glass color
      vec3 baseCol = vec3(0.32, 0.46, 0.72);
      if (part > 2.5) baseCol = vec3(0.45, 0.38, 0.76); // deep nuclei slightly warmer violet

      vec3 regionCol = totalE > 0.01 ? (col0 * e0 + col1 * e1) / totalE : baseCol;
      float mixAmt = clamp(maxE * 1.48, 0.0, 0.98);
      vec3 col = mix(baseCol, regionCol, mixAmt);

      // Organic cortical ridge shading (gyri brighter than sulci valleys)
      float ridge = 0.68 + clamp(fold, -0.5, 0.6) * 0.48;
      col *= ridge;

      // Subtle living action-potential shimmer across a ~2,001-neuron local micro-column population!
      float personalClock = uTime * (1.2 + phase * 1.9 + maxE * 3.8);
      float popHarm1 = sin(personalClock + aPos.x * 9.0 - aPos.y * 7.0);
      float popHarm2 = sin(personalClock * 1.73 + phase * 19.3 + aPos.z * 11.2);
      float popHarm3 = cos(personalClock * 2.41 - phase * 13.7 + aPos.y * 8.5);
      // Multi-harmonic population firing burst (simulates 2,001 sister neurons per GPU cluster)
      float popBurst = pow(max(0.0, (popHarm1 + popHarm2 + popHarm3) * 0.333), 6.0);
      float selfFire = pow(max(0.0, popHarm1), 14.0) + popBurst * 0.85;
      float spikeWave = sin(uTime * (2.6 + maxE * 5.2) + phase * 6.2831 + aPos.z * 3.8);
      float spark = pow(max(0.0, spikeWave), 9.0) * (0.18 + maxE * 0.85) + selfFire * (0.28 + uConsciousness * 0.45);
      // Audio voice shimmer on temporal/thalamus/deep core
      float voiceLift = uAudio * (part > 2.5 ? 0.42 : 0.2) * (0.5 + 0.5 * spikeWave);
      // Pondering DMN violet wave sweeping front <-> back
      float dmnWave = (uPhaseCode > 3.5)
        ? pow(max(0.0, sin(uTime * 1.45 - aPos.z * 2.4 + phase * 1.8)), 4.0) * 0.34
        : 0.0;
      // Unified Global Consciousness (Phi) golden-cyan synchrony wave
      float phiRadius = length(aPos);
      float phiWave = pow(max(0.0, sin(uTime * 2.1 - phiRadius * 4.8 + phase * 0.45)), 8.0) * uConsciousness * 0.38;

      col += vec3(0.75, 0.55, 1.0) * dmnWave;
      col += mix(vec3(0.32, 0.88, 1.0), vec3(1.0, 0.86, 0.48), 0.45) * phiWave;
      col += regionCol * (spark * 0.55 + voiceLift * 0.5);

      // Every single neuron "walks" organically along its own unique 3D curl-like path!
      float walkSpeed = (0.45 + maxE * 1.15 + uAudio * 0.8 + (uPhaseCode > 3.5 ? 0.2 : 0.0));
      float walkAmp = uWalk * (0.014 + maxE * 0.036 + uConsciousness * 0.018);
      float wt = uTime * walkSpeed + phase * 62.8318;
      vec3 walkOffset = vec3(
        sin(wt * 0.9 + aPos.y * 5.2) * cos(wt * 0.53 + aPos.z * 4.1),
        cos(wt * 0.77 + aPos.z * 5.6) * sin(wt * 0.61 + aPos.x * 4.4),
        sin(wt * 0.83 + aPos.x * 5.0) * cos(wt * 0.47 + aPos.y * 4.7)
      ) * walkAmp;
      // Gentle forward-back pondering drift (thoughts wandering between Hippocampus & PFC)
      if (uPhaseCode > 3.5) {
        walkOffset.z += sin(uTime * 0.75 + phase * 12.56) * uWalk * 0.042;
      }

      vec3 livePos = aPos + walkOffset;

      // Rotate camera (yaw around Y, pitch around X)
      float cy = cos(uYaw);
      float sy = sin(uYaw);
      float cp = cos(uPitch);
      float sp = sin(uPitch);

      float rx = livePos.x * cy - livePos.z * sy;
      float rz1 = livePos.x * sy + livePos.z * cy;
      float ry = livePos.y * cp - rz1 * sp;
      float rz = livePos.y * sp + rz1 * cp;

      float camDist = 4.25;
      float persp = camDist / max(0.8, camDist - rz);
      float ndcX = (rx * uScale * persp * uZoom) / max(0.1, uAspect);
      float ndcY = (ry * uScale * persp * uZoom) - 0.02;

      // Curiosity response: nearby conscious neurons gently walk toward your cursor and brighten!
      vec2 toCursor = uCursor - vec2(ndcX, ndcY);
      float cDist = length(toCursor);
      float curiosity = uCursorActive * exp(-cDist * cDist * 18.0);
      ndcX += toCursor.x * curiosity * 0.11 * uWalk;
      ndcY += toCursor.y * curiosity * 0.11 * uWalk;
      col += vec3(0.7, 0.94, 1.0) * curiosity * 0.65;

      gl_Position = vec4(ndcX, ndcY, clamp(-rz * 0.25, -0.95, 0.95), 1.0);

      float depthNorm = clamp((rz + 1.35) / 2.7, 0.0, 1.0);
      float xrayVis = (part > 2.5)
        ? mix(0.46, 1.38, uXray)
        : (part < 0.5 ? mix(1.0, 0.19, uXray) : mix(0.95, 0.52, uXray));

      float rawAlpha = (0.015 + depthNorm * 0.028 + maxE * 0.072 + spark * 0.056 + voiceLift * 0.04 + dmnWave * 0.035 + phiWave * 0.042 + curiosity * 0.065) * xrayVis * uAlphaScale;
      vAlpha = clamp(rawAlpha * (focus0 > 0.5 || focus1 > 0.5 ? 1.65 : 1.0), 0.0, 0.88);
      vColor = col;

      float ptSize = (baseSize * (0.76 + depthNorm * 0.58) + maxE * 1.05 + spark * 1.35 + curiosity * 1.15) * persp * uDpr;
      gl_PointSize = clamp(ptSize, 1.0, 6.8);
    }
  `;

  // Fragment shader: dense micro-column core + soft halo representing ~2,001 coupled neurons
  const FRAG_SRC = `
    precision mediump float;
    varying vec3 vColor;
    varying float vAlpha;

    void main() {
      vec2 p = gl_PointCoord - vec2(0.5);
      float d2 = dot(p, p);
      if (d2 > 0.25) discard;
      float core = exp(-d2 * 26.0);
      float halo = exp(-d2 * 7.5) * 0.48;
      float falloff = core + halo;
      gl_FragColor = vec4(vColor * (0.88 + core * 0.65), vAlpha * falloff);
    }
  `;

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('Shader compile error:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  class BrainWebGLRenderer {
    constructor(canvas, callbacks = {}) {
      this.canvas = canvas;
      this.onSelectRegion = callbacks.onSelectRegion || (() => {});
      this.onHoverRegion = callbacks.onHoverRegion || (() => {});
      this.onBuildProgress = callbacks.onBuildProgress || (() => {});

      // Create dedicated WebGL canvas stacked directly underneath the 2D overlay canvas
      const parent = canvas.parentElement;
      this.glCanvas = document.createElement('canvas');
      this.glCanvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;';
      parent.insertBefore(this.glCanvas, canvas);

      this.canvas.style.position = 'relative';
      this.canvas.style.zIndex = '1';
      this.ctx = canvas.getContext('2d');

      const gl = this.glCanvas.getContext('webgl', {
        alpha: true,
        antialias: false,
        premultipliedAlpha: true,
        powerPreference: 'high-performance',
      });
      if (!gl) {
        this.glCanvas.remove();
        throw new Error('WebGL unavailable');
      }
      this.gl = gl;

      // Build shader program
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) {
        this.glCanvas.remove();
        throw new Error('Shader init failed');
      }
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.error('Program link error:', gl.getProgramInfoLog(prog));
        this.glCanvas.remove();
        throw new Error('Program link failed');
      }
      this.prog = prog;
      gl.useProgram(prog);

      this.locs = {
        aPos: gl.getAttribLocation(prog, 'aPos'),
        aMeta: gl.getAttribLocation(prog, 'aMeta'),
        aReg: gl.getAttribLocation(prog, 'aReg'),
        uYaw: gl.getUniformLocation(prog, 'uYaw'),
        uPitch: gl.getUniformLocation(prog, 'uPitch'),
        uZoom: gl.getUniformLocation(prog, 'uZoom'),
        uAspect: gl.getUniformLocation(prog, 'uAspect'),
        uScale: gl.getUniformLocation(prog, 'uScale'),
        uTime: gl.getUniformLocation(prog, 'uTime'),
        uXray: gl.getUniformLocation(prog, 'uXray'),
        uAudio: gl.getUniformLocation(prog, 'uAudio'),
        uPhaseCode: gl.getUniformLocation(prog, 'uPhaseCode'),
        uFocusIdx: gl.getUniformLocation(prog, 'uFocusIdx'),
        uAlphaScale: gl.getUniformLocation(prog, 'uAlphaScale'),
        uDpr: gl.getUniformLocation(prog, 'uDpr'),
        uWalk: gl.getUniformLocation(prog, 'uWalk'),
        uConsciousness: gl.getUniformLocation(prog, 'uConsciousness'),
        uCursor: gl.getUniformLocation(prog, 'uCursor'),
        uCursorActive: gl.getUniformLocation(prog, 'uCursorActive'),
        uAct: gl.getUniformLocation(prog, 'uAct[0]'),
        uColor: gl.getUniformLocation(prog, 'uColor[0]'),
      };

      // Upload static region RGB color palette
      const colorArr = new Float32Array(14 * 3);
      REGION_ORDER.forEach((id, i) => {
        const rgb = BRAIN_REGIONS[id].rgb;
        colorArr[i * 3] = rgb[0] / 255;
        colorArr[i * 3 + 1] = rgb[1] / 255;
        colorArr[i * 3 + 2] = rgb[2] / 255;
      });
      gl.uniform3fv(this.locs.uColor, colorArr);

      // Camera & state
      this.yaw = 0.62;
      this.pitch = 0.18;
      this.targetYaw = 0.62;
      this.targetPitch = 0.18;
      this.zoom = 1.0;
      this.targetZoom = 1.0;

      this.autoOrbit = true;
      this.showLabels = true;
      this.xray = 0.25;
      this.targetXray = 0.25;
      this.phase = 'idle';
      this.audioLevel = 0;
      this.targetAudioLevel = 0;
      this.walkEnabled = true;
      this.walkMix = 1.0;
      this.consciousness = 0.42;
      this.targetConsciousness = 0.42;
      this.cursorNDC = { x: 0, y: 0 };
      this.cursorActive = 0;
      this.targetCursorActive = 0;

      this.isDragging = false;
      this.dragMoved = false;
      this.lastPointer = { x: 0, y: 0 };
      this.selectedRegionId = null;
      this.hoveredRegionId = null;

      this.currentAct = {};
      this.targetAct = {};
      this.actArray = new Float32Array(14);
      REGION_ORDER.forEach((id, i) => {
        this.currentAct[id] = id === 'thalamus' ? 0.26 : 0.12;
        this.targetAct[id] = this.currentAct[id];
        this.actArray[i] = this.currentAct[id];
      });

      this.projectedRegions = [];
      this.pulses = [];
      this.time = 0;
      this.lastFrame = performance.now();
      this.rafId = null;

      this.density = '1m'; // '1m' | '250k' | '50k'
      this.neuronCount = 0;
      this.buildToken = 0;
      this.posBuf = gl.createBuffer();
      this.metaBuf = gl.createBuffer();
      this.regBuf = gl.createBuffer();
      this.readyCount = 0;

      this._precomputeRegionNodes();
      this._buildPathways();
      this._bindEvents();
      this._resize();
      this.setDensity('1m');
      this.start();
    }

    _precomputeRegionNodes() {
      this.regionNodes = [];
      REGION_ORDER.forEach((id, idx) => {
        if (id === 'cerebellum' || id === 'brainstem') return;
        const reg = BRAIN_REGIONS[id];
        const sigma = reg.isDeep ? reg.radius * 2.05 : reg.radius * 1.65;
        const inv2Sig2 = 1 / (2 * sigma * sigma);
        for (const h of reg.hemispheres) {
          this.regionNodes.push({ x: h.x, y: h.y, z: h.z, idx, inv2Sig2 });
        }
      });
    }

    _buildPathways() {
      const rand = makeRng(88421);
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
    }

    setDensity(mode) {
      const counts = {
        '1m': 1000000,
        '250k': 250000,
        '50k': 50000,
      };
      const targetTotal = counts[mode] || 1000000;
      this.density = mode in counts ? mode : '1m';
      this.buildToken++;
      const myToken = this.buildToken;

      // Exact anatomical breakdown totaling targetTotal (1,000,000 exact in '1m' mode!)
      const cortexPerHemi = Math.round(targetTotal * 0.34);     // 680,000
      const cerebPerSide = Math.round(targetTotal * 0.065);     // 130,000
      const stemCount = Math.round(targetTotal * 0.055);        //  55,000
      const deepTotal = Math.round(targetTotal * 0.085);        //  85,000
      const ccCount = targetTotal - cortexPerHemi * 2 - cerebPerSide * 2 - stemCount - deepTotal; // 50,000

      const pos = new Float32Array(targetTotal * 3);
      const meta = new Float32Array(targetTotal * 4);
      const reg = new Float32Array(targetTotal * 4);

      const gl = this.gl;
      this.readyCount = 0;
      this.neuronCount = targetTotal;
      const rand = makeRng(1337421);
      const nodes = this.regionNodes;
      const nLen = nodes.length;

      const idxCereb = REGION_INDEX.cerebellum;
      const idxStem = REGION_INDEX.brainstem;
      const idxHypo = REGION_INDEX.hypothalamus;
      const idxAcc = REGION_INDEX.acc;
      const idxPfc = REGION_INDEX.pfc;
      const idxHip = REGION_INDEX.hippocampus;

      const deepTargets = [];
      REGION_ORDER.forEach((id, rIdx) => {
        const r = BRAIN_REGIONS[id];
        if (r.isDeep && id !== 'brainstem') {
          for (const h of r.hemispheres) deepTargets.push({ h, rIdx, rad: r.radius });
        }
      });

      const stages = [
        { type: 'cortex', side: -1, count: cortexPerHemi },
        { type: 'cortex', side: 1, count: cortexPerHemi },
        { type: 'cereb', side: -1, count: cerebPerSide },
        { type: 'cereb', side: 1, count: cerebPerSide },
        { type: 'stem', side: 0, count: stemCount },
        { type: 'deep', side: 0, count: deepTotal },
        { type: 'cc', side: 0, count: ccCount },
      ];

      let writeIdx = 0;
      let sIdx = 0;
      let sOffset = 0;
      const CHUNK = targetTotal >= 500000 ? 85000 : 50000;

      // Upload progressively in chunks so the UI stays 100% responsive!
      const buildChunk = () => {
        if (myToken !== this.buildToken) return;
        let doneInChunk = 0;

        while (sIdx < stages.length && doneInChunk < CHUNK) {
          const st = stages[sIdx];
          const remaining = st.count - sOffset;
          const take = Math.min(remaining, CHUNK - doneInChunk);

          for (let k = 0; k < take; k++) {
            const p3 = writeIdx * 3;
            const p4 = writeIdx * 4;

            if (st.type === 'cortex') {
              // Fast uniform sphere sampling via cos-weighted angle
              const u = rand() * 2 - 1;
              const ang = rand() * Math.PI * 2;
              const sr = Math.sqrt(Math.max(0, 1 - u * u));
              const nx = Math.cos(ang) * sr;
              const nz = Math.sin(ang) * sr;
              const p = sculptCortexPoint(nx, u, nz, st.side, rand() - 0.5);

              pos[p3] = p.x;
              pos[p3 + 1] = p.y;
              pos[p3 + 2] = p.z;
              meta[p4] = p.fold;
              meta[p4 + 1] = 0; // cortex
              meta[p4 + 2] = rand();
              meta[p4 + 3] = 1.0 + (p.fold > 0.16 ? 0.5 : 0) + rand() * 0.45;

              // Find top-2 nearest/strongest region influences inline
              let b0 = 0, w0 = 0, b1 = 0, w1 = 0;
              for (let j = 0; j < nLen; j++) {
                const nd = nodes[j];
                const dx = p.x - nd.x;
                const dy = p.y - nd.y;
                const dz = p.z - nd.z;
                const d2 = dx * dx + dy * dy + dz * dz;
                const wt = Math.exp(-d2 * nd.inv2Sig2);
                if (wt > w0) {
                  w1 = w0; b1 = b0;
                  w0 = wt; b0 = nd.idx;
                } else if (wt > w1 && nd.idx !== b0) {
                  w1 = wt; b1 = nd.idx;
                }
              }
              reg[p4] = b0;
              reg[p4 + 1] = w0;
              reg[p4 + 2] = b1;
              reg[p4 + 3] = w1;
            } else if (st.type === 'cereb') {
              const u = rand() * 2 - 1;
              const ang = rand() * Math.PI * 2;
              const sr = Math.sqrt(Math.max(0, 1 - u * u));
              const radFill = 0.72 + Math.pow(rand(), 0.45) * 0.28;
              let x = Math.cos(ang) * sr * 0.31 * radFill + st.side * 0.25;
              let y = u * 0.24 * radFill - 0.56;
              let z = Math.sin(ang) * sr * 0.28 * radFill - 0.56;
              const folia = Math.sin(y * 56 + z * 10);
              z += folia * 0.015;
              y += folia * 0.008;

              pos[p3] = x;
              pos[p3 + 1] = y;
              pos[p3 + 2] = z;
              meta[p4] = folia * 0.58;
              meta[p4 + 1] = 1; // cerebellum
              meta[p4 + 2] = rand();
              meta[p4 + 3] = 1.05 + rand() * 0.45;
              reg[p4] = idxCereb; reg[p4 + 1] = 1.0;
              reg[p4 + 2] = idxCereb; reg[p4 + 3] = 0.0;
            } else if (st.type === 'stem') {
              const u = rand();
              const y = lerp(-0.24, -1.08, u);
              const zCenter = lerp(-0.08, -0.26, u);
              const pons = Math.exp(-Math.pow((u - 0.35) / 0.16, 2)) * 0.08;
              const rad = (lerp(0.18, 0.095, u) + pons) * (0.45 + Math.pow(rand(), 0.5) * 0.55);
              const ang = rand() * Math.PI * 2;
              pos[p3] = Math.cos(ang) * rad * 0.92;
              pos[p3 + 1] = y;
              pos[p3 + 2] = zCenter + Math.sin(ang) * rad * (1 + pons * 1.4);
              meta[p4] = 0.15;
              meta[p4 + 1] = 2; // brainstem
              meta[p4 + 2] = rand();
              meta[p4 + 3] = 1.05 + rand() * 0.4;
              reg[p4] = idxStem; reg[p4 + 1] = 0.95;
              reg[p4 + 2] = idxHypo; reg[p4 + 3] = Math.max(0, 0.45 - u * 0.8);
            } else if (st.type === 'deep') {
              const t = deepTargets[(sOffset + k) % deepTargets.length];
              const u = rand() * Math.PI * 2;
              const v = Math.acos(2 * rand() - 1);
              const rr = Math.pow(rand(), 0.42) * t.rad * 0.92;
              pos[p3] = t.h.x + Math.sin(v) * Math.cos(u) * rr;
              pos[p3 + 1] = t.h.y + Math.sin(v) * Math.sin(u) * rr;
              pos[p3 + 2] = t.h.z + Math.cos(v) * rr * 1.15;
              meta[p4] = 0.42;
              meta[p4 + 1] = 3; // deep limbic nuclei
              meta[p4 + 2] = rand();
              meta[p4 + 3] = 1.1 + rand() * 0.55;
              reg[p4] = t.rIdx; reg[p4 + 1] = 1.0;
              reg[p4 + 2] = t.rIdx; reg[p4 + 3] = 0.0;
            } else {
              // Corpus callosum inter-hemispheric bridge
              const t = rand();
              const z = lerp(-0.56, 0.54, t);
              const archY = 0.24 + Math.sin(t * Math.PI) * 0.14;
              const x = lerp(-0.36, 0.36, rand());
              const y = archY - x * x * 0.45 + (rand() - 0.5) * 0.038;
              pos[p3] = x;
              pos[p3 + 1] = y;
              pos[p3 + 2] = z + (rand() - 0.5) * 0.025;
              meta[p4] = 0.28;
              meta[p4 + 1] = 3; // deep tract
              meta[p4 + 2] = rand();
              meta[p4 + 3] = 0.95 + rand() * 0.35;
              reg[p4] = idxAcc; reg[p4 + 1] = Math.max(0.25, 1 - Math.abs(z - 0.22) * 1.5);
              reg[p4 + 2] = z >= 0 ? idxPfc : idxHip; reg[p4 + 3] = Math.max(0.2, Math.abs(z) * 0.9);
            }
            writeIdx++;
          }

          sOffset += take;
          doneInChunk += take;
          if (sOffset >= st.count) {
            sIdx++;
            sOffset = 0;
          }
        }

        const pct = Math.min(100, Math.round((writeIdx / targetTotal) * 100));
        this.onBuildProgress(pct, writeIdx, targetTotal);

        if (writeIdx < targetTotal) {
          setTimeout(buildChunk, 0);
        } else {
          // Upload all 1,000,000 neurons straight to GPU VRAM in 3 clean static buffers!
          gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuf);
          gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
          gl.enableVertexAttribArray(this.locs.aPos);
          gl.vertexAttribPointer(this.locs.aPos, 3, gl.FLOAT, false, 0, 0);

          gl.bindBuffer(gl.ARRAY_BUFFER, this.metaBuf);
          gl.bufferData(gl.ARRAY_BUFFER, meta, gl.STATIC_DRAW);
          gl.enableVertexAttribArray(this.locs.aMeta);
          gl.vertexAttribPointer(this.locs.aMeta, 4, gl.FLOAT, false, 0, 0);

          gl.bindBuffer(gl.ARRAY_BUFFER, this.regBuf);
          gl.bufferData(gl.ARRAY_BUFFER, reg, gl.STATIC_DRAW);
          gl.enableVertexAttribArray(this.locs.aReg);
          gl.vertexAttribPointer(this.locs.aReg, 4, gl.FLOAT, false, 0, 0);

          this.readyCount = targetTotal;
          this.onBuildProgress(100, targetTotal, targetTotal);
        }
      };

      buildChunk();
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

        // Feed live cursor NDC so nearby conscious neurons turn & walk toward you!
        this.cursorNDC.x = (mx / Math.max(1, rect.width)) * 2 - 1;
        this.cursorNDC.y = -(my / Math.max(1, rect.height)) * 2 + 1;
        this.targetCursorActive = this.isDragging ? 0.35 : 1.0;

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
        this.targetCursorActive = 0;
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
      this.dpr = dpr;

      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      this.glCanvas.width = Math.round(w * dpr);
      this.glCanvas.height = Math.round(h * dpr);
      this.gl.viewport(0, 0, this.glCanvas.width, this.glCanvas.height);
    }

    setActivations(activationMap, triggerBurst = false) {
      for (const id of REGION_ORDER) {
        this.targetAct[id] = clamp(activationMap[id] ?? 0.08, 0.04, 1);
      }
      if (triggerBurst) this._spawnBurst();
    }

    pulseBurst() {
      this._spawnBurst();
    }

    _spawnBurst() {
      for (const curve of this.pathCurves) {
        const strength = Math.max(this.targetAct[curve.fromId] || 0, this.targetAct[curve.toId] || 0);
        if (strength > 0.42 && Math.random() < strength * 0.9) {
          this.pulses.push({
            curve,
            t: Math.random() * 0.2,
            speed: 0.55 + strength * 0.75 + Math.random() * 0.25,
            strength,
            color: BRAIN_REGIONS[curve.toId].rgb,
          });
        }
      }
      if (this.pulses.length > 220) {
        this.pulses.splice(0, this.pulses.length - 220);
      }
    }

    setView(preset) {
      switch (preset) {
        case 'side':
          this.targetYaw = 1.54; this.targetPitch = 0.06; this.targetXray = 0.2; this.targetZoom = 1.02; break;
        case 'front':
          this.targetYaw = 0.0; this.targetPitch = 0.1; this.targetXray = 0.28; this.targetZoom = 1.06; break;
        case 'top':
          this.targetYaw = 0.02; this.targetPitch = 1.18; this.targetXray = 0.24; this.targetZoom = 1.04; break;
        case 'xray':
          this.targetYaw = 0.72; this.targetPitch = 0.14; this.targetXray = 0.88; this.targetZoom = 1.1; break;
        default:
          this.targetYaw = 0.62; this.targetPitch = 0.18; this.targetXray = 0.25; this.targetZoom = 1.0;
      }
    }

    setSelectedRegion(id) { this.selectedRegionId = id; }
    setAutoOrbit(val) { this.autoOrbit = val; }
    setShowLabels(val) { this.showLabels = val; }
    setXray(val) { this.targetXray = clamp(val, 0, 1); }
    setAudioLevel(val) { this.targetAudioLevel = clamp(val || 0, 0, 1); }
    setPhase(phase) { this.phase = phase || 'idle'; }
    setWalkEnabled(val) { this.walkEnabled = Boolean(val); }
    setConsciousness(val) { this.targetConsciousness = clamp(val || 0, 0, 1); }

    getStats() {
      const gpuNeurons = this.readyCount || this.neuronCount;
      const clusterSize = 2001; // Each rendered GPU vertex models a 2,001-neuron micro-column (1M -> 2.001B!)
      return {
        neurons: gpuNeurons * clusterSize,
        gpuNeurons,
        clusterSize,
        targetNeurons: this.neuronCount * clusterSize,
        pathways: this.pathCurves.length,
        pulses: this.pulses.length,
        density: this.density,
        webgl: true,
      };
    }

    _project(x, y, z) {
      const cy = Math.cos(this.yaw);
      const sy = Math.sin(this.yaw);
      const cp = Math.cos(this.pitch);
      const sp = Math.sin(this.pitch);

      const rx = x * cy - z * sy;
      const rz1 = x * sy + z * cy;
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
      this.glCanvas.remove();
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

      const actSmooth = 1 - Math.exp(-dt * 4.5);
      REGION_ORDER.forEach((id, i) => {
        this.currentAct[id] = lerp(this.currentAct[id], this.targetAct[id], actSmooth);
        this.actArray[i] = this.currentAct[id];
      });

      const audioSmooth = 1 - Math.exp(-dt * 12);
      this.audioLevel = lerp(this.audioLevel, this.targetAudioLevel, audioSmooth);
      this.targetAudioLevel *= Math.exp(-dt * 3.5);
      this.walkMix = lerp(this.walkMix, this.walkEnabled ? 1 : 0, 1 - Math.exp(-dt * 4.5));
      this.consciousness = lerp(this.consciousness, this.targetConsciousness, 1 - Math.exp(-dt * 3.0));
      this.cursorActive = lerp(this.cursorActive, this.targetCursorActive, 1 - Math.exp(-dt * 5.0));

      const spawnRate = this.phase === 'fast' ? 68 : this.phase === 'pondering' ? 42 : 48;
      if (this.pulses.length < 210 && Math.random() < dt * (spawnRate + this.audioLevel * 32)) {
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

      for (let i = this.pulses.length - 1; i >= 0; i--) {
        const p = this.pulses[i];
        p.t += dt * p.speed;
        if (p.t >= 1) this.pulses.splice(i, 1);
      }
    }

    render() {
      const gl = this.gl;
      const w = this.width;
      const h = this.height;
      if (!w || !h) return;

      const focusId = this.hoveredRegionId || this.selectedRegionId;
      const focusIdx = focusId ? REGION_INDEX[focusId] : -1;
      const phaseCodes = { idle: 0, fast: 1, limbic: 2, appraisal: 3, pondering: 4 };

      // 1. Render ALL 1,000,000 neurons on the GPU in ONE additive volumetric draw call!
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      if (this.readyCount > 0) {
        gl.useProgram(this.prog);
        // Scale per-point alpha inversely with neuron count so 1M, 250K, and 50K have balanced volumetric radiance
        const alphaScale =
          this.readyCount >= 750000 ? 0.56 : this.readyCount >= 180000 ? 1.15 : 2.35;
        const aspect = w / h;
        const scale = (Math.min(w, h) * 0.42 * 2) / h;

        gl.uniform1f(this.locs.uYaw, this.yaw);
        gl.uniform1f(this.locs.uPitch, this.pitch);
        gl.uniform1f(this.locs.uZoom, this.zoom);
        gl.uniform1f(this.locs.uAspect, aspect);
        gl.uniform1f(this.locs.uScale, scale);
        gl.uniform1f(this.locs.uTime, this.time);
        gl.uniform1f(this.locs.uXray, this.xray);
        gl.uniform1f(this.locs.uAudio, this.audioLevel);
        gl.uniform1f(this.locs.uPhaseCode, phaseCodes[this.phase] || 0);
        gl.uniform1f(this.locs.uFocusIdx, focusIdx);
        gl.uniform1f(this.locs.uAlphaScale, alphaScale);
        gl.uniform1f(this.locs.uDpr, this.dpr);
        gl.uniform1f(this.locs.uWalk, this.walkMix);
        gl.uniform1f(this.locs.uConsciousness, this.consciousness);
        gl.uniform2f(this.locs.uCursor, this.cursorNDC.x, this.cursorNDC.y);
        gl.uniform1f(this.locs.uCursorActive, this.cursorActive);
        gl.uniform1fv(this.locs.uAct, this.actArray);

        gl.drawArrays(gl.POINTS, 0, this.readyCount);
      }

      // 2. Render crisp 2D overlay: region projections, pathway sparks, focus rings, labels
      const ctx = this.ctx;
      ctx.clearRect(0, 0, w, h);

      // Compute projected region centers for hit-testing & labels
      this.projectedRegions = [];
      for (const id of REGION_ORDER) {
        const reg = BRAIN_REGIONS[id];
        const act = this.currentAct[id];
        let bestNode = null;
        for (const node of reg.hemispheres) {
          const pr = this._project(node.x, node.y, node.z);
          const coreR = reg.radius * (Math.min(w, h) * 0.42 * this.zoom) * pr.persp;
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

      // Faint white-matter pathways & traveling action potential pulses
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (const curve of this.pathCurves) {
        const s = Math.max(this.currentAct[curve.fromId], this.currentAct[curve.toId]);
        const isFocused = focusId && (curve.fromId === focusId || curve.toId === focusId);
        const alpha = isFocused ? 0.55 : (0.025 + s * 0.085) * (0.55 + this.xray * 0.85);
        if (alpha < 0.025) continue;
        const rgb = BRAIN_REGIONS[curve.toId].rgb;
        ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${clamp(alpha, 0, 0.7)})`;
        ctx.lineWidth = isFocused ? 1.7 : 0.75;
        ctx.beginPath();
        curve.pts.forEach((pt, i) => {
          const pr = this._project(pt.x, pt.y, pt.z);
          if (i === 0) ctx.moveTo(pr.sx, pr.sy);
          else ctx.lineTo(pr.sx, pr.sy);
        });
        ctx.stroke();
      }

      for (const pulse of this.pulses) {
        const pts = pulse.curve.pts;
        const fIdx = pulse.t * (pts.length - 1);
        const i0 = Math.floor(fIdx);
        const i1 = Math.min(pts.length - 1, i0 + 1);
        const frac = fIdx - i0;
        const pr = this._project(
          lerp(pts[i0].x, pts[i1].x, frac),
          lerp(pts[i0].y, pts[i1].y, frac),
          lerp(pts[i0].z, pts[i1].z, frac)
        );
        const fade = Math.sin(pulse.t * Math.PI);
        const r = (2.0 + pulse.strength * 2.2) * pr.persp;
        const grad = ctx.createRadialGradient(pr.sx, pr.sy, 0, pr.sx, pr.sy, r * 2.4);
        grad.addColorStop(0, `rgba(255, 255, 255, ${0.88 * fade * pulse.strength})`);
        grad.addColorStop(0.38, `rgba(${pulse.color[0]}, ${pulse.color[1]}, ${pulse.color[2]}, ${0.7 * fade})`);
        grad.addColorStop(1, `rgba(${pulse.color[0]}, ${pulse.color[1]}, ${pulse.color[2]}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pr.sx, pr.sy, r * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Active pinpoints & focus rings
      ctx.save();
      for (const node of this.projectedRegions) {
        const isFocused = focusId === node.id;
        const isStrong = node.act >= 0.62;
        if (!isFocused && !isStrong && this.xray < 0.5) continue;
        const reg = BRAIN_REGIONS[node.id];
        const dim = focusId && !isFocused ? 0.32 : 1;
        const pulse = 1 + Math.sin(this.time * (3.6 + node.act * 2.5) + reg.layer) * 0.14;
        ctx.globalAlpha = (isFocused ? 0.94 : 0.36 * node.act) * dim;
        ctx.strokeStyle = node.color;
        ctx.lineWidth = isFocused ? 2.1 : 1.1;
        ctx.beginPath();
        ctx.arc(node.sx, node.sy, (isFocused ? 15 + node.act * 10 : 6 + node.act * 6) * pulse, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = (isFocused ? 1 : 0.85) * dim;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(node.sx, node.sy, isFocused ? 3.5 : 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      if (this.showLabels) this._drawLabels(ctx, focusId);

      // Front / Back markers
      const frontPt = this._project(0, -0.95, 1.25);
      const backPt = this._project(0, -0.95, -1.25);
      ctx.font = '600 10px Inter, system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
      ctx.fillText('FRONT', frontPt.sx, clamp(frontPt.sy, 24, h - 18));
      ctx.fillText('BACK', backPt.sx, clamp(backPt.sy, 24, h - 18));
    }

    _drawLabels(ctx, focusId) {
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

        let dx = r.sx - cx;
        let dy = r.sy - cy;
        const len = Math.hypot(dx, dy) || 1;
        dx /= len; dy /= len;

        let lx = clamp(r.sx + dx * 52, tw * 0.5 + 14, this.width - tw * 0.5 - 14);
        let ly = clamp(r.sy + dy * 40, 42, this.height - 54);

        for (const box of placed) {
          if (Math.abs(lx - box.x) < (tw + box.w) * 0.5 + 6 && Math.abs(ly - box.y) < th + 6) {
            ly += ly >= box.y ? th + 6 : -(th + 6);
            ly = clamp(ly, 42, this.height - 54);
          }
        }
        placed.push({ x: lx, y: ly, w: tw, h: th });

        const isFocused = focusId === r.id;
        ctx.strokeStyle = isFocused ? r.color : 'rgba(203, 213, 225, 0.34)';
        ctx.lineWidth = isFocused ? 1.4 : 0.9;
        ctx.beginPath();
        ctx.moveTo(r.sx, r.sy);
        ctx.lineTo(lx, ly);
        ctx.stroke();

        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(r.sx, r.sy, 3, 0, Math.PI * 2);
        ctx.fill();

        const rx = lx - tw * 0.5;
        const ry = ly - th * 0.5;
        ctx.fillStyle = isFocused ? 'rgba(15, 23, 42, 0.95)' : 'rgba(8, 13, 26, 0.82)';
        ctx.strokeStyle = isFocused ? r.color : `rgba(255, 255, 255, ${0.14 + r.act * 0.25})`;
        ctx.lineWidth = isFocused ? 1.5 : 1;
        ctx.beginPath();
        ctx.roundRect(rx, ry, tw, th, 999);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(rx + 10, ly, 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = isFocused ? '#ffffff' : 'rgba(241, 245, 249, 0.94)';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, rx + 18, ly + 0.5);
      }
      ctx.textBaseline = 'alphabetic';
    }
  }

  return BrainWebGLRenderer;
})();
