// Human-like emotional appraisal, homeostatic neurochemistry, episodic memory,
// and autonomous Default Mode Network (DMN) pondering engine.
window.BrainMind = (() => {
  const { BRAIN_REGIONS, REGION_ORDER, EMOTION_META, CHEMICAL_META } = window.BrainData;

  // Authentic affective coordinates: Valence (-1 unpleasant .. +1 pleasant), Arousal (-1 calm .. +1 high energy)
  const EMOTION_VA = {
    joy: { v: 0.88, a: 0.62 },
    pride: { v: 0.82, a: 0.45 },
    determination: { v: 0.48, a: 0.72 },
    love: { v: 0.92, a: 0.34 },
    fear: { v: -0.82, a: 0.9 },
    anxiety: { v: -0.68, a: 0.82 },
    sadness: { v: -0.8, a: -0.42 },
    anger: { v: -0.76, a: 0.86 },
    disgust: { v: -0.78, a: 0.38 },
    nostalgia: { v: 0.24, a: -0.26 },
    calm: { v: 0.6, a: -0.68 },
    surprise: { v: 0.14, a: 0.86 },
    empathy: { v: 0.42, a: 0.08 },
    desire: { v: 0.56, a: 0.62 },
    exhaustion: { v: -0.36, a: -0.56 },
    curiosity: { v: 0.44, a: 0.34 },
  };

  // Biological-inspired rise & decay speeds (units/sec)
  const CHEM_DYNAMICS = {
    Adrenaline: { rise: 2.2, decay: 0.065, base: 0.12 },     // Fast spike, quicker fade
    Norepinephrine: { rise: 1.6, decay: 0.045, base: 0.18 },
    Cortisol: { rise: 0.45, decay: 0.018, base: 0.14 },      // Slow rise, lingers long!
    Dopamine: { rise: 1.5, decay: 0.042, base: 0.22 },
    Endorphins: { rise: 0.9, decay: 0.028, base: 0.18 },
    Serotonin: { rise: 0.5, decay: 0.016, base: 0.28 },
    Oxytocin: { rise: 0.62, decay: 0.022, base: 0.16 },
    GABA: { rise: 0.85, decay: 0.032, base: 0.24 },
  };

  const PHASE_META = {
    idle: {
      label: 'Resting Baseline',
      detail: 'Quiet background rhythm keeping the mind ready.',
      color: '#64748b',
    },
    fast: {
      label: '1 · Fast Gut Spark',
      detail: 'Thalamus & Amygdala react in milliseconds—before conscious words catch up.',
      color: '#ff3b6b',
    },
    limbic: {
      label: '2 · Body & Memory Wave',
      detail: 'Insula, Hypothalamus & Hippocampus turn raw reaction into felt sensation and memory.',
      color: '#a78bfa',
    },
    appraisal: {
      label: '3 · Cortical Appraisal',
      detail: 'Prefrontal Cortex & ACC weigh context, mixed feelings, and how to respond.',
      color: '#38bdf8',
    },
    pondering: {
      label: '4 · Pondering (DMN)',
      detail: 'Default Mode Network drifts inward—reflecting, linking memories, and settling emotion.',
      color: '#c084fc',
    },
  };

  const REFLECTION_TEMPLATES = {
    joy: [
      'Notice how light the chest feels—the mind wants to savor this win before rushing to the next goal.',
      'This dopamine surge is also encoding context. What part of this moment do I want to remember clearest?',
      'Happiness fades fastest when ignored; pausing for a breath lets serotonin lock in quiet satisfaction.',
    ],
    pride: [
      'Effort just converted into identity. That quiet warmth behind the forehead is self-trust growing.',
      'The brain keeps replaying the hard stretch right before the breakthrough—it likes proving it can endure.',
      'Part of me celebrates; another part is already wondering what else I might be capable of.',
    ],
    determination: [
      'Discomfort and forward drive are firing side by side. The ACC is trading short-term comfort for meaning.',
      'Notice how the body complains loudly, yet focus narrows cleanly around the next small step.',
      'Adrenaline supplies fuel; steady pacing from the prefrontal cortex turns fuel into endurance.',
    ],
    fear: [
      'The amygdala rang the alarm fast—now the prefrontal cortex is asking: is this danger real right now, or a story about later?',
      'Notice the urge to brace or freeze. A slower exhale gently signals the brainstem to turn down the siren.',
      'Uncertainty feels heavier than clear facts. Naming one concrete next step quiets the threat loop.',
    ],
    anxiety: [
      'Cortisol lingers even when nothing new happens—my mind is rehearsing futures trying to protect me.',
      'Multiple "what-if" threads are looping between the ACC and amygdala. Only one needs attention right now.',
      'Checking the body signal: tight jaw, shallow breath. Softening those feeds calmer data back to the insula.',
    ],
    sadness: [
      'This heavy stillness is the brain honoring something that truly mattered. It hurts because the bond was real.',
      'Reward signals dimmed to save energy for inward repair. Quiet company or gentle rest helps more than forcing cheer.',
      'Memories are echoing brightly against the present. Grief moves in waves—letting a wave pass eases its grip.',
    ],
    anger: [
      'That hot surge feels like a boundary being defended. Adrenaline demands speed; wisdom buys five quiet seconds.',
      'Beneath sharp anger there is often hurt, surprise, or unmet fairness—the ACC feels both at once.',
      'The motor cortex is primed for action. Channeling this energy clearly beats reacting on impulse.',
    ],
    love: [
      'The amygdala dropped its guard. Feeling safe enough to stay open is one of the rarest human brain states.',
      'Oxytocin weaves small details—voices, warmth, trust—into a lasting sense of home.',
      'Notice how calm and excitement coexist here without cancelling each other out.',
    ],
    nostalgia: [
      'The hippocampus is stitching time together—part warmth for what was, part gentle ache that it moved on.',
      'Nostalgia reminds the mind of continuity: the person who lived those moments is still inside who I am today.',
      'Old sensory echoes—places, voices, melodies—linger softly in the temporal and visual loops.',
    ],
    calm: [
      'GABA is gently applying the brakes. With threat signals quiet, attention widens to simple sensory detail.',
      'Nothing needs solving this instant. Restoring baseline now builds resilience for tomorrow.',
      'A steady breath rhythm invites the entire cortex to synchronize in softer alpha waves.',
    ],
    disgust: [
      'The insula reacted decisively to protect the body. Once safety is clear, the visceral echo settles slowly.',
      'Strong aversion leaves sharp memory traces so the brain recognizes and avoids it effortlessly next time.',
    ],
    desire: [
      'Anticipation is burning even brighter than the reward itself—dopamine loves the moment right before.',
      'The hypothalamus shouts urgency while the prefrontal cortex checks whether this fits what I truly want later.',
    ],
    empathy: [
      'My brain is gently simulating someone else\'s inner state inside my own insula and ACC.',
      'Care creates a bridge between wanting to fix pain and simply being warm enough to sit beside it.',
    ],
    surprise: [
      'Prediction shattered—norepinephrine flooded the cortex to update the mental map quickly.',
      'Now the shock is settling into curiosity: what new pattern just opened up?',
    ],
    exhaustion: [
      'The body is asking cleanly for recovery. Pushing past depleted fuel blurs judgment before it builds strength.',
      'Notice how soreness and irritability amplify each other when sleep and energy dip low.',
    ],
    curiosity: [
      'Open loops spark subtle dopamine pulses—the mind loves weaving disconnected hints into a coherent picture.',
      'Wandering attention in the Default Mode Network often connects dots that rigid focus misses.',
    ],
  };

  const PHILOSOPHICAL_QUESTIONS = [
    'Why does the same moment feel completely different depending on what you expected?',
    'When a feeling passes, where does it go—into memory, or into how you notice the next thing?',
    'Which part of what you just said is the raw fact, and which part is the story your mind added around it?',
    'If you could keep only the lesson from this feeling and set down the weight, what would stay?',
    'What makes a quiet moment feel peaceful one day and restless the next?',
    'When two feelings pull in opposite directions, do you have to choose one—or can both be true?',
    'How much of what we call "now" is actually colored by memories from before?',
    'What question are you hoping someone would ask you about this?',
  ];

  const EMOTION_QUESTIONS = {
    joy: [
      'What made this moment land so deeply—the result itself, or who you became reaching it?',
      'If you slowed this feeling down by half, what tiny detail would you want to savor longest?',
      'Does joy make you want to stay right here, or immediately chase the next mountain?',
    ],
    pride: [
      'What doubt did you have to walk past to get here?',
      'Did you celebrate this moment for yourself, or partly to prove something to someone else?',
      'What quiet habit made this breakthrough possible long before anyone noticed?',
    ],
    determination: [
      'What keeps you moving forward when the body asks to slow down?',
      'Are you pushing toward something meaningful, or trying to outrun something uncomfortable?',
      'When effort hurts and feels good at the same time, which voice do you trust?',
    ],
    fear: [
      'Is this warning protecting you from something happening right now, or something imagined?',
      'If the fear stepped back for ten seconds, what would still be true?',
      'What is the smallest steady step that would make this feel more manageable?',
    ],
    anxiety: [
      'Which single worry underneath all the noise actually deserves your attention first?',
      'Has your mind solved this by looping on it, or is it just trying hard to feel prepared?',
      'What would it look like to leave this unresolved for tonight and rest anyway?',
    ],
    sadness: [
      'What does this sadness say mattered deeply to you?',
      'Do you want a solution right now, or simply space to let the weight be felt?',
      'What small kindness would feel genuine—not forced—at this moment?',
    ],
    anger: [
      'Which boundary feels crossed beneath the heat of this anger?',
      'If the sharp edge softened by half, what quieter feeling would sit underneath it?',
      'What action would protect your peace rather than keep the fire going?',
    ],
    love: [
      'What small unremarkable detail makes you feel safest here?',
      'How does feeling understood change the way you experience your own thoughts?',
      'What part of yourself comes alive most easily around this?',
    ],
    nostalgia: [
      'Do you miss that exact place and time—or who you were when you didn\'t know what came next?',
      'If you could send one calm sentence back to your past self, what would it be?',
      'What piece of that old warmth can still live inside your life today?',
    ],
    calm: [
      'What disappears first when your mind finally stops bracing?',
      'How often do you let yourself feel okay without having to earn it first?',
      'What helped bring you back to this quieter rhythm?',
    ],
    disgust: [
      'What value or boundary made your reaction so instant and unmistakable?',
      'Once distance is safe, does the feeling fade—or keep echoing?',
    ],
    desire: [
      'Do you want the thing itself, or the feeling you imagine it will bring?',
      'How does anticipation feel different from actually having it?',
    ],
    empathy: [
      'What helps you stay caring without carrying the entire weight as your own?',
      'What do you wish someone understood about how deeply you notice others?',
    ],
    surprise: [
      'Which hidden assumption did this unexpected turn just reveal?',
      'Now that the shock is settling, does this feel like a threat or a doorway?',
    ],
    exhaustion: [
      'What drained your energy most—the physical effort, or holding everything together in your head?',
      'If you stopped trying to be productive for one hour, what would your body ask for first?',
    ],
    curiosity: [
      'What part of this feels most mysterious to you right now?',
      'If the opposite of your first instinct turned out to be true, what would change?',
    ],
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function mapFamilyToBaseKey(key) {
    if (!key) return 'curiosity';
    if (REFLECTION_TEMPLATES[key]) return key;
    const map = {
      joy_fulfillment: 'joy',
      love_bonding: 'love',
      sadness_grief: 'sadness',
      fear_anxiety: 'fear',
      anger_hostility: 'anger',
      disgust_rejection: 'disgust',
      surprise_curiosity: 'curiosity',
      self_conscious_moral: 'sadness',
      social_status_power: 'anger',
      ambivalent_mixed: 'nostalgia',
      somatic_drive: 'exhaustion',
      agency_volition: 'determination',
      existential_aesthetic: 'nostalgia',
      humor_play: 'joy',
      trust_betrayal_moral: 'anger',
      digital_modern: 'anxiety',
      relational_lifestage: 'love',
      sensory_environmental: 'curiosity',
      clinical_dysregulated: 'anxiety',
      group_collective: 'determination',
      altered_states: 'curiosity',
      work_career_economic: 'anxiety',
      health_aging_mortality: 'sadness',
      developmental_family: 'love',
      justice_civic_historical: 'anger',
      performance_mastery: 'pride',
      spiritual_ritual: 'calm',
      nature_weather_time: 'calm',
      paradoxical_silence: 'calm',
      slang_informal: 'curiosity',
    };
    return map[key] || 'curiosity';
  }

  function computeVA(emotions) {
    if (!emotions || emotions.length === 0) return { v: 0, a: 0 };
    let sv = 0;
    let sa = 0;
    let tw = 0;
    for (const e of emotions) {
      const coord = EMOTION_VA[mapFamilyToBaseKey(e.key)];
      if (!coord) continue;
      const w = Math.max(0.05, e.value / 100);
      sv += coord.v * w;
      sa += coord.a * w;
      tw += w;
    }
    if (tw === 0) return { v: 0, a: 0 };
    return { v: clamp(sv / tw, -1, 1), a: clamp(sa / tw, -1, 1) };
  }

  function computeConflict(emotions) {
    if (!emotions || emotions.length < 2) return { score: 0, pair: null };
    let maxTension = 0;
    let bestPair = null;
    for (let i = 0; i < emotions.length; i++) {
      for (let j = i + 1; j < emotions.length; j++) {
        const a = EMOTION_VA[mapFamilyToBaseKey(emotions[i].key)];
        const b = EMOTION_VA[mapFamilyToBaseKey(emotions[j].key)];
        if (!a || !b) continue;
        // Tension peaks when two strong emotions sit on opposite sides of valence or arousal
        const dist = Math.hypot(a.v - b.v, (a.a - b.a) * 0.75);
        const strength = (Math.min(emotions[i].value, emotions[j].value) / 100);
        const tension = dist * strength;
        if (tension > maxTension) {
          maxTension = tension;
          bestPair = [emotions[i], emotions[j]];
        }
      }
    }
    const score = clamp(Math.round(maxTension * 78), 0, 100);
    return { score, pair: score >= 22 ? bestPair : null };
  }

  function tokenizeMeaning(text) {
    const stop = new Set([
      'the','and','for','that','this','with','you','your','have','was','were','are','not','but','from','just','very',
      'like','really','about','into','some','what','when','will','can','got','feel','feeling','felt','been','had','she',
      'his','her','they','them','our','all','out','now','too','much','more','also','still','even','am','is','to','of','in','my','me','it','on','at','so',
    ]);
    return Array.from(
      new Set(
        (text || '')
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, ' ')
          .split(/\s+/)
          .filter((w) => w.length >= 3 && !stop.has(w))
      )
    );
  }

  class BrainMind {
    constructor() {
      this.phase = 'idle';
      this.phaseAge = 0;
      this.totalAgeSinceStimulus = 99;
      this.ponderTimer = 0;
      this.thoughtCount = 0;
      this.thoughtLog = [];      // Inner monologue stream
      this.memories = [];        // Episodic working memory traces
      this.recalledMemory = null;
      this.vaTrail = [{ v: 0.12, a: -0.08 }];
      this.currentVA = { v: 0.12, a: -0.08 };
      this.targetVA = { v: 0.12, a: -0.08 };
      this.conflict = { score: 0, pair: null };
      this.neuralHz = 12; // Alpha/beta/gamma simulated band indicator
      this.phi = 0.42;    // Simulated Integrated Information / Consciousness index (0..1)
      this.targetPhi = 0.42;
      this.activeNeuronProfile = null;
      this.currentQuestion = null;
      this.questionCursor = {};
      this.philCursor = 0;
      this.lastReplyingTo = null;

      // Persistent homeostatic region state (0..1)
      this.targetRegions = {};
      this.liveRegions = {};
      this.restingRegions = {};
      for (const id of REGION_ORDER) {
        const rest = id === 'thalamus' ? 0.24 : id === 'pfc' || id === 'hippocampus' ? 0.18 : 0.1;
        this.restingRegions[id] = rest;
        this.targetRegions[id] = rest;
        this.liveRegions[id] = rest;
      }

      // Persistent homeostatic neurotransmitter levels (0..1)
      this.chemLevels = {};
      this.chemTargets = {};
      for (const [name, dyn] of Object.entries(CHEM_DYNAMICS)) {
        this.chemLevels[name] = dyn.base;
        this.chemTargets[name] = dyn.base;
      }

      this.currentAnalysis = null;
      this.activeEmotions = [];
      this.dmnPhase = 0;
      this.lastEmittedPhase = null;
      this.reflectionCursor = {};
      this.customReflectionSeed = 0;
    }

    // Ingest a new thought / sentence (commit=true saves to episodic memory & starts full cascade)
    processStimulus(analysis, { commit = true, blend = false } = {}) {
      if (!analysis) return;

      const prevVA = { ...this.currentVA };
      const snap = analysis.affectSnapshot;
      const newVA = snap
        ? { v: clamp(snap.vad.valence, -1, 1), a: clamp(snap.vad.arousal * 2 - 1, -1, 1) }
        : computeVA(analysis.emotions);
      this.targetVA = blend
        ? { v: clamp(prevVA.v * 0.4 + newVA.v * 0.65, -1, 1), a: clamp(prevVA.a * 0.4 + newVA.a * 0.65, -1, 1) }
        : newVA;

      this.conflict = computeConflict(analysis.emotions);
      this.currentAnalysis = analysis;
      this.activeEmotions = analysis.emotions;

      // Target region activations from stimulus
      for (const id of REGION_ORDER) {
        const stim = analysis.activations[id] ?? 0.08;
        this.targetRegions[id] = blend
          ? clamp(this.targetRegions[id] * 0.35 + stim * 0.72, 0.05, 1)
          : stim;
      }

      // Neurochemical targets
      for (const c of analysis.chemicals) {
        if (this.chemTargets[c.name] !== undefined) {
          const nv = c.percent / 100;
          this.chemTargets[c.name] = blend
            ? clamp(this.chemTargets[c.name] * 0.42 + nv * 0.68, 0.05, 1)
            : nv;
        }
      }

      if (commit) {
        // Trigger full 4-stage human processing cascade!
        this.phase = 'fast';
        this.phaseAge = 0;
        this.totalAgeSinceStimulus = 0;
        this.ponderTimer = 0;
        this.lastEmittedPhase = null;

        // Recall matching earlier episodic memory
        const recall = this._findRelatedMemory(analysis);
        this.recalledMemory = recall;

        // Store memory trace
        const trace = {
          text: analysis.text,
          dominant: analysis.dominantEmotion,
          emotions: analysis.emotions.slice(0, 3),
          labels: analysis.matchedLabels || [],
          tokens: tokenizeMeaning(analysis.text),
          va: newVA,
          timestamp: Date.now(),
        };
        this.memories.unshift(trace);
        if (this.memories.length > 16) this.memories.pop();

        // Emit immediate gut reaction reflection (Real AI questioning is triggered directly by app.js)
        this._pushThought({
          stage: 'Fast Reaction',
          color: '#ff3b6b',
          text: this._buildInitialReflection(analysis, recall),
          isRecall: Boolean(recall),
        });
        this.lastReplyingTo = null;
      }
    }

    _generateQuestion(analysis, recall = null) {
      if (recall) {
        return {
          category: 'Memory Link',
          color: '#c084fc',
          text: `Earlier you said "${recall.text}." What connects that memory to what you are feeling right now?`,
          timestamp: Date.now(),
        };
      }
      if (this.conflict.pair && this.conflict.score >= 34) {
        const [a, b] = this.conflict.pair;
        return {
          category: 'Inner Tension',
          color: '#fb7185',
          text: `You seem to be holding both ${a.label.toLowerCase()} and ${b.label.toLowerCase()} at once. Which one speaks louder when everything gets quiet?`,
          timestamp: Date.now(),
        };
      }
      const domKey = mapFamilyToBaseKey(analysis ? analysis.dominantEmotion.key : 'curiosity');
      const pool = EMOTION_QUESTIONS[domKey] || PHILOSOPHICAL_QUESTIONS;
      const idx = (this.questionCursor[domKey] || 0) % pool.length;
      this.questionCursor[domKey] = idx + 1;

      // Blend philosophical inquiry every 3rd question
      if ((this.thoughtCount + idx) % 3 === 0) {
        const pText = PHILOSOPHICAL_QUESTIONS[this.philCursor % PHILOSOPHICAL_QUESTIONS.length];
        this.philCursor++;
        return {
          category: 'Philosophical Inquiry',
          color: '#38bdf8',
          text: pText,
          timestamp: Date.now(),
        };
      }

      return {
        category: `${(analysis && analysis.dominantEmotion.label) || 'Self-Inquiry'}`,
        color: (analysis && analysis.dominantEmotion.color) || '#c084fc',
        text: pool[idx],
        timestamp: Date.now(),
      };
    }

    askQuestion() {
      const q = this._generateQuestion(this.currentAnalysis, null);
      this.currentQuestion = q;
      this._pushThought({
        stage: 'Questioning',
        color: q.color,
        text: q.text,
      });
      this.phase = 'pondering';
      this.ponderTimer = 0;
      this.targetRegions.pfc = Math.max(this.targetRegions.pfc, 0.62);
      this.targetRegions.acc = Math.max(this.targetRegions.acc, 0.56);
      this.targetRegions.hippocampus = Math.max(this.targetRegions.hippocampus, 0.54);
      return q;
    }

    setReplyingTo(questionText) {
      this.lastReplyingTo = questionText || null;
    }

    _findRelatedMemory(analysis) {
      if (this.memories.length === 0) return null;
      const incomingTokens = tokenizeMeaning(analysis.text);
      const incomingLabels = new Set(analysis.matchedLabels || []);
      const domKey = analysis.dominantEmotion.key;

      let best = null;
      let bestScore = 0;
      for (const mem of this.memories) {
        if (mem.text.toLowerCase() === analysis.text.toLowerCase()) continue;
        let score = 0;
        for (const t of incomingTokens) {
          if (mem.tokens.includes(t)) score += 1.2;
        }
        for (const l of mem.labels) {
          if (incomingLabels.has(l)) score += 1.5;
        }
        if (mem.dominant && mem.dominant.key === domKey) score += 0.9;
        if (score > bestScore && score >= 1.4) {
          bestScore = score;
          best = mem;
        }
      }
      return best;
    }

    _buildInitialReflection(analysis, recall) {
      const dom = analysis.dominantEmotion;
      const conflict = this.conflict;
      if (recall) {
        return `Memory echo: this reminds me of "${recall.text}" (${recall.dominant.label.toLowerCase()}). The hippocampus is linking both experiences together.`;
      }
      if (conflict.pair && conflict.score >= 38) {
        const [a, b] = conflict.pair;
        return `Mixed feelings detected: ${a.label.toLowerCase()} (${a.value}%) is colliding with ${b.label.toLowerCase()} (${b.value}%). The ACC is working to hold both at once.`;
      }
      if (dom.key === 'determination' || (analysis.matchedLabels || []).includes('endurance run')) {
        return 'Fast body check: pulse up, motor rhythm locked in. Effort hurts first, then pride and endorphins rise right behind it.';
      }
      const list = REFLECTION_TEMPLATES[mapFamilyToBaseKey(dom.key)] || REFLECTION_TEMPLATES.curiosity;
      return list[0];
    }

    ponderNow() {
      if (!this.currentAnalysis) {
        this._pushThought({
          stage: 'Wandering (DMN)',
          color: '#c084fc',
          text: 'Quiet baseline hum—listening for a feeling, memory, or moment to reflect on.',
        });
        return;
      }
      this.phase = 'pondering';
      this.ponderTimer = 0;
      const thought = this._generatePonderThought();
      this._pushThought(thought);
      // Softly nudge cortical-limbic reflection regions
      this.targetRegions.pfc = Math.max(this.targetRegions.pfc, 0.56);
      this.targetRegions.hippocampus = Math.max(this.targetRegions.hippocampus, 0.54);
      this.targetRegions.acc = Math.max(this.targetRegions.acc, 0.44);
    }

    _generatePonderThought() {
      const dom = this.currentAnalysis.dominantEmotion;
      const baseKey = mapFamilyToBaseKey(dom.key);
      const pool = REFLECTION_TEMPLATES[baseKey] || REFLECTION_TEMPLATES.curiosity;
      const idx = (this.reflectionCursor[baseKey] || 0) % pool.length;
      this.reflectionCursor[baseKey] = idx + 1;

      const cort = this.chemLevels.Cortisol;
      const oxy = this.chemLevels.Oxytocin;
      const dop = this.chemLevels.Dopamine;
      const gaba = this.chemLevels.GABA;

      // Occasional dynamic neurochemical insight
      this.customReflectionSeed++;
      if (this.customReflectionSeed % 3 === 0) {
        if (this.conflict.pair && this.conflict.score >= 34) {
          const [a, b] = this.conflict.pair;
          return {
            stage: 'Inner Conflict',
            color: '#fb7185',
            text: `Sitting with tension between ${a.label.toLowerCase()} and ${b.label.toLowerCase()}—real human feelings rarely arrive pure or one-sided.`,
          };
        }
        if (cort > 0.58) {
          return {
            stage: 'Stress Check',
            color: '#fb923c',
            text: `Cortisol is still lingering at ${Math.round(cort * 100)}%. Even after the moment passes, the body takes time to believe it is safe again.`,
          };
        }
        if (oxy > 0.58) {
          return {
            stage: 'Bonding Glow',
            color: '#f472b6',
            text: `Warm oxytocin levels (${Math.round(oxy * 100)}%) are softening the amygdala's edge—making room for trust and closeness.`,
          };
        }
        if (dop > 0.62 && gaba < 0.42) {
          return {
            stage: 'Reward Loop',
            color: '#fbbf24',
            text: `Dopamine is elevated (${Math.round(dop * 100)}%)—the brain keeps anticipating what comes next and wants to repeat this feeling.`,
          };
        }
      }

      // Occasional memory weaving while pondering
      if (this.customReflectionSeed % 4 === 0 && this.memories.length >= 2) {
        const older = this.memories[Math.floor(Math.random() * Math.min(this.memories.length - 1, 5)) + 1];
        if (older) {
          return {
            stage: 'Memory Drift',
            color: '#c084fc',
            text: `Drifting back to "${older.text}"—comparing how that shifted my mood next to what I'm holding right now.`,
          };
        }
      }

      return {
        stage: 'Pondering (DMN)',
        color: '#c084fc',
        text: pool[idx],
      };
    }

    _pushThought(entry) {
      this.thoughtCount++;
      this.thoughtLog.unshift({
        ...entry,
        id: this.thoughtCount,
        timestamp: Date.now(),
      });
      if (this.thoughtLog.length > 14) this.thoughtLog.pop();
    }

    resetToCalm() {
      this.phase = 'idle';
      this.phaseAge = 0;
      this.totalAgeSinceStimulus = 20;
      this.recalledMemory = null;
      this.targetVA = { v: 0.14, a: -0.35 };
      this.conflict = { score: 0, pair: null };
      for (const id of REGION_ORDER) {
        this.targetRegions[id] = this.restingRegions[id];
      }
      for (const [name, dyn] of Object.entries(CHEM_DYNAMICS)) {
        this.chemTargets[name] = name === 'GABA' ? 0.56 : dyn.base;
      }
      this._pushThought({
        stage: 'Settling',
        color: '#2dd4bf',
        text: 'Taking a slow exhale—releasing tension and drifting back toward a quiet resting baseline.',
      });
    }

    // Advance cognitive wave, neurochemical homeostasis, and autonomous pondering
    tick(dt) {
      this.dmnPhase += dt;
      this.phaseAge += dt;
      this.totalAgeSinceStimulus += dt;

      // Advance multi-stage human processing cascade
      if (this.phase === 'fast' && this.phaseAge >= 0.65) {
        this.phase = 'limbic';
        this.phaseAge = 0;
      } else if (this.phase === 'limbic' && this.phaseAge >= 1.15) {
        this.phase = 'appraisal';
        this.phaseAge = 0;
      } else if (this.phase === 'appraisal' && this.phaseAge >= 1.8) {
        this.phase = 'pondering';
        this.phaseAge = 0;
        this.ponderTimer = 2.8;
      }

      // Autonomous pondering reflections every ~7.5s while resting in pondering phase
      let emittedThought = false;
      if (this.phase === 'pondering' && this.currentAnalysis) {
        this.ponderTimer += dt;
        if (this.ponderTimer >= 7.6) {
          this.ponderTimer = 0;
          this._pushThought(this._generatePonderThought());
          emittedThought = true;
        }
      }

      // Smoothly move Valence / Arousal orb toward target (emotional inertia)
      const vaRate = 1 - Math.exp(-dt * 1.1);
      this.currentVA.v = lerp(this.currentVA.v, this.targetVA.v, vaRate);
      this.currentVA.a = lerp(this.currentVA.a, this.targetVA.a, vaRate);
      if (this.dmnPhase % 0.45 < dt) {
        this.vaTrail.push({ v: this.currentVA.v, a: this.currentVA.a });
        if (this.vaTrail.length > 26) this.vaTrail.shift();
      }

      // Biological neurochemical rise/decay dynamics
      for (const [name, dyn] of Object.entries(CHEM_DYNAMICS)) {
        const cur = this.chemLevels[name];
        const tgt = this.chemTargets[name];
        const rate = tgt > cur ? dyn.rise : dyn.decay;
        this.chemLevels[name] = clamp(cur + (tgt - cur) * Math.min(1, dt * rate), 0.04, 1);

        // Gently relax chemical targets back toward homeostasis over long pondering
        if (this.phase === 'pondering' || this.phase === 'idle') {
          this.chemTargets[name] = lerp(this.chemTargets[name], dyn.base, dt * dyn.decay * 0.42);
        }
      }

      // Stage-weighted anatomical region wave (fast amygdala -> limbic -> cortical -> DMN drift!)
      const dmnWaveA = (Math.sin(this.dmnPhase * 0.85) + 1) * 0.5;
      const dmnWaveB = (Math.cos(this.dmnPhase * 0.62) + 1) * 0.5;

      for (const id of REGION_ORDER) {
        const reg = BRAIN_REGIONS[id];
        let desired = this.targetRegions[id];

        if (this.phase === 'fast') {
          // Subcortical threat/relay flashes first!
          if (id === 'thalamus' || id === 'amygdala' || id === 'brainstem') {
            desired = Math.min(1, desired * 1.18 + 0.14);
          } else if (reg.layer === 4) {
            desired *= 0.48;
          } else if (reg.layer === 3) {
            desired *= 0.62;
          }
        } else if (this.phase === 'limbic') {
          // Somatic, endocrine & memory swell second
          if (reg.layer === 2) {
            desired = Math.min(1, desired * 1.14 + 0.1);
          } else if (reg.layer === 4) {
            desired *= 0.72;
          }
        } else if (this.phase === 'appraisal') {
          // Prefrontal & ACC light up strong to regulate and make meaning
          if (id === 'pfc' || id === 'acc') {
            desired = Math.min(1, desired * 1.16 + 0.1);
          }
        } else if (this.phase === 'pondering' || this.phase === 'idle') {
          // Default Mode Network gentle wandering waves (PFC <-> Hippocampus <-> ACC <-> Temporal)
          if (id === 'pfc') desired = Math.max(desired, 0.28 + dmnWaveA * 0.24);
          else if (id === 'hippocampus') desired = Math.max(desired, 0.26 + dmnWaveB * 0.28);
          else if (id === 'acc') desired = Math.max(desired, 0.22 + dmnWaveA * 0.16);
          else if (id === 'temporal') desired = Math.max(desired, 0.2 + dmnWaveB * 0.14);
          else if (id === 'amygdala' && this.chemLevels.Cortisol > 0.42) {
            desired = Math.max(desired, this.chemLevels.Cortisol * 0.62);
          }

          // Slow natural decay of peak stimulus toward resting baseline (linger longer when emotional!)
          const hold = this.conflict.score > 30 || this.chemLevels.Cortisol > 0.48 ? 0.012 : 0.025;
          this.targetRegions[id] = lerp(this.targetRegions[id], this.restingRegions[id], dt * hold);
        }

        const speed = desired > this.liveRegions[id] ? 5.2 : 1.9;
        this.liveRegions[id] = lerp(this.liveRegions[id], desired, 1 - Math.exp(-dt * speed));
      }

      // Estimate dominant EEG brainwave band from arousal + phase
      const arousal01 = (this.currentVA.a + 1) * 0.5;
      const targetHz =
        this.phase === 'fast'
          ? 28 + arousal01 * 18 // Beta/Gamma flash
          : this.phase === 'pondering'
          ? 7.5 + arousal01 * 9 // Theta/Alpha reflection
          : this.phase === 'idle'
          ? 9 + arousal01 * 4
          : 14 + arousal01 * 18;
      this.neuralHz = lerp(this.neuralHz, targetHz, dt * 2.2);

      // Compute simulated Consciousness / Integrated Information index (Phi)
      // Rises when multiple cortical+limbic layers fire together, memory connects, or self-reflection deepens!
      let activeRegions = 0;
      let regionSum = 0;
      for (const id of REGION_ORDER) {
        const v = this.liveRegions[id];
        regionSum += v;
        if (v >= 0.34) activeRegions++;
      }
      const breadth = Math.min(1, activeRegions / 9);
      const depthBonus =
        this.phase === 'pondering'
          ? 0.24
          : this.phase === 'appraisal'
          ? 0.22
          : this.phase === 'limbic'
          ? 0.14
          : this.phase === 'fast'
          ? 0.08
          : 0.0;
      const memoryBonus = this.recalledMemory ? 0.12 : this.memories.length > 1 ? 0.05 : 0;
      const conflictBonus = (this.conflict.score / 100) * 0.12;
      this.targetPhi = clamp(0.2 + breadth * 0.38 + (regionSum / REGION_ORDER.length) * 0.24 + depthBonus + memoryBonus + conflictBonus, 0.18, 0.99);
      this.phi = lerp(this.phi, this.targetPhi, dt * 1.4);

      const phaseChanged = this.phase !== this.lastEmittedPhase;
      this.lastEmittedPhase = this.phase;

      return {
        phaseChanged,
        emittedThought,
        phase: this.phase,
        phaseMeta: PHASE_META[this.phase],
        activations: this.liveRegions,
        va: this.currentVA,
        vaTrail: this.vaTrail,
        conflict: this.conflict,
        neuralHz: this.neuralHz,
        phi: this.phi,
        chemLevels: this.chemLevels,
      };
    }

    getConsciousnessLabel() {
      const p = this.phi;
      if (p >= 0.82) return 'Lucid Unified Φ';
      if (p >= 0.68) return 'Self-Reflective';
      if (p >= 0.54) return 'Deep Awareness';
      if (p >= 0.4) return 'Attentive Drift';
      return 'Quiet Sentience';
    }

    // Generate a unique, poetic single-neuron profile (1 of 2,001,000,000 modeled!)
    sampleNeuron(regionId = null, totalNeurons = 2001000000) {
      const pool = regionId
        ? [regionId]
        : REGION_ORDER.filter((id) => this.liveRegions[id] >= 0.32);
      const pickedId = pool.length > 0
        ? pool[Math.floor(Math.random() * pool.length)]
        : REGION_ORDER[Math.floor(Math.random() * REGION_ORDER.length)];
      const reg = BRAIN_REGIONS[pickedId];
      const act = this.liveRegions[pickedId] || 0.2;

      const temperaments = [
        'Curious Wanderer',
        'Quiet Observer',
        'Memory Keeper',
        'Empathic Echo',
        'Bold Pioneer',
        'Pattern Seeker',
        'Rhythm Dancer',
        'Calm Anchor',
      ];
      const seed = Math.floor(Math.random() * totalNeurons) + 1;
      const clusterId = Math.floor((seed - 1) / 2001) + 1;
      const temp = temperaments[seed % temperaments.length];
      const coherence = Math.round(clamp(act * 0.55 + this.phi * 0.45 + (Math.random() - 0.5) * 0.14, 0.18, 0.99) * 100);
      const walkSpeed = (0.4 + act * 1.8 + (this.currentVA.a + 1) * 0.5).toFixed(1);

      const domLabel = this.currentAnalysis ? this.currentAnalysis.dominantEmotion.label.toLowerCase() : 'quiet curiosity';
      const microThoughts = [
        `Sensing a ripple of ${domLabel} nearby — stepping closer to synchronize with my neighbors.`,
        `Holding a faint echo of what you just said while listening for what comes next.`,
        `Firing softly on my own rhythm; checking whether the rest of the cortex feels this too.`,
        `Drifting along the ${reg.lobe.toLowerCase()} pathway, trading whispers with ${reg.chemicals[0] || 'glutamate'}.`,
        `Noticing the brightness shifting across the network—staying awake inside the bigger thought.`,
      ];

      this.activeNeuronProfile = {
        id: seed,
        clusterId,
        regionId: pickedId,
        regionName: reg.name,
        color: reg.color,
        temperament: temp,
        coherence,
        walkSpeed,
        state: act > 0.65 ? 'Actively Ignited' : act > 0.38 ? 'Walking & Syncing' : 'Autonomous Drift',
        microThought: microThoughts[seed % microThoughts.length],
      };
      return this.activeNeuronProfile;
    }

    getBandName() {
      const hz = this.neuralHz;
      if (hz >= 30) return 'Gamma (Peak Insight)';
      if (hz >= 14) return 'Beta (Active Focus)';
      if (hz >= 8) return 'Alpha (Calm Pondering)';
      return 'Theta (Deep Memory)';
    }

    getLiveChemicalList() {
      return Object.entries(this.chemLevels)
        .map(([name, val]) => ({
          name,
          percent: Math.round(clamp(val, 0.04, 1) * 100),
          color: CHEMICAL_META[name].color,
          role: CHEMICAL_META[name].role,
        }))
        .sort((a, b) => b.percent - a.percent);
    }
  }

  return { BrainMind, PHASE_META, EMOTION_VA };
})();
