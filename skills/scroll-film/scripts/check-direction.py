#!/usr/bin/env python3
"""check-direction.py: free storyboard check BEFORE spending credits.

Checks: keyframes = clips + 1, the film's declared vector, that every clip goes in the film's
direction (in, out, left or right) or says it continues it, that the only reversal is declared,
that every clip names something of its arrival keyframe. Details in storyboard.py.

Usage:   python3 check-direction.py film/storyboard.json
Exit codes: 0 = passes (warnings printed), 1 = fix before generating.
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from storyboard import check_storyboard, load_storyboard  # noqa: E402

VERDICT_MARKS = {"ok": "OK ", "continues": "OK ", "mixed": "?  "}


def main() -> int:
    if len(sys.argv) != 2:
        print("Usage: python3 check-direction.py film/storyboard.json")
        return 1
    path = Path(sys.argv[1])
    if not path.is_file():
        print(f"Not found: {path}")
        return 1
    storyboard = load_storyboard(path)
    report = check_storyboard(storyboard)

    print(f"Storyboard {path}: {len(storyboard.get('clips', []))} clips, {len(storyboard.get('keyframes', []))} keyframe")
    print(f"  declared vector: {storyboard.get('vector') or '(NONE)'}")
    print(f"  base direction: {report.base_direction or '(ambiguous)'}")
    if storyboard.get("reversal_at"):
        print(f"  reversal declared at clip: {storyboard['reversal_at']}")
    print()
    for check in report.clip_checks:
        mark = VERDICT_MARKS.get(check.verdict, "NO ")
        detail = f" ({check.detail})" if check.detail else ""
        print(f"  {mark} {check.clip_id:<10} {check.verdict}{detail}")
    if report.warnings:
        print("\nWarnings:")
        for warning in report.warnings:
            print(f"  - {warning}")
    if report.errors:
        print("\nFix before generating (this is the only free check):")
        for error in report.errors:
            print(f"  - {error}")
        return 1
    print("\nPASS: every clip follows the film's vector.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
