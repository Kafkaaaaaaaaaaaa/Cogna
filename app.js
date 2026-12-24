// UI Controller for NeuroGlow — Human Brain Emotion Simulator
(() => {
  const { BRAIN_REGIONS, REGION_ORDER, analyzeInput } = window.BrainData;
  const { DigitalBrainAffect } = window.DigitalBrainAffectEngine;
  const { RealQuestionClient } = window.RealQuestionAI;
  const { BrainMind } = window.BrainMind;
  const BrainRenderer = window.BrainRenderer;
  const BrainWebGLRenderer = window.BrainWebGLRenderer;

  const PRESET_PROMPTS = [
    { label: 'You ran 10 kms', text: 'You ran 10 kms', tag: 'Action + High' },
    { label: 'Cold "Fine."', text: 'Fine.', tag: 'Polysemy' },
    { label: 'Sarcastic envy', text: 'Must be nice to always get everything handed to you.', tag: 'Masking' },
    { label: 'Bittersweet saudade', text: 'It feels bittersweet and poignant — I miss them terribly, saudade.', tag: 'Cross-cultural' },
    { label: 'Panic & trapped!!', text: "I'm terrified, completely trapped and panicking right now!!", tag: 'Distortions' },
    { label: 'Negated joy', text: 'I am not happy at all, never felt so abandoned.', tag: 'Negation' },
    { label: 'Locked in win!', text: 'We are locked in, no cap — that win was valid and ate!', tag: 'Slang' },
    { label: 'Warm gratitude', text: 'I am deeply grateful and proud of you, thank you for loving and trusting me!', tag: 'Bonding' },
  ];

  // DOM References
  const canvas = document.getElementById('brain-canvas');
  const telemetryLine = document.getElementById('telemetry-line');
  const gpuLoader = document.getElementById('gpu-loader');
  const gpuLoaderText = document.getElementById('gpu-loader-text');
  const gpuLoaderBar = document.getElementById('gpu-loader-bar');
  const form = document.getElementById('prompt-form');
  const input = document.getElementById('prompt-input');
  const micBtn = document.getElementById('mic-btn');
  const liveVoiceBtn = document.getElementById('live-voice-btn');
  const liveVoiceLabel = document.getElementById('live-voice-label');
  const liveBanner = document.getElementById('live-banner');
  const liveTranscriptLine = document.getElementById('live-transcript-line');
  const stopLiveBtn = document.getElementById('stop-live-btn');
  const meterBars = document.querySelectorAll('.meter-bar');
  const modeBtns = document.querySelectorAll('.mode-btn');
  const viewBtns = document.querySelectorAll('[data-view]');
  const toggleLabelsBtn = document.getElementById('toggle-labels');
  const toggleOrbitBtn = document.getElementById('toggle-orbit');
  const toggleWalkBtn = document.getElementById('toggle-walk');
  const toggleDensityBtn = document.getElementById('toggle-density');
  const xraySlider = document.getElementById('xray-slider');
  const stillMindBtn = document.getElementById('still-mind-btn');
  const presetsList = document.getElementById('presets-list');
  const toastEl = document.getElementById('status-toast');

  const feltPrimaryEl = document.getElementById('felt-primary');
  const expressedEmotionEl = document.getElementById('expressed-emotion');
  const actionTendencyEl = document.getElementById('action-tendency');
  const vad3dEl = document.getElementById('vad-3d');
  const affectDiagnosticsEl = document.getElementById('affect-diagnostics');
  const somaticChipsEl = document.getElementById('somatic-chips');
  const needsListEl = document.getElementById('needs-list');

  const ctrlDisplay = document.getElementById('ctrl-display');
  const ctrlAttachment = document.getElementById('ctrl-attachment');
  const ctrlTone = document.getElementById('ctrl-tone');
  const ctrlTrust = document.getElementById('ctrl-trust');
  const valTrust = document.getElementById('val-trust');
  const ctrlO = document.getElementById('ctrl-o');
  const ctrlC = document.getElementById('ctrl-c');
  const ctrlE = document.getElementById('ctrl-e');
  const ctrlA = document.getElementById('ctrl-a');
  const ctrlN = document.getElementById('ctrl-n');
  const valO = document.getElementById('val-o');
  const valC = document.getElementById('val-c');
  const valE = document.getElementById('val-e');
  const valA = document.getElementById('val-a');
  const valN = document.getElementById('val-n');

  const phiLabel = document.getElementById('phi-label');
  const phiPct = document.getElementById('phi-pct');
  const phiBar = document.getElementById('phi-bar');
  const questionCard = document.getElementById('question-card');
  const questionCat = document.getElementById('question-cat');
  const questionText = document.getElementById('question-text');
  const questionErr = document.getElementById('question-err');
  const aiStatusBadge = document.getElementById('ai-status-badge');
  const aiSetupBtn = document.getElementById('ai-setup-btn');
  const askQuestionBtn = document.getElementById('ask-question-btn');
  const replyQuestionBtn = document.getElementById('reply-question-btn');

  const aiModal = document.getElementById('ai-modal');
  const aiModalClose = document.getElementById('ai-modal-close');
  const aiProvider = document.getElementById('ai-provider');
  const cfgFree = document.getElementById('cfg-free');
  const cfgOllama = document.getElementById('cfg-ollama');
  const cfgGemini = document.getElementById('cfg-gemini');
  const cfgOpenai = document.getElementById('cfg-openai');
  const aiOllamaUrl = document.getElementById('ai-ollama-url');
  const aiOllamaModel = document.getElementById('ai-ollama-model');
  const aiGeminiKey = document.getElementById('ai-gemini-key');
  const aiGeminiModel = document.getElementById('ai-gemini-model');
  const aiOpenaiUrl = document.getElementById('ai-openai-url');
  const aiOpenaiKey = document.getElementById('ai-openai-key');
  const aiOpenaiModel = document.getElementById('ai-openai-model');
  const aiTestStatus = document.getElementById('ai-test-status');
  const aiResetThreadBtn = document.getElementById('ai-reset-thread-btn');
  const aiSaveTestBtn = document.getElementById('ai-save-test-btn');
  const neuronIdTag = document.getElementById('neuron-id-tag');
  const neuronMicroThought = document.getElementById('neuron-micro-thought');
  const meetNeuronBtn = document.getElementById('meet-neuron-btn');

  const phaseDot = document.getElementById('phase-dot');
  const phaseLabel = document.getElementById('phase-label');
  const phaseHz = document.getElementById('phase-hz');
  const bandTag = document.getElementById('band-tag');
  const phaseDetail = document.getElementById('phase-detail');
  const phaseSteps = document.querySelectorAll('.phase-step');
  const vaReadout = document.getElementById('va-readout');
  const circumplexCanvas = document.getElementById('circumplex-canvas');
  const circumplexCtx = circumplexCanvas ? circumplexCanvas.getContext('2d') : null;
  const conflictPct = document.getElementById('conflict-pct');
  const conflictBar = document.getElementById('conflict-bar');
  const conflictNote = document.getElementById('conflict-note');
  const ponderBtn = document.getElementById('ponder-btn');
  const thoughtStreamEl = document.getElementById('thought-stream');

  const dominantDot = document.getElementById('dominant-dot');
  const dominantLabel = document.getElementById('dominant-label');
  const dominantPct = document.getElementById('dominant-pct');
  const activePhrase = document.getElementById('active-phrase');
  const activeSummary = document.getElementById('active-summary');

  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');
  const spotlightCard = document.getElementById('selected-region-card');
  const emotionBarsEl = document.getElementById('emotion-bars');
  const pathwayEl = document.getElementById('pathway-timeline');
  const topRegionsEl = document.getElementById('top-regions-list');
  const allRegionsEl = document.getElementById('all-regions-list');
  const chemicalsEl = document.getElementById('chemicals-list');
  const historyEl = document.getElementById('history-list');
  const clearHistoryBtn = document.getElementById('clear-history-btn');

  // App State
  let mode = 'single'; // 'single' | 'blend'
  let currentAnalysis = null;
  let committedAnalysis = null; // Baseline for safe Mood Blend during live interim speech/typing
  let selectedRegionId = null;
  let history = [];
  let toastTimer = null;
  let typeDebounce = null;
  let lastLivePhrase = '';
  let lastThoughtCount = -1;

  const affectEngine = new DigitalBrainAffect({
    openness: 0.55,
    conscientiousness: 0.55,
    extraversion: 0.5,
    agreeableness: 0.6,
    neuroticism: 0.4,
    attachment: 'secure',
    culture_display: 'polite_mask',
  });
  let lastPerceiveTime = performance.now();
  const realAI = new RealQuestionClient();
  let activeAbort = null;
  let awaitingReply = false;
  const mind = new BrainMind();
  let usingWebGL = false;
  let renderer = null;

  const onSelectFromCanvas = (id) => {
    selectedRegionId = id;
    renderSpotlight();
    syncSelectedHighlights();
  };

  const onBuildProgress = (pct, done, total) => {
    if (!gpuLoader) return;
    if (pct < 100) {
      gpuLoader.classList.remove('hidden');
      gpuLoaderText.textContent = `Synthesizing ${formatCompactCount(total * 2001)} modeled (${done.toLocaleString()} / ${total.toLocaleString()} GPU clusters)… ${pct}%`;
      gpuLoaderBar.style.width = `${pct}%`;
    } else {
      gpuLoaderBar.style.width = '100%';
      gpuLoaderText.textContent = `${total.toLocaleString()} GPU clusters online (${formatCompactCount(total * 2001)} modeled)`;
      setTimeout(() => gpuLoader.classList.add('hidden'), 650);
      updateTelemetry();
    }
  };

  if (BrainWebGLRenderer) {
    try {
      renderer = new BrainWebGLRenderer(canvas, {
        onSelectRegion: onSelectFromCanvas,
        onBuildProgress,
      });
      usingWebGL = true;
    } catch (err) {
      console.warn('WebGL unavailable, falling back to 2D Canvas renderer:', err);
      renderer = new BrainRenderer(canvas, { onSelectRegion: onSelectFromCanvas });
      usingWebGL = false;
    }
  } else {
    renderer = new BrainRenderer(canvas, { onSelectRegion: onSelectFromCanvas });
  }

  function formatCompactCount(n) {
    if (n >= 1e9) return `${(n / 1e9).toFixed(3).replace(/\.?0+$/, '')}B`;
    if (n >= 1e6) return `${(n / 1e6).toFixed(1).replace(/\.0$/, '')}M`;
    if (n >= 1e3) return `${Math.round(n / 1e3)}K`;
    return String(n);
  }

  function updateTelemetry() {
    if (!telemetryLine) return;
    const stats = renderer.getStats();
    if (usingWebGL) {
      telemetryLine.textContent = `${formatCompactCount(stats.neurons)} modeled (${formatCompactCount(stats.gpuNeurons)} GPU clusters) · Φ ${Math.round(mind.phi * 100)}% · ${Math.round(mind.neuralHz)} Hz`;
    } else {
      telemetryLine.textContent = `${stats.neurons.toLocaleString()} conscious neurons · Φ ${Math.round(mind.phi * 100)}% · ${Math.round(mind.neuralHz)} Hz`;
    }
  }
  updateTelemetry();

  function showToast(msg, ms = 2800) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), ms);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Blend new thought activations onto previous state (emotional residue)
  function blendAnalysis(prev, next) {
    if (!prev) return next;
    const activations = {};
    const reasons = {};
    for (const id of REGION_ORDER) {
      const pVal = prev.activations[id] || 0.1;
      const nVal = next.activations[id] || 0.1;
      activations[id] = Math.min(1, pVal * 0.42 + nVal * 0.72);
      reasons[id] = nVal >= pVal * 0.75 ? next.reasons[id] : prev.reasons[id];
    }

    // Merge emotions
    const emoMap = {};
    for (const e of prev.emotions) emoMap[e.key] = { ...e, value: Math.round(e.value * 0.48) };
    for (const e of next.emotions) {
      const existing = emoMap[e.key];
      emoMap[e.key] = {
        ...e,
        value: Math.min(100, Math.round((existing ? existing.value : 0) + e.value * 0.78)),
      };
    }
    const emotions = Object.values(emoMap)
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    // Merge chemicals
    const chemMap = {};
    for (const c of prev.chemicals) chemMap[c.name] = { ...c, percent: c.percent * 0.42 };
    for (const c of next.chemicals) {
      const existing = chemMap[c.name];
      chemMap[c.name] = {
        ...c,
        percent: Math.min(100, Math.round((existing ? existing.percent : 0) + c.percent * 0.72)),
      };
    }
    const chemicals = Object.values(chemMap).sort((a, b) => b.percent - a.percent);

    const topRegions = REGION_ORDER.map((id) => ({
      id,
      name: BRAIN_REGIONS[id].name,
      shortName: BRAIN_REGIONS[id].shortName,
      color: BRAIN_REGIONS[id].color,
      category: BRAIN_REGIONS[id].category,
      layer: BRAIN_REGIONS[id].layer,
      value: activations[id],
      percent: Math.round(activations[id] * 100),
      why: reasons[id],
    })).sort((a, b) => b.value - a.value);

    return {
      ...next,
      text: `${prev.text} → ${next.text}`.slice(-90),
      dominantEmotion: emotions[0] || next.dominantEmotion,
      emotions,
      activations,
      reasons,
      topRegions,
      chemicals,
      summary: `Blended emotional residue: ${next.summary}`,
    };
  }

  function runPhrase(text, { recordHistory = true, forceSingle = false, commit = true, burst = true } = {}) {
    const clean = (text || '').trim();
    if (!clean) return;

    const now = performance.now();
    const dtSeconds = Math.min(30, Math.max(0, (now - lastPerceiveTime) / 1000));
    if (commit) lastPerceiveTime = now;

    // Single Thought resets engine state cleanly before perceiving; Mood Blend accumulates!
    if ((mode === 'single' || forceSingle) && commit) {
      affectEngine.resetState();
    }

    const toneHint = ctrlTone ? ctrlTone.value || null : null;
    const senderTrust = ctrlTrust ? Number(ctrlTrust.value) / 100 : 0.6;
    const raw = affectEngine.perceive(clean, {
      dtSeconds: mode === 'blend' ? dtSeconds : 0,
      senderTrust,
      toneHint,
      preview: !commit,
    }) || analyzeInput(clean);
    if (!raw) return;

    const base = commit ? currentAnalysis : committedAnalysis;
    const result = mode === 'blend' && !forceSingle ? blendAnalysis(base, raw) : raw;
    currentAnalysis = result;
    if (commit) {
      committedAnalysis = result;
    }

    // Drive the living human mind (cascade, memory, homeostasis, pondering) + burst!
    mind.processStimulus(result, { commit, blend: mode === 'blend' && !forceSingle });
    renderer.setPhase(mind.phase);
    if (burst) renderer.pulseBurst();
    if (!commit) renderer.setActivations(result.activations, false);

    if (recordHistory) {
      history.unshift({ raw, timestamp: Date.now() });
      if (history.length > 20) history.pop();
    }

    renderAll();
    renderAffectPanel(result.affectSnapshot);
    renderMindUI();

    // Ask a REAL LLM question when a phrase is committed (not on interim preview keystrokes!)
    if (commit && realAI.isConfigured()) {
      realAI.recordUser(clean);
      const qMode = awaitingReply ? 'followup' : 'initial';
      awaitingReply = false;
      requestRealQuestion(clean, result.affectSnapshot, qMode);
    }
  }

  function selectRegion(id) {
    selectedRegionId = selectedRegionId === id ? null : id;
    renderer.setSelectedRegion(selectedRegionId);
    renderSpotlight();
    syncSelectedHighlights();
  }

  function syncSelectedHighlights() {
    document.querySelectorAll('.region-item').forEach((el) => {
      el.classList.toggle('selected', el.dataset.regionId === selectedRegionId);
    });
  }

  function renderSpotlight() {
    if (!selectedRegionId || !currentAnalysis) {
      spotlightCard.classList.add('hidden');
      return;
    }
    const reg = BRAIN_REGIONS[selectedRegionId];
    const pct = Math.round((currentAnalysis.activations[selectedRegionId] || 0) * 100);
    const why = currentAnalysis.reasons[selectedRegionId] || reg.baselineRole;

    spotlightCard.classList.remove('hidden');
    spotlightCard.style.borderColor = reg.color;
    spotlightCard.innerHTML = `
      <div class="spotlight-header">
        <div>
          <div class="spotlight-title">
            <span class="color-swatch" style="background:${reg.color};color:${reg.color}"></span>
            <span>${escapeHtml(reg.name)}</span>
            <span style="color:${reg.color};font-variant-numeric:tabular-nums;margin-left:4px">${pct}%</span>
          </div>
          <div class="spotlight-meta">${escapeHtml(reg.lobe)} · ${escapeHtml(reg.category)}</div>
        </div>
        <button type="button" class="spotlight-close" id="close-spotlight" title="Clear selection">×</button>
      </div>
      <div class="bar-track">
        <div class="bar-fill" style="width:${pct}%;background:${reg.color};color:${reg.color}"></div>
      </div>
      <p class="spotlight-why">${escapeHtml(why)}</p>
      <p class="spotlight-base"><strong>Everyday job:</strong> ${escapeHtml(reg.baselineRole)}</p>
      <div class="chem-chips">
        ${reg.chemicals.map((c) => `<span class="chem-chip">${escapeHtml(c)}</span>`).join('')}
      </div>
    `;
    const closeBtn = document.getElementById('close-spotlight');
    if (closeBtn) closeBtn.addEventListener('click', () => selectRegion(selectedRegionId));
  }

  function renderAll() {
    if (!currentAnalysis) return;
    const a = currentAnalysis;

    // Top-left HUD
    dominantDot.style.background = a.dominantEmotion.color;
    dominantDot.style.color = a.dominantEmotion.color;
    dominantLabel.textContent = a.dominantEmotion.label;
    dominantPct.textContent = `${a.dominantEmotion.value}%`;
    activePhrase.textContent = `"${a.text}"`;
    activeSummary.textContent = a.summary;

    renderSpotlight();

    // Emotion Bars
    emotionBarsEl.innerHTML = a.emotions
      .map(
        (e) => `
      <div class="bar-row">
        <div class="bar-label-row">
          <span class="bar-name">${escapeHtml(e.label)}</span>
          <span class="bar-pct" style="color:${e.color}">${e.value}%</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${e.value}%;background:${e.color};color:${e.color}"></div>
        </div>
      </div>
    `
      )
      .join('');

    // Pathway Timeline
    pathwayEl.innerHTML = a.pathwaySteps
      .map(
        (s, idx) => `
      <div class="timeline-step" style="--step-color:${s.color}" data-region-id="${s.regionId}">
        <div class="step-top">
          <span>${idx + 1}. ${escapeHtml(s.stage)}</span>
          <span style="color:${s.color};font-weight:700">${s.percent}%</span>
        </div>
        <div class="step-region">${escapeHtml(s.regionName)}</div>
        <div class="step-why">${escapeHtml(s.why)}</div>
      </div>
    `
      )
      .join('');

    pathwayEl.querySelectorAll('.timeline-step').forEach((el) => {
      el.addEventListener('click', () => selectRegion(el.dataset.regionId));
    });

    // Top Active Regions
    const renderRegionCard = (r) => `
      <div class="region-item ${selectedRegionId === r.id ? 'selected' : ''}" data-region-id="${r.id}" style="--item-color:${r.color}">
        <div class="region-top">
          <div class="region-name-wrap">
            <span class="color-swatch" style="background:${r.color};color:${r.color}"></span>
            <span class="region-name">${escapeHtml(r.name)}</span>
          </div>
          <span class="region-pct" style="color:${r.color}">${r.percent}%</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${r.percent}%;background:${r.color};color:${r.color}"></div>
        </div>
        <div class="region-why">${escapeHtml(r.why)}</div>
      </div>
    `;

    topRegionsEl.innerHTML = a.topRegions.map(renderRegionCard).join('');
    if (allRegionsEl) allRegionsEl.innerHTML = '';

    document.querySelectorAll('.region-item').forEach((el) => {
      el.addEventListener('click', () => selectRegion(el.dataset.regionId));
    });

    // Chemicals (live homeostatic values)
    renderLiveChemicals();

    // History
    if (history.length === 0) {
      historyEl.innerHTML = `<p class="section-note">No thoughts logged yet.</p>`;
    } else {
      historyEl.innerHTML = history
        .map((item, idx) => {
          const dom = item.raw.dominantEmotion;
          const time = new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          return `
            <div class="history-item" data-idx="${idx}">
              <div class="history-phrase">"${escapeHtml(item.raw.text)}"</div>
              <div class="history-meta">
                <span class="color-swatch" style="width:7px;height:7px;background:${dom.color};color:${dom.color}"></span>
                <span style="color:${dom.color};font-weight:600">${escapeHtml(dom.label)}</span>
                <span>· ${dom.value}%</span>
                <span>· ${time}</span>
              </div>
            </div>
          `;
        })
        .join('');
      historyEl.querySelectorAll('.history-item').forEach((el) => {
        el.addEventListener('click', () => {
          const entry = history[Number(el.dataset.idx)];
          if (!entry) return;
          input.value = entry.raw.text;
          runPhrase(entry.raw.text, { recordHistory: false, forceSingle: true });
          showToast(`Replaying: "${entry.raw.text}"`);
        });
      });
    }
  }

  // Render Preset Pills
  presetsList.innerHTML = PRESET_PROMPTS.map(
    (p, idx) => `
      <button type="button" class="preset-pill ${idx === 0 ? 'featured' : ''}" data-text="${escapeHtml(p.text)}">
        <span>${escapeHtml(p.label)}</span>
        <span class="preset-tag">${escapeHtml(p.tag)}</span>
      </button>
    `
  ).join('');

  presetsList.querySelectorAll('.preset-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const text = btn.dataset.text;
      input.value = text;
      runPhrase(text);
    });
  });

  // Real-time live reaction while typing (debounced so it glows smoothly keystroke by keystroke)
  input.addEventListener('input', () => {
    clearTimeout(typeDebounce);
    const val = input.value.trim();
    if (val.length < 3) return;
    typeDebounce = setTimeout(() => {
      if (val === lastLivePhrase) return;
      lastLivePhrase = val;
      runPhrase(val, { recordHistory: false, commit: false, burst: false });
    }, 110);
  });

  // Form Submission (commits phrase & saves to history)
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearTimeout(typeDebounce);
    const val = input.value.trim();
    if (!val) {
      showToast('Type or say a feeling or event first!');
      input.focus();
      return;
    }
    lastLivePhrase = val;
    runPhrase(val, { recordHistory: true, commit: true, burst: true });
  });

  // Mode Switch
  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.dataset.mode;
      modeBtns.forEach((b) => b.classList.toggle('active', b === btn));
      showToast(
        mode === 'blend'
          ? 'Mood Blend ON — new thoughts layer over previous feelings.'
          : 'Single Thought mode — each phrase lights up fresh.'
      );
    });
  });

  // Camera View Presets
  viewBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const view = btn.dataset.view;
      renderer.setView(view);
      viewBtns.forEach((b) => b.classList.toggle('active', b === btn));
      if (view === 'xray') xraySlider.value = 88;
      else if (view === 'side') xraySlider.value = 20;
      else if (view === 'front') xraySlider.value = 28;
      else if (view === 'top') xraySlider.value = 24;
      else xraySlider.value = 25;
    });
  });

  function renderAffectPanel(snap) {
    if (!snap || !feltPrimaryEl) return;
    feltPrimaryEl.textContent = snap.felt_label;
    expressedEmotionEl.textContent = snap.expressed_label;
    expressedEmotionEl.style.color =
      snap.expressed_emotion !== snap.felt_primary ? '#fbbf24' : '#f8fafc';
    actionTendencyEl.textContent = snap.action_tendency;
    vad3dEl.textContent = `V ${snap.vad.valence >= 0 ? '+' : ''}${snap.vad.valence.toFixed(2)} · A ${snap.vad.arousal.toFixed(2)} · D ${snap.vad.dominance.toFixed(2)}`;

    // Diagnostics: Masking, Transitions, Cognitive Distortions, Polysemy & Stylometry Notes
    const diagItems = [];
    if (snap.expressed_emotion !== snap.felt_primary) {
      diagItems.push({
        color: '#fbbf24',
        title: 'Display Rule Mask Active',
        body: `Internally feeling ${snap.felt_label}, outwardly showing ${snap.expressed_label}.`,
      });
    }
    if (snap.masking_hypothesis && snap.masking_hypothesis.length > 0) {
      diagItems.push({
        color: '#c084fc',
        title: 'Masking Hypothesis (Hidden Primary)',
        body: `Surface emotion may conceal: ${snap.masking_hypothesis.map((m) => m.label).join(', ')}.`,
      });
    }
    for (const tr of snap.transitions_fired || []) {
      diagItems.push({ color: '#fb7185', title: 'State Transition Fired', body: tr });
    }
    if (snap.cognitive_distortions && snap.cognitive_distortions.length > 0) {
      diagItems.push({
        color: '#ef4444',
        title: 'Cognitive Distortions Detected',
        body: snap.cognitive_distortions.map((d) => d.replace(/_/g, ' ')).join(' · '),
      });
    }
    for (const n of snap.notes || []) {
      diagItems.push({ color: '#38bdf8', title: 'Lexicon / Context Signal', body: n });
    }
    affectDiagnosticsEl.innerHTML = diagItems.length > 0
      ? diagItems.map((d) => `<div class="diag-item" style="--diag-color:${d.color}"><strong>${escapeHtml(d.title)}</strong>${escapeHtml(d.body)}</div>`).join('')
      : `<p class="section-note">No masking, distortions, or polysemy flips detected on this input. Try <em>"Fine."</em> or <em>"Must be nice"</em>!</p>`;

    // Somatic cues
    somaticChipsEl.innerHTML = (snap.somatic_cues || [])
      .map((c) => `<span class="chem-chip">${escapeHtml(c)}</span>`)
      .join('');

    // 8 Core Human Needs
    needsListEl.innerHTML = affectEngine.getNeedsList()
      .map(
        (n) => `
      <div class="bar-row">
        <div class="bar-label-row">
          <span class="bar-name">${escapeHtml(n.label)}</span>
          <span class="bar-pct" style="color:${n.color}">${n.percent}%</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${n.percent}%;background:${n.color};color:${n.color}"></div>
        </div>
      </div>
    `
      )
      .join('');
  }

  function syncPersonalityControls() {
    if (!ctrlDisplay) return;
    const apply = (rerun = true) => {
      valTrust.textContent = `${ctrlTrust.value}%`;
      valO.textContent = `${ctrlO.value}%`;
      valC.textContent = `${ctrlC.value}%`;
      valE.textContent = `${ctrlE.value}%`;
      valA.textContent = `${ctrlA.value}%`;
      valN.textContent = `${ctrlN.value}%`;
      affectEngine.setPersonality({
        culture_display: ctrlDisplay.value,
        attachment: ctrlAttachment.value,
        openness: Number(ctrlO.value) / 100,
        conscientiousness: Number(ctrlC.value) / 100,
        extraversion: Number(ctrlE.value) / 100,
        agreeableness: Number(ctrlA.value) / 100,
        neuroticism: Number(ctrlN.value) / 100,
      });
      if (rerun && input.value.trim()) {
        runPhrase(input.value.trim(), { recordHistory: false, forceSingle: mode === 'single', commit: true, burst: false });
      }
    };
    [ctrlDisplay, ctrlAttachment, ctrlTone].forEach((el) => el.addEventListener('change', () => apply(true)));
    [ctrlTrust, ctrlO, ctrlC, ctrlE, ctrlA, ctrlN].forEach((el) => el.addEventListener('input', () => apply(false)));
    [ctrlTrust, ctrlO, ctrlC, ctrlE, ctrlA, ctrlN].forEach((el) => el.addEventListener('change', () => apply(true)));
  }
  syncPersonalityControls();

  function renderLiveChemicals() {
    const chems = mind.getLiveChemicalList();
    chemicalsEl.innerHTML = chems
      .map(
        (c) => `
      <div class="bar-row">
        <div class="bar-label-row">
          <div>
            <span class="bar-name">${escapeHtml(c.name)}</span>
            <span class="bar-sub"> · ${escapeHtml(c.role)}</span>
          </div>
          <span class="bar-pct" style="color:${c.color}">${c.percent}%</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${c.percent}%;background:${c.color};color:${c.color}"></div>
        </div>
      </div>
    `
      )
      .join('');
  }

  function renderCircumplex(va, trail) {
    if (!circumplexCtx || !circumplexCanvas) return;
    const ctx = circumplexCtx;
    const w = circumplexCanvas.width;
    const h = circumplexCanvas.height;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const rx = w * 0.42;
    const ry = h * 0.39;

    ctx.clearRect(0, 0, w, h);

    // Subtle colored quadrant glows
    const qGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, w * 0.52);
    qGrad.addColorStop(0, 'rgba(30, 41, 70, 0.28)');
    qGrad.addColorStop(1, 'rgba(6, 10, 22, 0.92)');
    ctx.fillStyle = qGrad;
    ctx.fillRect(0, 0, w, h);

    // Crosshairs & ellipse ring
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, 12);
    ctx.lineTo(cx, h - 12);
    ctx.moveTo(16, cy);
    ctx.lineTo(w - 16, cy);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Quadrant labels
    ctx.font = '600 9.5px Inter, system-ui, sans-serif';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.58)';
    ctx.textAlign = 'center';
    ctx.fillText('ELECTRIFIED / HIGH AROUSAL', cx, 13);
    ctx.fillText('STILL / LOW AROUSAL', cx, h - 5);
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(251, 113, 133, 0.72)';
    ctx.fillText('Distress', 8, cy - 6);
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(52, 211, 153, 0.78)';
    ctx.fillText('Delight', w - 8, cy - 6);

    // Subtle emotion landmarks
    ctx.font = '500 9px Inter, system-ui, sans-serif';
    ctx.fillStyle = 'rgba(203, 213, 225, 0.36)';
    ctx.textAlign = 'center';
    ctx.fillText('Joy', cx + rx * 0.72, cy - ry * 0.56);
    ctx.fillText('Anger', cx - rx * 0.65, cy - ry * 0.72);
    ctx.fillText('Fear', cx - rx * 0.74, cy - ry * 0.42);
    ctx.fillText('Calm', cx + rx * 0.56, cy + ry * 0.62);
    ctx.fillText('Sadness', cx - rx * 0.68, cy + ry * 0.48);

    // Emotional trajectory trail
    if (trail && trail.length > 1) {
      ctx.beginPath();
      trail.forEach((pt, idx) => {
        const px = cx + pt.v * rx;
        const py = cy - pt.a * ry;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.48)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Current glowing orb
    const ox = cx + va.v * rx;
    const oy = cy - va.a * ry;
    const orbColor =
      va.v >= 0.25 && va.a >= 0.2
        ? '#fbbf24'
        : va.v >= 0.25
        ? '#34d399'
        : va.v <= -0.25 && va.a >= 0.2
        ? '#ff3b6b'
        : va.v <= -0.25
        ? '#818cf8'
        : '#c084fc';

    const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, 20);
    g.addColorStop(0, orbColor);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ox, oy, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(ox, oy, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  function renderMindUI() {
    const phaseOrder = ['fast', 'limbic', 'appraisal', 'pondering'];
    const pIdx = phaseOrder.indexOf(mind.phase);
    const meta = window.BrainMind.PHASE_META[mind.phase] || window.BrainMind.PHASE_META.idle;

    phaseDot.style.background = meta.color;
    phaseDot.style.color = meta.color;
    phaseLabel.textContent = meta.label;
    phaseHz.textContent = `${Math.round(mind.neuralHz)} Hz`;
    bandTag.textContent = mind.getBandName().split(' ')[0];
    phaseDetail.textContent = meta.detail;

    // Live Consciousness (Simulated Phi) readout
    const phiVal = Math.round(mind.phi * 100);
    phiPct.textContent = `${phiVal}%`;
    phiBar.style.width = `${phiVal}%`;
    phiLabel.textContent = mind.getConsciousnessLabel();

    // Live Real AI status badge
    updateAIBadge();

    phaseSteps.forEach((el) => {
      const idx = phaseOrder.indexOf(el.dataset.phase);
      el.classList.toggle('active', idx === pIdx);
      el.classList.toggle('done', pIdx > idx);
    });

    const vStr = `${mind.currentVA.v >= 0 ? '+' : ''}${mind.currentVA.v.toFixed(2)}`;
    const aStr = `${mind.currentVA.a >= 0 ? '+' : ''}${mind.currentVA.a.toFixed(2)}`;
    vaReadout.textContent = `V ${vStr} · A ${aStr}`;
    renderCircumplex(mind.currentVA, mind.vaTrail);

    // Mixed feelings / conflict
    conflictPct.textContent = `${mind.conflict.score}%`;
    conflictBar.style.width = `${mind.conflict.score}%`;
    if (mind.conflict.pair) {
      const [e1, e2] = mind.conflict.pair;
      conflictNote.textContent = `Competing tug between ${e1.label} (${e1.value}%) and ${e2.label} (${e2.value}%).`;
    } else {
      conflictNote.textContent = 'Feelings are relatively aligned right now.';
    }

    // Inner monologue stream (only rebuild DOM when a new reflection arrives so fade-in plays once!)
    if (mind.thoughtCount !== lastThoughtCount) {
      lastThoughtCount = mind.thoughtCount;
      thoughtStreamEl.innerHTML = mind.thoughtLog
        .map((t) => {
          const time = new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
          return `
            <div class="thought-card" style="--thought-color:${t.color}">
              <div class="thought-meta">
                <span style="color:${t.color}">${escapeHtml(t.stage)}</span>
                <span>${time}</span>
              </div>
              <p class="thought-text">"${escapeHtml(t.text)}"</p>
            </div>
          `;
        })
        .join('');
    }
  }

  // Autonomous mind loop (drives anatomical wave cascades, DMN pondering, and chemical decay!)
  let lastMindTime = performance.now();
  let lastUiPaint = 0;
  function mindLoop(now) {
    const dt = Math.min((now - lastMindTime) / 1000, 0.05);
    lastMindTime = now;
    const state = mind.tick(dt);
    renderer.setActivations(state.activations, false);
    renderer.setPhase(state.phase);
    if (renderer.setConsciousness) renderer.setConsciousness(state.phi);

    if (state.phaseChanged || state.emittedThought || now - lastUiPaint > 260) {
      lastUiPaint = now;
      renderMindUI();
      updateTelemetry();
      if (chemicalsEl.closest('.tab-panel.active')) {
        renderLiveChemicals();
      }
    }
    requestAnimationFrame(mindLoop);
  }
  requestAnimationFrame(mindLoop);

  function renderNeuronProfile(profile) {
    if (!profile) return;
    const clusterText = profile.clusterId ? ` · Cluster #${profile.clusterId.toLocaleString()}` : '';
    neuronIdTag.innerHTML = `<span style="color:${profile.color}">●</span> Neuron #${profile.id.toLocaleString()} · ${escapeHtml(profile.temperament)}`;
    neuronMicroThought.textContent = `"${profile.microThought}" (${profile.regionName}${clusterText} · ${profile.state} · Coherence ${profile.coherence}% · Walk ${profile.walkSpeed}×)`;
  }

  function updateAIBadge(thinking = false) {
    if (!aiStatusBadge) return;
    if (thinking) {
      aiStatusBadge.className = 'ai-status-badge thinking';
      aiStatusBadge.textContent = 'Thinking…';
    } else if (realAI.isConfigured()) {
      aiStatusBadge.className = 'ai-status-badge online';
      aiStatusBadge.textContent = realAI.getStatusLabel();
    } else {
      aiStatusBadge.className = 'ai-status-badge offline';
      aiStatusBadge.textContent = 'Not Connected';
    }
  }

  async function requestRealQuestion(userText, snapshot, qMode = 'initial') {
    if (!realAI.isConfigured()) {
      questionCat.textContent = 'Real AI Not Connected';
      questionText.textContent = 'Click "Setup AI" to connect local Ollama (free, offline), Google Gemini, or an OpenAI-compatible model.';
      questionErr.classList.add('hidden');
      updateAIBadge(false);
      return;
    }

    if (activeAbort) activeAbort.abort();
    activeAbort = new AbortController();

    updateAIBadge(true);
    questionErr.classList.add('hidden');
    questionCat.textContent = qMode === 'followup' ? 'Following Up…' : qMode === 'deeper' ? 'Asking Deeper…' : 'Questioning…';
    questionCard.style.borderColor = 'rgba(56, 189, 248, 0.72)';

    try {
      const q = await realAI.generateQuestion({
        userText,
        snapshot,
        mode: qMode,
        signal: activeAbort.signal,
      });
      mind.currentQuestion = {
        category: realAI.getStatusLabel(),
        color: '#34d399',
        text: q,
        timestamp: Date.now(),
      };
      questionCat.textContent = qMode === 'followup' ? 'Real Follow-Up' : 'Live Question';
      questionCat.style.color = '#6ee7b7';
      questionText.textContent = q;
      questionCard.style.borderColor = 'rgba(52, 211, 153, 0.55)';
      mind._pushThought({ stage: 'Live AI Question', color: '#34d399', text: q });
      renderer.pulseBurst();
      updateAIBadge(false);
      renderMindUI();
    } catch (err) {
      if (err.name === 'AbortError') return;
      updateAIBadge(false);
      questionCat.textContent = 'Connection Error';
      questionCat.style.color = '#fda4af';
      questionCard.style.borderColor = 'rgba(251, 113, 133, 0.55)';
      questionErr.textContent = err.message || 'Could not reach AI endpoint.';
      questionErr.classList.remove('hidden');
    }
  }

  function openAIModal() {
    const cfg = realAI.getConfig();
    aiProvider.value = cfg.provider;
    aiOllamaUrl.value = cfg.ollamaUrl;
    aiOllamaModel.value = cfg.ollamaModel;
    aiGeminiKey.value = cfg.geminiKey;
    aiGeminiModel.value = cfg.geminiModel;
    aiOpenaiUrl.value = cfg.openaiUrl;
    aiOpenaiKey.value = cfg.openaiKey;
    aiOpenaiModel.value = cfg.openaiModel;
    syncProviderVisibility();
    aiTestStatus.classList.add('hidden');
    aiModal.classList.remove('hidden');
  }

  function syncProviderVisibility() {
    const p = aiProvider.value;
    if (cfgFree) cfgFree.classList.toggle('hidden', p !== 'free');
    cfgOllama.classList.toggle('hidden', p !== 'ollama');
    cfgGemini.classList.toggle('hidden', p !== 'gemini');
    cfgOpenai.classList.toggle('hidden', p !== 'openai');
  }

  aiSetupBtn.addEventListener('click', openAIModal);
  aiModalClose.addEventListener('click', () => aiModal.classList.add('hidden'));
  aiModal.addEventListener('click', (e) => {
    if (e.target === aiModal) aiModal.classList.add('hidden');
  });
  aiProvider.addEventListener('change', syncProviderVisibility);

  aiResetThreadBtn.addEventListener('click', () => {
    realAI.resetThread();
    awaitingReply = false;
    showToast('AI conversation thread cleared.');
  });

  aiSaveTestBtn.addEventListener('click', async () => {
    realAI.updateConfig({
      provider: aiProvider.value,
      ollamaUrl: aiOllamaUrl.value.trim(),
      ollamaModel: aiOllamaModel.value.trim(),
      geminiKey: aiGeminiKey.value.trim(),
      geminiModel: aiGeminiModel.value.trim(),
      openaiUrl: aiOpenaiUrl.value.trim(),
      openaiKey: aiOpenaiKey.value.trim(),
      openaiModel: aiOpenaiModel.value.trim(),
    });
    updateAIBadge(false);

    if (aiProvider.value === 'off' || !realAI.isConfigured()) {
      aiTestStatus.className = 'modal-status';
      aiTestStatus.textContent = 'Real AI questioning is disabled. No fake canned questions will be shown.';
      aiTestStatus.classList.remove('hidden');
      return;
    }

    aiTestStatus.className = 'modal-status';
    aiTestStatus.textContent = 'Sending live test prompt…';
    aiTestStatus.classList.remove('hidden');
    aiSaveTestBtn.disabled = true;

    try {
      const testInput = input.value.trim() || 'You ran 10 kms';
      const snap = affectEngine.snapshot();
      const q = await realAI.generateQuestion({
        userText: testInput,
        snapshot: snap,
        mode: 'initial',
      });
      aiTestStatus.className = 'modal-status ok';
      aiTestStatus.textContent = `Connected! Live question: "${q}"`;
      questionCat.textContent = 'Live Question';
      questionCat.style.color = '#6ee7b7';
      questionText.textContent = q;
      questionErr.classList.add('hidden');
      questionCard.style.borderColor = 'rgba(52, 211, 153, 0.55)';
      mind._pushThought({ stage: 'Live AI Question', color: '#34d399', text: q });
      renderMindUI();
      updateAIBadge(false);
    } catch (err) {
      aiTestStatus.className = 'modal-status err';
      aiTestStatus.textContent = `Connection failed: ${err.message}`;
      updateAIBadge(false);
    } finally {
      aiSaveTestBtn.disabled = false;
    }
  });

  askQuestionBtn.addEventListener('click', () => {
    if (!realAI.isConfigured()) {
      openAIModal();
      return;
    }
    const text = input.value.trim() || (currentAnalysis && currentAnalysis.text) || 'How am I feeling right now?';
    requestRealQuestion(text, affectEngine.snapshot(), 'deeper');
    renderer.setPhase('pondering');
    renderer.pulseBurst();
  });

  replyQuestionBtn.addEventListener('click', () => {
    if (!realAI.isConfigured()) {
      openAIModal();
      return;
    }
    if (mind.currentQuestion) {
      mind.setReplyingTo(mind.currentQuestion.text);
    }
    awaitingReply = true;
    input.value = '';
    input.placeholder = 'Answer its question (type or click Live Mic)...';
    input.focus();
    showToast('Answering the AI\'s question — type or speak your reply!');
  });

  meetNeuronBtn.addEventListener('click', () => {
    const total = renderer.getStats().neurons || 2001000000;
    const profile = mind.sampleNeuron(selectedRegionId, total);
    renderNeuronProfile(profile);
    renderer.pulseBurst();
  });

  if (toggleWalkBtn) {
    toggleWalkBtn.addEventListener('click', () => {
      const active = toggleWalkBtn.classList.toggle('active');
      if (renderer.setWalkEnabled) {
        renderer.setWalkEnabled(active);
      }
      showToast(
        active
          ? 'Alive Walk ON — all neurons walk & react to your cursor.'
          : 'Alive Walk paused — neurons held in static anatomy.'
      );
    });
  }

  if (!usingWebGL) {
    toggleDensityBtn.textContent = 'Max 8K';
  }
  toggleDensityBtn.addEventListener('click', () => {
    if (usingWebGL) {
      const order = ['1m', '250k', '50k'];
      const labels = { '1m': '2B Pop', '250k': '500M Pop', '50k': '100M Pop' };
      const notes = {
        '1m': '2.001B modeled via 1,000,000 live GPU micro-columns',
        '250k': '500M modeled via 250,000 live GPU micro-columns',
        '50k': '100M modeled via 50,000 live GPU micro-columns',
      };
      const next = order[(order.indexOf(renderer.density) + 1) % order.length];
      renderer.setDensity(next);
      toggleDensityBtn.textContent = labels[next];
      toggleDensityBtn.classList.toggle('active', next === '1m');
      updateTelemetry();
      showToast(notes[next]);
    } else {
      const next = renderer.density === 'max' ? 'high' : 'max';
      renderer.setDensity(next);
      toggleDensityBtn.classList.toggle('active', next === 'max');
      toggleDensityBtn.textContent = next === 'max' ? 'Max 8K' : 'High 4K';
      updateTelemetry();
      showToast(
        next === 'max'
          ? `Max neural capacity active (${renderer.getStats().neurons.toLocaleString()} neurons)`
          : `Smooth mode active (${renderer.getStats().neurons.toLocaleString()} neurons)`
      );
    }
  });

  ponderBtn.addEventListener('click', () => {
    mind.ponderNow();
    renderer.setPhase('pondering');
    renderer.pulseBurst();
    renderMindUI();
  });

  stillMindBtn.addEventListener('click', () => {
    affectEngine.resetState();
    mind.resetToCalm();
    renderer.setPhase('idle');
    renderAffectPanel(affectEngine.snapshot());
    renderMindUI();
    showToast('Settling gently toward calm resting baseline...');
  });

  toggleLabelsBtn.addEventListener('click', () => {
    const active = toggleLabelsBtn.classList.toggle('active');
    renderer.setShowLabels(active);
  });

  toggleOrbitBtn.addEventListener('click', () => {
    const active = toggleOrbitBtn.classList.toggle('active');
    renderer.setAutoOrbit(active);
  });

  xraySlider.addEventListener('input', () => {
    renderer.setXray(Number(xraySlider.value) / 100);
  });

  // Tabs
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      tabBtns.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-selected', String(isActive));
      });
      tabPanels.forEach((p) => p.classList.toggle('active', p.dataset.panel === target));
    });
  });

  clearHistoryBtn.addEventListener('click', () => {
    history = [];
    renderAll();
  });

  // Continuous Real-Time Voice + Audio Reactivity (Web Speech API + Web Audio Analyser)
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let liveActive = false;
  let restarting = false;
  let audioStream = null;
  let audioCtx = null;
  let analyser = null;
  let meterRaf = null;
  let interimThrottle = 0;

  function startAudioMeter() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    navigator.mediaDevices
      .getUserMedia({ audio: true })
      .then((stream) => {
        if (!liveActive) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        audioStream = stream;
        const AudioContextCls = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContextCls();
        const source = audioCtx.createMediaStreamSource(stream);
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.72;
        source.connect(analyser);

        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          if (!liveActive || !analyser) return;
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < 36; i++) sum += data[i];
          const rawLevel = Math.min(1, sum / (36 * 135));
          const level = rawLevel < 0.08 ? 0 : rawLevel;
          renderer.setAudioLevel(level);

          meterBars.forEach((bar, idx) => {
            const band = data[idx * 5 + 2] || 0;
            const h = 4 + Math.round((band / 255) * 14 + level * 6);
            bar.style.height = `${Math.min(18, h)}px`;
          });
          meterRaf = requestAnimationFrame(tick);
        };
        meterRaf = requestAnimationFrame(tick);
      })
      .catch(() => {
        // Gracefully keep speech recognition running even without audio meter
      });
  }

  function stopAudioMeter() {
    if (meterRaf) {
      cancelAnimationFrame(meterRaf);
      meterRaf = null;
    }
    renderer.setAudioLevel(0);
    meterBars.forEach((bar) => {
      bar.style.height = '4px';
    });
    if (audioStream) {
      audioStream.getTracks().forEach((t) => t.stop());
      audioStream = null;
    }
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
    analyser = null;
  }

  function setLiveUI(active) {
    micBtn.classList.toggle('listening', active);
    liveVoiceBtn.classList.toggle('active', active);
    liveVoiceLabel.textContent = active ? 'Live ON' : 'Live Mic';
    liveBanner.classList.toggle('hidden', !active);
  }

  function startLiveVoice() {
    if (!SpeechRecognition) {
      showToast('Live voice needs Chrome or Edge! Real-time typing works in every browser.', 4200);
      return;
    }
    if (liveActive) return;
    liveActive = true;
    setLiveUI(true);
    liveTranscriptLine.textContent = 'Listening live — start talking and watch the brain light up...';
    startAudioMeter();
    try {
      recognition.start();
    } catch {
      // already started
    }
  }

  function stopLiveVoice() {
    liveActive = false;
    restarting = false;
    setLiveUI(false);
    stopAudioMeter();
    if (recognition) {
      try {
        recognition.stop();
      } catch {}
    }
    showToast('Live Mic stopped.');
  }

  function toggleLiveVoice() {
    if (liveActive) stopLiveVoice();
    else startLiveVoice();
  }

  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let finalSegment = '';
      let interimSegment = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const txt = res[0].transcript;
        if (res.isFinal) finalSegment += txt + ' ';
        else interimSegment += txt;
      }

      const finalClean = finalSegment.trim();
      const interimClean = interimSegment.trim();

      // Update live caption overlay immediately
      if (finalClean || interimClean) {
        const parts = [];
        if (finalClean) parts.push(`<span>${escapeHtml(finalClean)}</span>`);
        if (interimClean) parts.push(`<span class="interim">${escapeHtml(interimClean)}</span>`);
        liveTranscriptLine.innerHTML = parts.join(' ');
      }

      // If a phrase finished, commit it cleanly to history + trigger big neural pulse
      if (finalClean) {
        input.value = finalClean;
        lastLivePhrase = finalClean;
        runPhrase(finalClean, { recordHistory: true, commit: true, burst: true });
        return;
      }

      // Otherwise react word-by-word in real time on interim speech!
      if (interimClean) {
        // Keep the latest ~18 words so ongoing speech shifts smoothly to the newest emotion
        const words = interimClean.split(/\s+/);
        const liveWindow = words.slice(-18).join(' ');
        input.value = liveWindow;

        const now = performance.now();
        if (now - interimThrottle > 120 && liveWindow !== lastLivePhrase) {
          interimThrottle = now;
          lastLivePhrase = liveWindow;
          runPhrase(liveWindow, { recordHistory: false, commit: false, burst: words.length % 3 === 0 });
        }
      }
    };

    recognition.onerror = (event) => {
      if (event.error === 'no-speech' || event.error === 'aborted') {
        return; // Keep listening silently on brief pauses
      }
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        showToast('Microphone permission blocked. Allow mic access in your browser bar (or use localhost).', 4800);
        stopLiveVoice();
        return;
      }
      showToast(`Voice error: ${event.error}`);
    };

    recognition.onend = () => {
      if (liveActive && !restarting) {
        restarting = true;
        setTimeout(() => {
          restarting = false;
          if (!liveActive) return;
          try {
            recognition.start();
          } catch {
            // retry softly on next tick if busy
          }
        }, 180);
      }
    };
  }

  micBtn.addEventListener('click', toggleLiveVoice);
  liveVoiceBtn.addEventListener('click', toggleLiveVoice);
  stopLiveBtn.addEventListener('click', stopLiveVoice);

  // Launch immediately with the user's exact example!
  input.value = 'You ran 10 kms';
  runPhrase('You ran 10 kms');
  renderNeuronProfile(mind.sampleNeuron('nacc', 2001000000));
})();
