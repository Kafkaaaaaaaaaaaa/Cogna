# Cogna — Interactive Human Brain & Affect Simulator

A real-time, browser-native 3D human brain and cognitive-affective simulator powered by a **custom WebGL 1,000,000-cluster GPU renderer** (representing **2.001B modeled micro-column neurons**), continuous **live voice input**, your **30-family affective ontology** (`digital-human-brain-affect`), and **Real AI reflective questioning** (Ollama, Google Gemini, or any OpenAI-compatible model).

> **Note:** Keys you enter inside the app's **Setup AI** modal are stored strictly in your browser's `localStorage` and never leave your machine except to the endpoint you choose.

## Highlights

- **2.001B Modeled / 1M Live GPU Neurons (`brainWebGL.js`)**: Zero-dependency WebGL volumetric engine with 680K cortical hemisphere neurons (gyri/sulci folded), 130K cerebellum folia neurons, 85K deep limbic nuclei, 55K brainstem neurons, and 50K corpus callosum bridge neurons—rendered in one additive draw call with multi-harmonic population burst dynamics, organic 3D neuron walking (`Alive Walk`), cursor curiosity, and an automatic 2D Canvas fallback (`brainRenderer.js`).
- **Real-Time Voice & Live Typing (`app.js`)**: Continuous `Live Mic` mode via Web Speech API + Web Audio volume reactivity (`AnalyserNode`), lighting up the brain word-by-word as you speak or type.
- **Full `digital-human-brain-affect` Engine (`affectLexicon.js`, `digitalBrainAffect.js`)**:
  - 30 emotion families with cross-cultural words (*saudade, hiraeth, sukoon, sisu, mono no aware*) and modern slang (*locked in, no cap, doomscroll, aura, ate*).
  - Polysemy/context flips (`"Fine."`, `"Whatever"`, `"Must be nice"`), 3-word modifier & negation windows, punctuation/CAPS/pronoun stylometry.
  - Big Five (OCEAN) personality traits, attachment styles, sender trust, and cultural display rules separating **felt** vs. **expressed** emotion.
  - Masking hypotheses, dynamic state-transition rules, cognitive distortion detection, somatic cues, 8 core human needs, and 3D VAD (`Valence, Arousal, Dominance`).
- **4-Stage Human Affective Cascade & Pondering (`brainMind.js`)**: `Fast Gut Spark → Body & Memory Wave → Cortical Appraisal → Pondering (DMN)`, with episodic memory recall, homeostatic neurochemical decay, an Emotion Compass, Inner Conflict meter, and `Φ` simulated integration index.
- **Real AI Questioning (`realQuestionAI.js`)**: Connects directly from your browser to **Local Ollama** (free, private, offline), **Google Gemini API**, or any **OpenAI-compatible endpoint** to ask genuine, unique, multi-turn questions grounded in your exact words and live affective state.

## Quick Start

1. Open **`index.html`** directly in Chrome, Edge, or Firefox (zero build step, zero npm install, zero external CDN dependencies).
2. Click **`Live Mic`** (or type) and try:
   - `"You ran 10 kms"`
   - `"Fine."`
   - `"Must be nice to always get everything handed to you."`
   - `"It feels bittersweet and poignant — I miss them terribly, saudade."`
3. Open the **`Mind`** tab → click **`Setup AI`** to connect Ollama, Gemini, or an OpenAI-compatible model for real, context-aware questions.

## Repository Structure

```text
├── index.html                  # App shell & modals
├── styles.css                  # Dark neuro-observatory UI
├── app.js                      # Controller, Live Mic, Profile & Real AI loop
├── brainData.js                # 14 anatomical brain regions & pathways
├── affectLexicon.js            # Verbatim 30-family ontology bundle
├── digitalBrainAffect.js       # JS port of brain_engine.py + 3D lobe mapping
├── realQuestionAI.js           # Ollama / Gemini / OpenAI-compatible client
├── brainMind.js                # 4-stage cascade, DMN pondering & episodic memory
├── brainRenderer.js            # 2D Canvas fallback renderer
├── brainWebGL.js               # 1M GPU vertex WebGL engine (2.001B modeled)
└── digital-human-brain-affect/ # Companion Python engine & full lexicon spec
    ├── brain_engine.py
    ├── lexicon_data.json
    ├── human_emotion_behavior_lexicon.md
    └── README.md
```

## Companion Python Engine

See [`digital-human-brain-affect/README.md`](digital-human-brain-affect/README.md) to run the zero-dependency Python runtime directly:

```bash
cd digital-human-brain-affect
python brain_engine.py
```
