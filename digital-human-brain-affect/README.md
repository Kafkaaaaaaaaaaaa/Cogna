# Digital Human Brain — Affective Lexicon & Runtime Engine

A structured, machine-readable cognitive-affective subsystem designed to drop straight into a digital human brain, autonomous AI agent, NPC controller, social robot, or LLM memory loop.

## Files
- **`lexicon_data.json`** — Machine-readable ontology & token lexicon:
  - **30 emotion families** with baseline VAD (`valence, arousal, dominance`), exponential decay rates (`decay_rate`), Ekman & Panksepp links, neurochemical deltas (`dopamine, serotonin, oxytocin, endorphins, norepinephrine, cortisol`), need deltas (`physiological, safety, belonging, esteem, autonomy, competence, fairness, meaning`), action tendencies, somatic cues, and curated token lists (English + cross-cultural + neologisms + modern slang).
  - **Modifiers** (diminishers, intensifiers, absolutes, negations).
  - **Polysemy / context-flip overrides** (e.g., `"Fine."`, `"Whatever"`, `"Must be nice"`, `"Sorry you feel that way"`).
  - **Masking rules** (surface emotion → hidden primary hypotheses).
  - **State-transition rules** (e.g., fear + reclaimed control → anger shield; prolonged rage → exhaustion).
  - **Cultural display rules** (`open`, `stoic`, `polite_mask`) separating **felt emotion** from **expressed emotion**.
  - **Cognitive distortion markers** (`all_or_nothing`, `catastrophizing`, `mind_reading`, `should_tyranny`, `global_labeling`).
- **`brain_engine.py`** — Zero-dependency Python runtime (`DigitalBrainAffect`) that maintains continuous internal state over time, modulates sensitivity by Big Five (OCEAN) traits + attachment style + sender trust, detects modifiers/negations/punctuation/distortions, fires transition rules, and outputs JSON snapshots.

## Quick Start
```python
from brain_engine import DigitalBrainAffect, PersonalityProfile

brain = DigitalBrainAffect(
    personality=PersonalityProfile(
        neuroticism=0.55,
        extraversion=0.65,
        attachment="anxious",
        culture_display="polite_mask",
    )
)

# Call on every incoming message/event tick (with elapsed seconds dt)
brain.perceive("Fine.", dt_seconds=12.0, sender_trust=0.4)
state = brain.snapshot()
print(state)
```

Run built-in test scenarios:
```bash
python brain_engine.py
```

## Plugging Into a Digital Human Brain Loop
1. **Perceive:** Pass incoming speech, sensory event text, or internal thought into `brain.perceive(text, dt_seconds, sender_trust, tone_hint)`.
2. **Store:** Save `brain.snapshot()` into episodic memory alongside each event so memories carry emotional tagging (`vad`, `felt_primary`, `needs`).
3. **Condition LLM / Behavior:** Inject `felt_primary`, `expressed_emotion`, `action_tendency`, `somatic_cues`, and low `needs` into your planner or system prompt—letting the digital human **feel one thing internally** while **expressing another** according to its display rules.
4. **Idle Tick:** Periodically call `brain.decay(dt_seconds)` so emotions fade naturally back to the personality's baseline temperament.
5. **Scale Vocabulary (Optional):** For 14,000–20,000+ single-word coverage, merge external open lexicons like **NRC VAD**, **NRC EmoLex**, or **Warriner VAD** into the `tokens` arrays of `lexicon_data.json`.

## Full Human-Readable Specification
For the complete conceptual taxonomy, scientific cross-references, defense mechanisms, conflict frameworks, physiological mismatches, 10-type silence taxonomy, transition diagram, and continuous calculus equations, see the companion reference document `human_emotion_behavior_lexicon.md`.
