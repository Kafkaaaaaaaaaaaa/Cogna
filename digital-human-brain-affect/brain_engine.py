"""
Zero-dependency Cognitive-Affective Engine for a Digital Human Brain.

Loads `lexicon_data.json` (30 emotion families, modifiers, polysemy flips,
masking rules, state transitions, display rules, cognitive distortions,
neurochemical pools, and core needs) and maintains continuous affective state
modulated by OCEAN personality traits and attachment style.
"""

from __future__ import annotations

import json
import math
import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Dict, List, Optional, Tuple


def _clamp(value: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, value))


@dataclass
class PersonalityProfile:
    """Big Five (OCEAN) traits in [0.0, 1.0] plus attachment style."""
    openness: float = 0.55
    conscientiousness: float = 0.55
    extraversion: float = 0.5
    agreeableness: float = 0.6
    neuroticism: float = 0.4
    attachment: str = "secure"  # secure | anxious | avoidant | disorganized
    culture_display: str = "open"  # open | stoic | polite_mask


@dataclass
class BrainState:
    """Continuous affective & physiological state of the digital human."""
    valence: float = 0.1
    arousal: float = 0.25
    dominance: float = 0.55
    families: Dict[str, float] = field(default_factory=dict)
    neuro: Dict[str, float] = field(default_factory=dict)
    needs: Dict[str, float] = field(default_factory=dict)
    felt_primary: str = "neutral"
    expressed_emotion: str = "calm"
    action_tendency: str = "explore"
    detected_distortions: List[str] = field(default_factory=list)
    masking_hypothesis: List[str] = field(default_factory=list)
    transitions_fired: List[str] = field(default_factory=list)
    somatic_cues: List[str] = field(default_factory=list)
    notes: List[str] = field(default_factory=list)


class DigitalBrainAffect:
    def __init__(
        self,
        lexicon_path: Optional[Path] = None,
        personality: Optional[PersonalityProfile] = None,
    ) -> None:
        if lexicon_path is None:
            lexicon_path = Path(__file__).parent / "lexicon_data.json"
        with open(lexicon_path, "r", encoding="utf-8") as f:
            self.data = json.load(f)

        self.personality = personality or PersonalityProfile()
        self.baseline_vad = self._compute_baseline_vad()
        self.state = BrainState(
            valence=self.baseline_vad[0],
            arousal=self.baseline_vad[1],
            dominance=self.baseline_vad[2],
            families={k: 0.0 for k in self.data["families"]},
            neuro={k: 0.5 for k in self.data["meta"]["neurochemicals"]},
            needs={k: 0.65 for k in self.data["meta"]["needs"]},
        )
        # Pre-index tokens (longest phrase first for multi-word matches).
        self._phrase_index: List[Tuple[str, str]] = []
        for fam_key, fam in self.data["families"].items():
            for tok in fam["tokens"]:
                self._phrase_index.append((tok.lower(), fam_key))
        self._phrase_index.sort(key=lambda pair: len(pair[0]), reverse=True)

    def _compute_baseline_vad(self) -> Tuple[float, float, float]:
        p = self.personality
        v = _clamp(0.15 + 0.3 * (p.extraversion - 0.5) - 0.45 * (p.neuroticism - 0.5), -0.6, 0.6)
        a = _clamp(0.22 + 0.25 * (p.extraversion - 0.5) + 0.25 * (p.neuroticism - 0.5), 0.1, 0.7)
        d = _clamp(0.55 + 0.25 * (p.conscientiousness - 0.5) - 0.3 * (p.neuroticism - 0.5), 0.2, 0.85)
        return (v, a, d)

    def decay(self, dt_seconds: float) -> None:
        """Exponentially decay activations, neurochemicals, and VAD toward baseline."""
        if dt_seconds <= 0:
            return
        for fam_key, fam in self.data["families"].items():
            lam = fam["decay_rate"]
            self.state.families[fam_key] *= math.exp(-lam * dt_seconds)
            if self.state.families[fam_key] < 0.005:
                self.state.families[fam_key] = 0.0

        for k in self.state.neuro:
            self.state.neuro[k] = 0.5 + (self.state.neuro[k] - 0.5) * math.exp(-0.04 * dt_seconds)

        b_v, b_a, b_d = self.baseline_vad
        k_vad = math.exp(-0.05 * dt_seconds)
        self.state.valence = b_v + (self.state.valence - b_v) * k_vad
        self.state.arousal = b_a + (self.state.arousal - b_a) * k_vad
        self.state.dominance = b_d + (self.state.dominance - b_d) * k_vad

    def perceive(
        self,
        text: str,
        dt_seconds: float = 0.0,
        sender_trust: float = 0.5,
        tone_hint: Optional[str] = None,
    ) -> BrainState:
        """
        Process an incoming utterance/event and return the updated BrainState.

        Parameters:
            text: Natural language message or event description.
            dt_seconds: Elapsed time since last perception tick.
            sender_trust: [0.0, 1.0] relationship trust modifier.
            tone_hint: Optional prosody/context tag (e.g. 'sarcastic', 'flat', 'warm').
        """
        self.decay(dt_seconds)
        notes: List[str] = []
        raw = text.strip()
        lower = raw.lower()
        words = re.findall(r"[a-z0-9']+", lower)

        # Punctuation / orthography arousal boosters
        caps_ratio = 0.0
        alpha_chars = [c for c in raw if c.isalpha()]
        if len(alpha_chars) >= 4:
            caps_ratio = sum(1 for c in alpha_chars if c.isupper()) / len(alpha_chars)
        exclam_boost = min(0.35, raw.count("!") * 0.12)
        arousal_boost = exclam_boost + (0.28 if caps_ratio > 0.65 else 0.0)
        if "..." in raw:
            arousal_boost -= 0.08
            notes.append("ellipsis_detected: hesitation/melancholy/ominous pause")
        if raw.endswith(".") and len(words) <= 2:
            notes.append("short_period_detected: potential finality or coldness")

        # Pronoun / stylometry cues
        i_ratio = sum(1 for w in words if w in {"i", "me", "my", "mine", "myself"}) / max(1, len(words))
        you_ratio = sum(1 for w in words if w in {"you", "your", "yours"}) / max(1, len(words))
        if i_ratio > 0.2:
            notes.append("high_self_reference: introspection or vulnerability")
        if you_ratio > 0.2:
            notes.append("high_other_reference: confrontation or direct empathy")

        # Polysemy / context-flip overrides
        hits: Dict[str, float] = {}
        vad_impulses: List[Tuple[float, float, float, float]] = []
        matched_spans: List[Tuple[int, int]] = []

        for phrase, spec in self.data["polysemy_flips"].items():
            matched_span: Optional[Tuple[int, int]] = None
            if phrase.endswith(".") and lower == phrase:
                matched_span = (0, len(lower))
            elif not phrase.endswith("."):
                m_poly = re.search(rf"\b{re.escape(phrase)}\b", lower)
                if m_poly:
                    matched_span = m_poly.span()
            if matched_span is not None:
                matched_spans.append(matched_span)
                fam_key = spec["override_family"]
                w = 0.72
                hits[fam_key] = hits.get(fam_key, 0.0) + w
                pv, pa, pd = spec["vad"]
                vad_impulses.append((pv, pa, pd, w))
                notes.append(f"polysemy_flip({phrase}): {spec['note']}")

        # Modifier & negation lookup
        diminishers = self.data["modifiers"]["diminishers"]
        intensifiers = self.data["modifiers"]["intensifiers"]
        absolutes = self.data["modifiers"]["absolutes"]
        negations = set(self.data["modifiers"]["negations"])

        def _window_multiplier(match_start: int) -> Tuple[float, float]:
            prefix = lower[:match_start].split()[-3:]
            mult = 1.0
            sign = 1.0
            for tok in prefix:
                clean = tok.strip(".,!?;:\"'()")
                if clean in diminishers:
                    mult *= diminishers[clean]
                elif clean in intensifiers:
                    mult *= intensifiers[clean]
                elif clean in absolutes:
                    mult *= absolutes[clean]
                if clean in negations:
                    sign *= -0.75
            return mult, sign

        # Multi-word & single-word token matching (avoid double-counting overlaps)
        sarcasm_noted = False
        for phrase, fam_key in self._phrase_index:
            pattern = rf"\b{re.escape(phrase)}\b"
            for m in re.finditer(pattern, lower):
                span = m.span()
                if any(not (span[1] <= s[0] or span[0] >= s[1]) for s in matched_spans):
                    continue
                matched_spans.append(span)
                mult, sign = _window_multiplier(span[0])
                if tone_hint == "sarcastic":
                    sign *= -0.85
                    if not sarcasm_noted:
                        notes.append("tone_hint_sarcastic: polarity inverted")
                        sarcasm_noted = True
                base_v, base_a, base_d = self.data["families"][fam_key]["vad"]
                strength = _clamp(0.42 * mult, 0.1, 1.0)
                if sign < 0:
                    # Negating an emotion reduces its activation and flips valence softly
                    notes.append(f"negation_applied:{phrase}")
                    vad_impulses.append((base_v * sign, base_a * 0.7, base_d, strength * 0.7))
                    if fam_key == "joy_fulfillment":
                        hits["sadness_grief"] = hits.get("sadness_grief", 0.0) + strength * 0.55
                    elif fam_key == "love_bonding":
                        hits["sadness_grief"] = hits.get("sadness_grief", 0.0) + strength * 0.45
                    elif fam_key == "fear_anxiety":
                        hits["joy_fulfillment"] = hits.get("joy_fulfillment", 0.0) + strength * 0.35
                else:
                    hits[fam_key] = hits.get(fam_key, 0.0) + strength
                    vad_impulses.append((base_v, base_a, base_d, strength))

        # Cognitive distortion detection
        distortions: List[str] = []
        for dist_name, markers in self.data["cognitive_distortions"].items():
            if any(re.search(rf"\b{re.escape(mk)}\b", lower) for mk in markers):
                distortions.append(dist_name)

        # Personality sensitivity & attachment amplification
        p = self.personality
        for fam_key, raw_delta in list(hits.items()):
            fam_v = self.data["families"][fam_key]["vad"][0]
            sens = 1.0
            if fam_v < -0.2:
                sens *= 0.8 + 0.7 * p.neuroticism
            elif fam_v > 0.2:
                sens *= 0.85 + 0.4 * p.extraversion
            if fam_key in {"sadness_grief", "fear_anxiety"} and p.attachment == "anxious":
                sens *= 1.25
            if fam_key in {"anger_hostility", "paradoxical_silence"} and p.attachment == "avoidant":
                sens *= 1.15
            # Low sender trust amplifies negative threat appraisals
            if fam_v < 0:
                sens *= 1.2 - 0.35 * sender_trust
            delta = _clamp(raw_delta * sens, 0.0, 0.95)
            self.state.families[fam_key] = _clamp(self.state.families[fam_key] + delta, 0.0, 1.0)

            # Update neurochemicals & needs
            fam_spec = self.data["families"][fam_key]
            for chem, chem_d in fam_spec["neuro"].items():
                if chem in self.state.neuro:
                    self.state.neuro[chem] = _clamp(self.state.neuro[chem] + chem_d * delta * 0.35, 0.0, 1.0)
            for need, need_d in fam_spec["need_deltas"].items():
                if need in self.state.needs:
                    self.state.needs[need] = _clamp(self.state.needs[need] + need_d * delta * 0.4, 0.0, 1.0)

        # Blend VAD impulses into continuous state
        if vad_impulses:
            total_w = sum(w for _, _, _, w in vad_impulses)
            avg_v = sum(v * w for v, _, _, w in vad_impulses) / total_w
            avg_a = sum(a * w for _, a, _, w in vad_impulses) / total_w
            avg_d = sum(d * w for _, _, d, w in vad_impulses) / total_w
            blend = _clamp(0.45 + 0.25 * total_w, 0.35, 0.78)
            self.state.valence = _clamp(self.state.valence * (1 - blend) + avg_v * blend, -1.0, 1.0)
            self.state.arousal = _clamp(self.state.arousal * (1 - blend) + (avg_a + arousal_boost) * blend, 0.0, 1.0)
            self.state.dominance = _clamp(self.state.dominance * (1 - blend) + avg_d * blend, 0.0, 1.0)
        elif arousal_boost > 0:
            self.state.arousal = _clamp(self.state.arousal + arousal_boost * 0.5, 0.0, 1.0)

        # Dynamic emotion transition rules
        transitions_fired: List[str] = []
        for rule in self.data["transition_rules"]:
            src = rule["from"]
            if self.state.families.get(src, 0.0) < rule["threshold"]:
                continue
            ok = True
            if "if_dominance_gt" in rule and not (self.state.dominance > rule["if_dominance_gt"]):
                ok = False
            if "if_dominance_lt" in rule and not (self.state.dominance < rule["if_dominance_lt"]):
                ok = False
            if "if_arousal_gt" in rule and not (self.state.arousal > rule["if_arousal_gt"]):
                ok = False
            if "if_valence_gt" in rule and not (self.state.valence > rule["if_valence_gt"]):
                ok = False
            if ok:
                dst = rule["to"]
                self.state.families[dst] = _clamp(self.state.families[dst] + rule["weight"] * 0.5, 0.0, 1.0)
                transitions_fired.append(f"{src} -> {dst}: {rule['reason']}")

        # Resolve dominant felt emotion, masking hypotheses, action tendency & somatic cues
        sorted_fams = sorted(self.state.families.items(), key=lambda kv: kv[1], reverse=True)
        top_fam, top_val = sorted_fams[0]
        if top_val < 0.08:
            felt = "neutral_baseline"
            tendency = "explore"
            somatic = ["relaxed baseline"]
        else:
            felt = top_fam
            tendency = self.data["families"][top_fam]["action_tendency"]
            somatic = list(self.data["families"][top_fam]["somatic"])

        # Cultural display rule transformation (felt vs expressed)
        dr = self.data["display_rules"].get(p.culture_display, self.data["display_rules"]["open"])
        expressed = felt
        if felt != "neutral_baseline":
            fam_v = self.data["families"][felt]["vad"][0]
            if dr["poker_face"] and top_val < 0.78:
                expressed = "neutral_composed_mask"
            elif fam_v < -0.2 and top_val >= dr["mask_negative_threshold"]:
                expressed = "polite_calm_mask"

        mask_hyp = self.data["masking_rules"].get(felt, [])

        self.state.felt_primary = felt
        self.state.expressed_emotion = expressed
        self.state.action_tendency = tendency
        self.state.detected_distortions = distortions
        self.state.masking_hypothesis = mask_hyp
        self.state.transitions_fired = transitions_fired
        self.state.somatic_cues = somatic
        self.state.notes = notes
        return self.state

    def snapshot(self) -> Dict:
        """Export a JSON-serializable snapshot for LLM prompts, memory, or logging."""
        top3 = sorted(
            ((k, round(v, 3)) for k, v in self.state.families.items() if v > 0.01),
            key=lambda kv: kv[1],
            reverse=True,
        )[:5]
        return {
            "vad": {
                "valence": round(self.state.valence, 3),
                "arousal": round(self.state.arousal, 3),
                "dominance": round(self.state.dominance, 3),
            },
            "felt_primary": self.state.felt_primary,
            "expressed_emotion": self.state.expressed_emotion,
            "action_tendency": self.state.action_tendency,
            "top_families": dict(top3),
            "neurochemicals": {k: round(v, 3) for k, v in self.state.neuro.items()},
            "needs": {k: round(v, 3) for k, v in self.state.needs.items()},
            "somatic_cues": self.state.somatic_cues,
            "masking_hypothesis": self.state.masking_hypothesis,
            "cognitive_distortions": self.state.detected_distortions,
            "transitions_fired": self.state.transitions_fired,
            "notes": self.state.notes,
        }


def _demo() -> None:
    scenarios = [
        ("Warm praise", "I am deeply grateful and proud of you, thank you for loving and trusting me!", 0.9, None),
        ("Cold 'Fine.'", "Fine.", 0.4, None),
        ("Sarcastic envy", "Must be nice to always get everything handed to you.", 0.3, "sarcastic"),
        ("Panic threat", "I'm terrified, completely trapped and panicking right now!!", 0.5, None),
        ("Bittersweet grief", "It feels bittersweet and poignant — I miss them terribly, saudade.", 0.8, None),
        ("Negated joy", "I am not happy at all, never felt so abandoned.", 0.6, None),
        ("Slang win", "We are locked in, no cap — that win was valid and ate!", 0.8, None),
    ]
    for title, msg, trust, tone in scenarios:
        brain = DigitalBrainAffect(personality=PersonalityProfile(culture_display="polite_mask"))
        brain.perceive(msg, sender_trust=trust, tone_hint=tone)
        print(f"=== {title} ===")
        print(json.dumps(brain.snapshot(), indent=2))


if __name__ == "__main__":
    _demo()
