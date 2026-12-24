// Faithful JavaScript port of digital-human-brain-affect/brain_engine.py
// Runs the full 30-family affective lexicon, polysemy flips, modifier/negation windows,
// cognitive distortions, masking hypotheses, state transitions, cultural display rules,
// Big Five (OCEAN) personality traits, attachment style, 8 core needs, and 3D VAD calculus—
// AND projects all 30 families directly onto the 14 anatomical 3D brain regions.
window.DigitalBrainAffectEngine = (() => {
  const LEXICON = window.AffectLexicon;
  const { BRAIN_REGIONS, REGION_ORDER } = window.BrainData;

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // Distinct visual colors for each of the 30 emotion families
  const FAMILY_COLORS = {
    joy_fulfillment: '#fbbf24',
    love_bonding: '#f472b6',
    sadness_grief: '#818cf8',
    fear_anxiety: '#ff3b6b',
    anger_hostility: '#ef4444',
    disgust_rejection: '#a3e635',
    surprise_curiosity: '#22d3ee',
    self_conscious_moral: '#fb7185',
    social_status_power: '#f97316',
    ambivalent_mixed: '#c084fc',
    somatic_drive: '#34d399',
    agency_volition: '#38bdf8',
    existential_aesthetic: '#a78bfa',
    humor_play: '#facc15',
    trust_betrayal_moral: '#fb923c',
    digital_modern: '#60a5fa',
    relational_lifestage: '#f472b6',
    sensory_environmental: '#2dd4bf',
    clinical_dysregulated: '#e11d48',
    group_collective: '#f59e0b',
    altered_states: '#c084fc',
    work_career_economic: '#94a3b8',
    health_aging_mortality: '#fb7185',
    developmental_family: '#f9a8d4',
    justice_civic_historical: '#f97316',
    performance_mastery: '#34d399',
    spiritual_ritual: '#c4b5fd',
    nature_weather_time: '#2dd4bf',
    paradoxical_silence: '#94a3b8',
    slang_informal: '#38bdf8',
  };

  // Anatomical projection from all 30 emotion families -> 14 3D brain regions
  const FAMILY_TO_REGIONS = {
    joy_fulfillment: { nacc: 0.94, pfc: 0.78, amygdala: 0.65, hypothalamus: 0.62, hippocampus: 0.64, insula: 0.54, motor: 0.44 },
    love_bonding: { hypothalamus: 0.94, nacc: 0.9, insula: 0.84, pfc: 0.72, hippocampus: 0.74, acc: 0.68, temporal: 0.56, amygdala: 0.34 },
    sadness_grief: { acc: 0.95, insula: 0.86, amygdala: 0.82, hippocampus: 0.8, pfc: 0.68, hypothalamus: 0.64, brainstem: 0.52, nacc: 0.16 },
    fear_anxiety: { amygdala: 0.98, hypothalamus: 0.9, brainstem: 0.86, insula: 0.84, acc: 0.78, thalamus: 0.76, hippocampus: 0.7, pfc: 0.62 },
    anger_hostility: { amygdala: 0.96, hypothalamus: 0.88, acc: 0.84, insula: 0.78, brainstem: 0.8, motor: 0.7, pfc: 0.64, nacc: 0.46 },
    disgust_rejection: { insula: 0.98, amygdala: 0.74, hypothalamus: 0.66, somatosensory: 0.58, motor: 0.56, acc: 0.54, pfc: 0.46 },
    surprise_curiosity: { thalamus: 0.92, amygdala: 0.84, acc: 0.82, pfc: 0.78, hippocampus: 0.76, brainstem: 0.74, nacc: 0.66, occipital: 0.62 },
    self_conscious_moral: { acc: 0.92, pfc: 0.86, insula: 0.84, amygdala: 0.76, hypothalamus: 0.62, hippocampus: 0.66, temporal: 0.58 },
    social_status_power: { pfc: 0.84, acc: 0.82, amygdala: 0.78, nacc: 0.7, insula: 0.68, temporal: 0.62, hypothalamus: 0.58 },
    ambivalent_mixed: { acc: 0.94, pfc: 0.84, insula: 0.82, amygdala: 0.78, hippocampus: 0.78, nacc: 0.56, thalamus: 0.54 },
    somatic_drive: { insula: 0.94, hypothalamus: 0.88, somatosensory: 0.86, brainstem: 0.8, acc: 0.74, motor: 0.68, cerebellum: 0.62, nacc: 0.52 },
    agency_volition: { pfc: 0.94, nacc: 0.86, acc: 0.84, motor: 0.76, cerebellum: 0.66, thalamus: 0.64, brainstem: 0.62 },
    existential_aesthetic: { pfc: 0.88, hippocampus: 0.86, occipital: 0.8, temporal: 0.78, insula: 0.74, acc: 0.68, nacc: 0.62 },
    humor_play: { nacc: 0.92, pfc: 0.82, temporal: 0.76, motor: 0.64, cerebellum: 0.6, hypothalamus: 0.56, amygdala: 0.5 },
    trust_betrayal_moral: { acc: 0.92, pfc: 0.86, insula: 0.82, amygdala: 0.8, hypothalamus: 0.68, temporal: 0.64, hippocampus: 0.66 },
    digital_modern: { pfc: 0.82, acc: 0.82, nacc: 0.76, occipital: 0.78, amygdala: 0.68, insula: 0.66, hippocampus: 0.56 },
    relational_lifestage: { hypothalamus: 0.86, hippocampus: 0.84, acc: 0.82, insula: 0.8, nacc: 0.74, pfc: 0.72, amygdala: 0.68 },
    sensory_environmental: { thalamus: 0.88, occipital: 0.84, somatosensory: 0.82, insula: 0.8, amygdala: 0.72, temporal: 0.66, hippocampus: 0.6 },
    clinical_dysregulated: { amygdala: 0.94, hypothalamus: 0.86, brainstem: 0.84, acc: 0.84, insula: 0.82, hippocampus: 0.78, pfc: 0.44, nacc: 0.14 },
    group_collective: { amygdala: 0.86, temporal: 0.84, motor: 0.76, nacc: 0.74, hypothalamus: 0.76, acc: 0.72, brainstem: 0.72 },
    altered_states: { thalamus: 0.88, hippocampus: 0.86, occipital: 0.84, insula: 0.8, pfc: 0.66, nacc: 0.78, brainstem: 0.68 },
    work_career_economic: { pfc: 0.88, acc: 0.84, hypothalamus: 0.74, amygdala: 0.72, insula: 0.68, hippocampus: 0.62, brainstem: 0.58 },
    health_aging_mortality: { insula: 0.9, amygdala: 0.84, hypothalamus: 0.82, hippocampus: 0.8, acc: 0.78, somatosensory: 0.76, pfc: 0.7 },
    developmental_family: { hippocampus: 0.88, hypothalamus: 0.84, amygdala: 0.76, acc: 0.74, insula: 0.74, pfc: 0.7, temporal: 0.64 },
    justice_civic_historical: { acc: 0.9, pfc: 0.88, amygdala: 0.8, insula: 0.76, hypothalamus: 0.72, temporal: 0.66, hippocampus: 0.64 },
    performance_mastery: { pfc: 0.92, motor: 0.86, cerebellum: 0.84, nacc: 0.84, acc: 0.8, thalamus: 0.72, insula: 0.66 },
    spiritual_ritual: { pfc: 0.84, hippocampus: 0.82, insula: 0.8, occipital: 0.74, temporal: 0.76, hypothalamus: 0.66, acc: 0.68 },
    nature_weather_time: { occipital: 0.86, insula: 0.78, somatosensory: 0.74, hippocampus: 0.76, pfc: 0.68, brainstem: 0.58, amygdala: 0.22 },
    paradoxical_silence: { acc: 0.8, insula: 0.78, pfc: 0.76, brainstem: 0.62, amygdala: 0.64, temporal: 0.56, thalamus: 0.58 },
    slang_informal: { temporal: 0.82, nacc: 0.7, pfc: 0.68, amygdala: 0.54, acc: 0.56, motor: 0.48 },
  };

  // Map the 6 core lexicon neurochemicals onto our display list (plus Adrenaline & GABA derived live)
  const CHEM_DISPLAY = {
    dopamine: { name: 'Dopamine', color: '#fbbf24', role: 'Motivation, reward & drive' },
    endorphins: { name: 'Endorphins', color: '#34d399', role: 'Pain buffer & runner\'s high' },
    serotonin: { name: 'Serotonin', color: '#38bdf8', role: 'Mood stability & satisfaction' },
    oxytocin: { name: 'Oxytocin', color: '#f472b6', role: 'Bonding, trust & warmth' },
    norepinephrine: { name: 'Norepinephrine', color: '#c084fc', role: 'Sharp focus & emotional arousal' },
    cortisol: { name: 'Cortisol', color: '#ff3b6b', role: 'Stress alertness & metabolic load' },
  };

  const NEED_META = {
    physiological: { label: 'Physiological', color: '#34d399' },
    safety: { label: 'Safety', color: '#ff3b6b' },
    belonging: { label: 'Belonging', color: '#f472b6' },
    esteem: { label: 'Esteem', color: '#fbbf24' },
    autonomy: { label: 'Autonomy', color: '#38bdf8' },
    competence: { label: 'Competence', color: '#22d3ee' },
    fairness: { label: 'Fairness', color: '#fb923c' },
    meaning: { label: 'Meaning', color: '#c084fc' },
  };

  function shortFamilyName(key) {
    if (!key || key === 'neutral_baseline') return 'Neutral Baseline';
    if (key === 'neutral_composed_mask') return 'Composed Mask';
    if (key === 'polite_calm_mask') return 'Polite Calm Mask';
    const fam = LEXICON.families[key];
    if (!fam) return key.replace(/_/g, ' ');
    return fam.label.split(',')[0].replace(/\s*&\s*/g, ' & ');
  }

  class DigitalBrainAffect {
    constructor(personality = {}) {
      this.data = LEXICON;
      this.personality = {
        openness: 0.55,
        conscientiousness: 0.55,
        extraversion: 0.5,
        agreeableness: 0.6,
        neuroticism: 0.4,
        attachment: 'secure',      // secure | anxious | avoidant | disorganized
        culture_display: 'open',   // open | stoic | polite_mask
        ...personality,
      };
      this.baselineVad = this._computeBaselineVad();
      this.resetState();

      // Pre-index phrases longest-first for clean multi-word matching
      this._phraseIndex = [];
      for (const [famKey, fam] of Object.entries(this.data.families)) {
        for (const tok of fam.tokens) {
          this._phraseIndex.push([tok.toLowerCase(), famKey]);
        }
      }
      this._phraseIndex.sort((a, b) => b[0].length - a[0].length);
    }

    resetState() {
      const [bv, ba, bd] = this._computeBaselineVad();
      this.baselineVad = [bv, ba, bd];
      const families = {};
      for (const k of Object.keys(this.data.families)) families[k] = 0.0;
      const neuro = {};
      for (const k of this.data.meta.neurochemicals) neuro[k] = 0.5;
      const needs = {};
      for (const k of this.data.meta.needs) needs[k] = 0.65;

      this.state = {
        valence: bv,
        arousal: ba,
        dominance: bd,
        families,
        neuro,
        needs,
        felt_primary: 'neutral_baseline',
        expressed_emotion: 'calm',
        action_tendency: 'explore',
        detected_distortions: [],
        masking_hypothesis: [],
        transitions_fired: [],
        somatic_cues: ['relaxed baseline'],
        notes: [],
      };
    }

    setPersonality(partial) {
      this.personality = { ...this.personality, ...partial };
      this.baselineVad = this._computeBaselineVad();
    }

    _computeBaselineVad() {
      const p = this.personality;
      const v = clamp(0.15 + 0.3 * (p.extraversion - 0.5) - 0.45 * (p.neuroticism - 0.5), -0.6, 0.6);
      const a = clamp(0.22 + 0.25 * (p.extraversion - 0.5) + 0.25 * (p.neuroticism - 0.5), 0.1, 0.7);
      const d = clamp(0.55 + 0.25 * (p.conscientiousness - 0.5) - 0.3 * (p.neuroticism - 0.5), 0.2, 0.85);
      return [v, a, d];
    }

    decay(dtSeconds) {
      if (!dtSeconds || dtSeconds <= 0) return;
      for (const [famKey, fam] of Object.entries(this.data.families)) {
        const lam = fam.decay_rate;
        this.state.families[famKey] *= Math.exp(-lam * dtSeconds);
        if (this.state.families[famKey] < 0.005) this.state.families[famKey] = 0.0;
      }
      for (const k of Object.keys(this.state.neuro)) {
        this.state.neuro[k] = 0.5 + (this.state.neuro[k] - 0.5) * Math.exp(-0.04 * dtSeconds);
      }
      const [bv, ba, bd] = this.baselineVad;
      const kv = Math.exp(-0.05 * dtSeconds);
      this.state.valence = bv + (this.state.valence - bv) * kv;
      this.state.arousal = ba + (this.state.arousal - ba) * kv;
      this.state.dominance = bd + (this.state.dominance - bd) * kv;
    }

    _windowMultiplier(lower, matchStart) {
      const diminishers = this.data.modifiers.diminishers;
      const intensifiers = this.data.modifiers.intensifiers;
      const absolutes = this.data.modifiers.absolutes;
      const negations = new Set(this.data.modifiers.negations);

      const prefix = lower.slice(0, matchStart).trim().split(/\s+/).slice(-3);
      let mult = 1.0;
      let sign = 1.0;
      for (const tok of prefix) {
        const clean = tok.replace(/^[.,!?;:"'()]+|[.,!?;:"'()]+$/g, '');
        if (diminishers[clean] !== undefined) mult *= diminishers[clean];
        else if (intensifiers[clean] !== undefined) mult *= intensifiers[clean];
        else if (absolutes[clean] !== undefined) mult *= absolutes[clean];
        if (negations.has(clean)) sign *= -0.75;
      }
      return [mult, sign];
    }

    perceive(text, { dtSeconds = 0.0, senderTrust = 0.5, toneHint = null, preview = false } = {}) {
      // Save snapshot if doing non-destructive live preview (interim speech / keystrokes)
      const saved = preview
        ? JSON.parse(JSON.stringify(this.state))
        : null;

      if (!preview) this.decay(dtSeconds);

      const notes = [];
      const raw = (text || '').trim();
      const lower = raw.toLowerCase();
      const words = lower.match(/[a-z0-9']+/g) || [];

      // Punctuation / orthography arousal boosters
      const alphaChars = (raw.match(/[a-zA-Z]/g) || []);
      let capsRatio = 0;
      if (alphaChars.length >= 4) {
        capsRatio = (raw.match(/[A-Z]/g) || []).length / alphaChars.length;
      }
      const exclamBoost = Math.min(0.35, (raw.match(/!/g) || []).length * 0.12);
      let arousalBoost = exclamBoost + (capsRatio > 0.65 ? 0.28 : 0.0);
      if (raw.includes('...')) {
        arousalBoost -= 0.08;
        notes.push('ellipsis_detected: hesitation/melancholy/ominous pause');
      }
      if (raw.endsWith('.') && words.length <= 2 && raw.length > 0) {
        notes.push('short_period_detected: potential finality or coldness');
      }

      // Pronoun / stylometry cues
      const iSet = new Set(['i', 'me', 'my', 'mine', 'myself']);
      const youSet = new Set(['you', 'your', 'yours']);
      const iRatio = words.filter((w) => iSet.has(w)).length / Math.max(1, words.length);
      const youRatio = words.filter((w) => youSet.has(w)).length / Math.max(1, words.length);
      if (iRatio > 0.2) notes.push('high_self_reference: introspection or vulnerability');
      if (youRatio > 0.2) notes.push('high_other_reference: confrontation or direct empathy');

      const hits = {};
      const vadImpulses = [];
      const matchedSpans = [];
      const matchedTokens = [];

      // 1. Polysemy / context-flip overrides
      for (const [phrase, spec] of Object.entries(this.data.polysemy_flips)) {
        let span = null;
        if (phrase.endsWith('.') && lower === phrase) {
          span = [0, lower.length];
        } else if (!phrase.endsWith('.')) {
          const re = new RegExp(`\\b${escapeRegex(phrase)}\\b`, 'i');
          const m = re.exec(lower);
          if (m) span = [m.index, m.index + m[0].length];
        }
        if (span) {
          matchedSpans.push(span);
          const famKey = spec.override_family;
          const w = 0.72;
          hits[famKey] = (hits[famKey] || 0) + w;
          vadImpulses.push([spec.vad[0], spec.vad[1], spec.vad[2], w]);
          matchedTokens.push(phrase);
          notes.push(`polysemy_flip("${phrase}"): ${spec.note}`);
        }
      }

      // 2. Physical endurance boost ("you ran 10 kms", marathon, sprint, workout, etc.)
      let physicalRunBoost = false;
      const runRe = /\b(ran|run|running|jog|jogged|jogging|sprint|marathon|5k|10k|10\s*kms?|10\s*km|5\s*kms?|5\s*km|kms?|kilometers?|miles?|workout|gym|exercise|cardio|sweat|hike|climb|swim)\b/i;
      if (runRe.test(lower)) {
        physicalRunBoost = true;
        hits.somatic_drive = (hits.somatic_drive || 0) + 0.56;
        hits.agency_volition = (hits.agency_volition || 0) + 0.54;
        hits.performance_mastery = (hits.performance_mastery || 0) + 0.48;
        hits.altered_states = (hits.altered_states || 0) + 0.34; // runner's high!
        hits.joy_fulfillment = (hits.joy_fulfillment || 0) + 0.38;
        vadImpulses.push([0.52, 0.78, 0.76, 0.7]);
        notes.push('physical_exertion: motor drive + somatic fatigue + runner\'s high reward');
      }

      // 3. Multi-word & single-word token matching (longest phrase first, no overlap double-count)
      let sarcasmNoted = false;
      for (const [phrase, famKey] of this._phraseIndex) {
        if (!lower.includes(phrase)) continue; // fast skip
        const re = new RegExp(`\\b${escapeRegex(phrase)}\\b`, 'g');
        let m;
        while ((m = re.exec(lower)) !== null) {
          const span = [m.index, m.index + m[0].length];
          if (matchedSpans.some((s) => !(span[1] <= s[0] || span[0] >= s[1]))) continue;
          matchedSpans.push(span);
          matchedTokens.push(phrase);

          const [mult, origSign] = this._windowMultiplier(lower, span[0]);
          let sign = origSign;
          if (toneHint === 'sarcastic') {
            sign *= -0.85;
            if (!sarcasmNoted) {
              notes.push('tone_hint_sarcastic: polarity inverted');
              sarcasmNoted = true;
            }
          }
          const [bv, ba, bd] = this.data.families[famKey].vad;
          const strength = clamp(0.42 * mult, 0.1, 1.0);
          if (sign < 0) {
            notes.push(`negation_applied: ${phrase}`);
            vadImpulses.push([bv * sign, ba * 0.7, bd, strength * 0.7]);
            if (famKey === 'joy_fulfillment') hits.sadness_grief = (hits.sadness_grief || 0) + strength * 0.55;
            else if (famKey === 'love_bonding') hits.sadness_grief = (hits.sadness_grief || 0) + strength * 0.45;
            else if (famKey === 'fear_anxiety') hits.joy_fulfillment = (hits.joy_fulfillment || 0) + strength * 0.35;
          } else {
            hits[famKey] = (hits[famKey] || 0) + strength;
            vadImpulses.push([bv, ba, bd, strength]);
          }
        }
      }

      // 4. Cognitive distortion detection
      const distortions = [];
      for (const [distName, markers] of Object.entries(this.data.cognitive_distortions)) {
        if (markers.some((mk) => new RegExp(`\\b${escapeRegex(mk)}\\b`, 'i').test(lower))) {
          distortions.push(distName);
        }
      }

      // 5. OCEAN personality sensitivity & attachment amplification + sender trust
      const p = this.personality;
      for (const [famKey, rawDelta] of Object.entries(hits)) {
        const famSpec = this.data.families[famKey];
        if (!famSpec) continue;
        const famV = famSpec.vad[0];
        let sens = 1.0;
        if (famV < -0.2) sens *= 0.8 + 0.7 * p.neuroticism;
        else if (famV > 0.2) sens *= 0.85 + 0.4 * p.extraversion;
        if ((famKey === 'sadness_grief' || famKey === 'fear_anxiety') && p.attachment === 'anxious') sens *= 1.25;
        if ((famKey === 'anger_hostility' || famKey === 'paradoxical_silence') && p.attachment === 'avoidant') sens *= 1.15;
        if (famV < 0) sens *= 1.2 - 0.35 * senderTrust;

        const delta = clamp(rawDelta * sens, 0.0, 0.95);
        this.state.families[famKey] = clamp(this.state.families[famKey] + delta, 0.0, 1.0);

        for (const [chem, chemD] of Object.entries(famSpec.neuro)) {
          if (this.state.neuro[chem] !== undefined) {
            this.state.neuro[chem] = clamp(this.state.neuro[chem] + chemD * delta * 0.35, 0.0, 1.0);
          }
        }
        for (const [need, needD] of Object.entries(famSpec.need_deltas)) {
          if (this.state.needs[need] !== undefined) {
            this.state.needs[need] = clamp(this.state.needs[need] + needD * delta * 0.4, 0.0, 1.0);
          }
        }
      }

      // 6. Blend VAD impulses into continuous state
      if (vadImpulses.length > 0) {
        const totalW = vadImpulses.reduce((s, it) => s + it[3], 0);
        const avgV = vadImpulses.reduce((s, it) => s + it[0] * it[3], 0) / totalW;
        const avgA = vadImpulses.reduce((s, it) => s + it[1] * it[3], 0) / totalW;
        const avgD = vadImpulses.reduce((s, it) => s + it[2] * it[3], 0) / totalW;
        const blend = clamp(0.45 + 0.25 * totalW, 0.35, 0.78);
        this.state.valence = clamp(this.state.valence * (1 - blend) + avgV * blend, -1.0, 1.0);
        this.state.arousal = clamp(this.state.arousal * (1 - blend) + (avgA + arousalBoost) * blend, 0.0, 1.0);
        this.state.dominance = clamp(this.state.dominance * (1 - blend) + avgD * blend, 0.0, 1.0);
      } else if (arousalBoost > 0) {
        this.state.arousal = clamp(this.state.arousal + arousalBoost * 0.5, 0.0, 1.0);
      }

      // 7. Dynamic emotion transition rules
      const transitionsFired = [];
      for (const rule of this.data.transition_rules) {
        const src = rule.from;
        if ((this.state.families[src] || 0) < rule.threshold) continue;
        let ok = true;
        if (rule.if_dominance_gt !== undefined && !(this.state.dominance > rule.if_dominance_gt)) ok = false;
        if (rule.if_dominance_lt !== undefined && !(this.state.dominance < rule.if_dominance_lt)) ok = false;
        if (rule.if_arousal_gt !== undefined && !(this.state.arousal > rule.if_arousal_gt)) ok = false;
        if (rule.if_valence_gt !== undefined && !(this.state.valence > rule.if_valence_gt)) ok = false;
        if (ok) {
          this.state.families[rule.to] = clamp((this.state.families[rule.to] || 0) + rule.weight * 0.5, 0.0, 1.0);
          transitionsFired.push(`${src} → ${rule.to}: ${rule.reason}`);
        }
      }

      // 8. Resolve dominant felt emotion, display-rule expressed emotion, masking & somatic cues
      const sortedFams = Object.entries(this.state.families).sort((a, b) => b[1] - a[1]);
      const [topFam, topVal] = sortedFams[0];
      let felt, tendency, somatic;
      if (topVal < 0.08) {
        felt = 'neutral_baseline';
        tendency = 'explore';
        somatic = ['relaxed baseline'];
      } else {
        felt = topFam;
        tendency = this.data.families[topFam].action_tendency;
        somatic = [...this.data.families[topFam].somatic];
      }

      const dr = this.data.display_rules[p.culture_display] || this.data.display_rules.open;
      let expressed = felt;
      if (felt !== 'neutral_baseline') {
        const famV = this.data.families[felt].vad[0];
        if (dr.poker_face && topVal < 0.78) expressed = 'neutral_composed_mask';
        else if (famV < -0.2 && topVal >= dr.mask_negative_threshold) expressed = 'polite_calm_mask';
      }

      const maskHyp = this.data.masking_rules[felt] || [];

      this.state.felt_primary = felt;
      this.state.expressed_emotion = expressed;
      this.state.action_tendency = tendency;
      this.state.detected_distortions = distortions;
      this.state.masking_hypothesis = maskHyp;
      this.state.transitions_fired = transitionsFired;
      this.state.somatic_cues = somatic;
      this.state.notes = notes;

      // Convert state into full NeuroGlow analysis object!
      const result = this._buildAnalysis(raw, sortedFams, physicalRunBoost, matchedTokens);

      // Restore state if this was just a live preview
      if (saved) this.state = saved;

      return result;
    }

    _buildAnalysis(text, sortedFams, physicalRunBoost, matchedTokens) {
      const s = this.state;

      // Map top 30 families -> 14 anatomical 3D brain regions
      const activations = {};
      const reasons = {};
      for (const id of REGION_ORDER) {
        activations[id] = id === 'thalamus' || id === 'temporal' ? 0.24 : 0.08;
        reasons[id] = BRAIN_REGIONS[id].baselineRole;
      }
      activations.temporal = 0.42;
      reasons.temporal = 'Decodes the words, slang, tone, and subtle subtext of what you just said.';
      activations.thalamus = 0.44;
      reasons.thalamus = 'Relays your statement rapidly into limbic and cortical appraisal circuits.';

      const activeFams = sortedFams.filter(([, v]) => v >= 0.08).slice(0, 6);
      activeFams.forEach(([famKey, val], idx) => {
        const regMap = FAMILY_TO_REGIONS[famKey] || {};
        const famLabel = shortFamilyName(famKey);
        const famSpec = this.data.families[famKey];
        for (const [rid, baseWeight] of Object.entries(regMap)) {
          const target = clamp(baseWeight * (0.42 + val * 0.65) * (idx === 0 ? 1.0 : 0.9), 0.05, 1.0);
          if (target > activations[rid]) {
            activations[rid] = target;
            reasons[rid] = `Driven by ${famLabel} (${Math.round(val * 100)}%) — action tendency: ${famSpec.action_tendency}.`;
          }
        }
      });

      if (physicalRunBoost) {
        activations.motor = Math.max(activations.motor, 0.95);
        reasons.motor = 'Fires rhythmic motor commands to keep every running stride moving forward.';
        activations.cerebellum = Math.max(activations.cerebellum, 0.91);
        reasons.cerebellum = 'Coordinates balance, foot-strike timing, posture, and pacing.';
        activations.insula = Math.max(activations.insula, 0.88);
        reasons.insula = 'Monitors heartbeat, heavy lungs, internal heat, and physical fatigue.';
        activations.somatosensory = Math.max(activations.somatosensory, 0.82);
        reasons.somatosensory = 'Maps burning leg muscles, wind on skin, and ground impact sensations.';
        activations.brainstem = Math.max(activations.brainstem, 0.84);
        reasons.brainstem = 'Drives rapid breathing rhythm and elevated aerobic arousal.';
        activations.nacc = Math.max(activations.nacc, 0.86);
        reasons.nacc = 'Triggers endorphin & dopamine "runner\'s high" reward signals.';
      }

      const emotions = activeFams.length > 0
        ? activeFams.slice(0, 5).map(([k, v]) => ({
            key: k,
            label: shortFamilyName(k),
            color: FAMILY_COLORS[k] || '#c084fc',
            value: Math.round(v * 100),
          }))
        : [{ key: 'surprise_curiosity', label: 'Neutral Baseline', color: '#60a5fa', value: 24 }];

      const dominantEmotion = emotions[0];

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

      const pathwaySteps = [1, 2, 3, 4]
        .map((layer) => {
          const candidates = topRegions.filter((r) => r.layer === layer && r.value >= 0.34);
          if (candidates.length === 0) return null;
          const lead = candidates[0];
          const stageNames = {
            1: 'Intake & Relay',
            2: 'Somatic & Limbic Reaction',
            3: 'Action, Effort & Reward',
            4: 'Appraisal & Display Rule',
          };
          return {
            layer,
            stage: stageNames[layer],
            regionId: lead.id,
            regionName: lead.name,
            color: lead.color,
            why: lead.why,
            percent: lead.percent,
          };
        })
        .filter(Boolean);

      const chemicals = this.data.meta.neurochemicals
        .map((k) => ({
          name: CHEM_DISPLAY[k].name,
          percent: Math.round(clamp(s.neuro[k], 0.04, 1) * 100),
          color: CHEM_DISPLAY[k].color,
          role: CHEM_DISPLAY[k].role,
        }))
        .sort((a, b) => b.percent - a.percent);

      const feltLabel = shortFamilyName(s.felt_primary);
      const exprLabel = shortFamilyName(s.expressed_emotion);
      const maskNote = s.expressed_emotion !== s.felt_primary
        ? ` Feeling ${feltLabel} internally while expressing ${exprLabel}.`
        : '';

      const summary = activeFams.length > 0
        ? `30-family engine: ${feltLabel} (${s.action_tendency}) · V ${s.valence >= 0 ? '+' : ''}${s.valence.toFixed(2)} A ${s.arousal.toFixed(2)} D ${s.dominance.toFixed(2)}.${maskNote}`
        : 'Baseline calm state — try slang ("locked in, no cap"), cross-cultural words ("saudade"), or polysemy ("Fine.").';

      return {
        text,
        timestamp: Date.now(),
        dominantEmotion,
        emotions,
        activations,
        reasons,
        topRegions,
        pathwaySteps,
        chemicals,
        summary,
        matchedLabels: activeFams.slice(0, 3).map(([k]) => shortFamilyName(k)),
        matchedTokens: Array.from(new Set(matchedTokens)).slice(0, 8),
        affectSnapshot: this.snapshot(),
      };
    }

    snapshot() {
      const s = this.state;
      const topFamilies = Object.entries(s.families)
        .filter(([, v]) => v > 0.01)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([k, v]) => ({ key: k, label: shortFamilyName(k), value: Number(v.toFixed(3)), color: FAMILY_COLORS[k] || '#c084fc' }));

      return {
        vad: {
          valence: Number(s.valence.toFixed(3)),
          arousal: Number(s.arousal.toFixed(3)),
          dominance: Number(s.dominance.toFixed(3)),
        },
        felt_primary: s.felt_primary,
        felt_label: shortFamilyName(s.felt_primary),
        expressed_emotion: s.expressed_emotion,
        expressed_label: shortFamilyName(s.expressed_emotion),
        action_tendency: s.action_tendency,
        top_families: topFamilies,
        neurochemicals: { ...s.neuro },
        needs: { ...s.needs },
        somatic_cues: [...s.somatic_cues],
        masking_hypothesis: s.masking_hypothesis.map((k) => ({ key: k, label: shortFamilyName(k) })),
        cognitive_distortions: [...s.detected_distortions],
        transitions_fired: [...s.transitions_fired],
        notes: [...s.notes],
      };
    }

    getNeedsList() {
      return this.data.meta.needs.map((k) => ({
        key: k,
        label: NEED_META[k].label,
        color: NEED_META[k].color,
        percent: Math.round(clamp(this.state.needs[k], 0, 1) * 100),
      }));
    }
  }

  return { DigitalBrainAffect, FAMILY_COLORS, NEED_META, shortFamilyName };
})();
