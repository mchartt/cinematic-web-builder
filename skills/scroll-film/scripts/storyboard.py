"""storyboard.py: reads and checks the film storyboard (module, not run on its own).

Format of film/storyboard.json:
{
  "name": "vault",
  "aspect": "16:9",                       // 16:9 desktop, 9:16 phone
  "resolution": "1080p",                  // 480p draft, 720p, 1080p final
  "style": "one sentence on the look, added to every keyframe",
  "vector": "the camera only pushes deeper, never pulls back",
  "vector_direction": "in",               // in | out | left | right (if the sentence is not enough)
  "reversal_at": null,                    // id of the clip where the only intended reversal starts
  "keyframes": [ {"id": "kf1", "prompt": "...", "file": "optional: ready-made image"} ],
  "clips":     [ {"id": "c1", "prompt": "...", "duration": 5} ]   // always keyframes - 1
}

The direction check is "free" and must run before spending any credit: it finds the defect no
later check sees, a film with perfect seams where the camera wanders in different directions while
the visitor always scrolls the same way.
"""
from __future__ import annotations

import json
import re
from dataclasses import dataclass, field
from pathlib import Path

# Movement words by family, for English prompts (video model prompts are written in English).
# "Down" counts as "in": in a descent film, going down IS going deeper; "up" counts as "out".
DIRECTION_PATTERNS = {
    "in": r"\b(into|inward|deeper|closer|toward|towards|push(?:ing|es)?\s+(?:in|forward)|forward|"
          r"advanc\w+|approach\w+|descend\w+|descent|down\s+into|enter\w*|falls?|falling|sink\w+|plunge\w*|"
          r"drop(?:s|ping)?\s+(?:down|through)|(?:travel\w*|mov\w+|drift\w*|glid\w+)\s+down\w*|downward|straight\s+down)\b",
    "out": r"\b(outward|away|backward|retreat\w*|withdraw\w*|pull(?:ing|s)?\s+(?:back|out)|recede\w*|rising\s+out|"
           r"exit(?:s|ing)?|lift\w*\s+away|rises?|rising|ascend\w*|climb\w+|upward|(?:travel\w*|mov\w+)\s+up\w*)\b",
    "left": r"\b(?:track\w*|truck\w*|mov\w+|glid\w+|pan\w*|slid\w+|travel\w*|drift\w*|sweep\w*)\s+(?:to\s+the\s+)?left\b|\bleftward\b",
    "right": r"\b(?:track\w*|truck\w*|mov\w+|glid\w+|pan\w*|slid\w+|travel\w*|drift\w*|sweep\w*)\s+(?:to\s+the\s+)?right\b|\brightward\b",
}
OPPOSITE_DIRECTION = {"in": "out", "out": "in", "left": "right", "right": "left"}

# A clip that only says "continue the same movement" inherits the film's direction.
CONTINUATION_PATTERN = r"\b(continu\w+|same\s+(?:move|movement|direction|motion|push|drift|travel|glide)|keeps?\s+(?:moving|going|travel\w*))\b"

# Phrases that contain a direction word but describe no camera movement.
NOISE_PATTERN = re.compile(
    r"out\s+of\s+(frame|focus|the\s+blackness|the\s+dark\w*|view|nowhere)|no\s+(edits?|cuts?|scene\s+changes?)|"
    r"without\s+\w+|light\s+falls|shadows?\s+falls?|right\s+(?:before|after|now|there|here)|"
    r"\b(?:top|bottom|upper|lower)[-\s](?:left|right)\b|on\s+the\s+(?:left|right)\b",
    re.IGNORECASE)

STOPWORDS = {"the", "a", "an", "of", "and", "with", "into", "from", "that", "this", "its", "their", "through",
             "camera", "shot", "slowly", "frame", "light", "same", "continuing", "continues", "toward", "towards"}


@dataclass
class ClipCheck:
    clip_id: str
    directions: list[str]
    verdict: str              # "ok", "continues", "reverses", "wrong direction", "no direction", "mixed"
    detail: str = ""


@dataclass
class StoryboardReport:
    base_direction: str | None
    clip_checks: list[ClipCheck] = field(default_factory=list)
    errors: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)

    @property
    def passes(self) -> bool:
        return not self.errors


def load_storyboard(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def directions_in(text: str) -> list[str]:
    cleaned = NOISE_PATTERN.sub(" ", text.lower())
    return [name for name, pattern in DIRECTION_PATTERNS.items() if re.search(pattern, cleaned, re.IGNORECASE)]


def distinctive_words(text: str) -> set[str]:
    return {word for word in re.findall(r"[a-z]{5,}", text.lower()) if word not in STOPWORDS}


def check_storyboard(storyboard: dict) -> StoryboardReport:
    keyframes = storyboard.get("keyframes", [])
    clips = storyboard.get("clips", [])
    declared = storyboard.get("vector_direction")
    report = StoryboardReport(base_direction=None)

    # 1. Shape: N keyframes and N-1 clips (catches "keyframe descriptions used as movement prompts").
    if not clips:
        report.errors.append("No clips in the storyboard.")
        return report
    if len(keyframes) != len(clips) + 1:
        report.errors.append(f"{len(keyframes)} keyframes and {len(clips)} clips: you need exactly keyframes = clips + 1 "
                             "(each clip goes FROM one keyframe TO the next).")
    if any(str(clip.get("id", "")).startswith("kf") for clip in clips):
        report.errors.append("Some clips have 'kf…' ids: you are probably using keyframe descriptions as "
                             "movement prompts. A clip prompt describes the JOURNEY between two keyframes.")
    durations = [clip.get("duration", 5) for clip in clips]
    if any(not isinstance(duration, int) or not 4 <= duration <= 15 for duration in durations):
        report.errors.append("Every duration must be a whole number of seconds between 4 and 15 (5 recommended).")
    if len(set(durations)) > 1:
        report.warnings.append("Clips have different durations: scroll speed will change from one clip to the next.")

    # 2. The film vector.
    if declared is not None and declared not in OPPOSITE_DIRECTION:
        report.errors.append('vector_direction must be "in", "out", "left" or "right".')
        return report
    vector_text = storyboard.get("vector") or ""
    if not vector_text:
        report.errors.append('Missing "vector": write the film\'s single direction in one sentence before the clips '
                             '(the visitor scrolls one way only, and the camera must agree).')
    found_in_vector = directions_in(vector_text)
    base = declared or (found_in_vector[0] if len(found_in_vector) == 1 else None)
    if base is None and vector_text:
        report.errors.append('The vector sentence is ambiguous: add "vector_direction": "in", "out", "left" or "right".')
    report.base_direction = base

    reversal_id = storyboard.get("reversal_at")
    clip_ids = [str(clip.get("id", f"#{index + 1}")) for index, clip in enumerate(clips)]
    reversal_index = clip_ids.index(reversal_id) if reversal_id in clip_ids else None
    if reversal_id and reversal_index is None:
        report.errors.append(f"reversal_at '{reversal_id}' matches no clip.")

    # 3. Each clip.
    for index, clip in enumerate(clips):
        prompt = clip.get("prompt") or ""
        found = directions_in(prompt)
        if base is None:
            report.clip_checks.append(ClipCheck(clip_ids[index], found, "ok" if found else "no direction"))
            continue
        expected = base if reversal_index is None or index < reversal_index else OPPOSITE_DIRECTION[base]
        opposite = OPPOSITE_DIRECTION[expected]
        if expected in found and opposite in found:
            check = ClipCheck(clip_ids[index], found, "reverses", "contains both the expected direction and its opposite")
        elif opposite in found:
            check = ClipCheck(clip_ids[index], found, "wrong direction", f"expected {expected}, found {opposite}")
        elif expected in found:
            others = [direction for direction in found if direction not in (expected, opposite)]
            check = ClipCheck(clip_ids[index], found, "mixed" if others else "ok",
                              f"also combines {', '.join(others)}" if others else "")
        elif re.search(CONTINUATION_PATTERN, prompt, re.IGNORECASE):
            check = ClipCheck(clip_ids[index], found, "continues", f"continues the film movement ({expected})")
        else:
            check = ClipCheck(clip_ids[index], found, "no direction",
                              "say how the clip CONTINUES the previous one, not only what it contains")
        report.clip_checks.append(check)
        if check.verdict in ("reverses", "wrong direction", "no direction"):
            report.errors.append(f"Clip {check.clip_id}: {check.verdict} ({check.detail}).")
        elif check.verdict == "mixed":
            report.warnings.append(f"Clip {check.clip_id}: {check.detail}; fine if it is an intended compound move.")

        # 4. Destination words: the clip must name something that appears in the arrival keyframe.
        if index + 1 < len(keyframes):
            arrival_only = (distinctive_words(keyframes[index + 1].get("prompt", ""))
                            - distinctive_words(keyframes[index].get("prompt", "")))
            if arrival_only and not (arrival_only & distinctive_words(prompt)):
                report.warnings.append(f"Clip {clip_ids[index]}: names nothing from the arrival keyframe "
                                       f"({', '.join(sorted(arrival_only)[:4])}…): it may stall or cut.")
    return report
