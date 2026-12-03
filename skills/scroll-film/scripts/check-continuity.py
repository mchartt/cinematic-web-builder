#!/usr/bin/env python3
"""check-continuity.py: proves that a clip (or the whole film) is ONE continuous movement.

Why seams are not enough: when chaining clips, each one starts on the previous clip's last frame,
so seams match by construction. What escapes is the MIDDLE of each clip, where the model may "cut"
(teleport) or freeze.

Why a fixed SSIM threshold is not enough: a fast, perfect move changes most of the image and
scores ~0.5; a cut between two similar images may score high. What marks a cut is the LOCAL shape
of the curve:
  - smooth movement -> values consistent with neighbours, even if low
  - cut             -> sudden drop below the local median
  - freeze          -> ~1.0: the camera stopped, a dead scroll zone

Usage:
  python3 check-continuity.py <clip.mp4 | master.mp4 | frames-folder> [--every 4]

Run on EVERY freshly downloaded clip (generate-film.py does it by itself): a cut is found before
paying for the next clip.
Exit codes: 0 = one continuous movement, 1 = cuts or freezes: do not build on this clip.
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from film_tools import analyze_continuity, load_film_config, require_ffmpeg, ssim_along_sequence  # noqa: E402


def check_continuity(source: Path, frames_apart: int) -> dict:
    if source.is_dir():
        frames = sorted(source.glob("f_*.jpg"))
        if len(frames) < 4:
            raise SystemExit(f"Too few frames in {source}")
        digits = len(frames[0].stem.split("_")[1])
        pattern = str(source / f"f_%0{digits}d.jpg")
        scores = ssim_along_sequence(pattern, frames_apart, input_frame_rate=load_film_config()["frames"]["fps"])
    else:
        scores = ssim_along_sequence(str(source), frames_apart)
    return analyze_continuity(scores)


def main() -> int:
    parser = argparse.ArgumentParser(description="Checks that a clip is one continuous movement.")
    parser.add_argument("sorgente", type=Path)
    parser.add_argument("--every", "--ogni", dest="ogni", type=int, default=load_film_config()["continuity"]["sampleEveryFrames"],
                        help="Compare one frame every N")
    parser.add_argument("--json", action="store_true", help="Print the result as JSON")
    arguments = parser.parse_args()
    require_ffmpeg()
    if not arguments.sorgente.exists():
        print(f"Not found: {arguments.sorgente}")
        return 1
    if arguments.ogni < 1:
        print("--every must be a positive integer")
        return 1

    report = check_continuity(arguments.sorgente, arguments.ogni)
    if arguments.json:
        print(json.dumps(report))
        return 0 if report["passes"] else 1

    print(f"Continuity of {arguments.sorgente}: {report['pairs']} comparisons, median SSIM {report['median']}")
    print("  (the absolute value is not the test: the local shape of the curve is)")
    for cut in report["cuts"][:6]:
        print(f"  CUT at pair {cut['pair']}: {cut['ssim']} against local median {cut['localMedian']}")
    for frozen in report["frozen"][:6]:
        print(f"  FREEZE at pair {frozen['pair']}: {frozen['ssim']}")
    if report["pairs"] < 3:
        print("FAIL: too few comparisons to judge. A check that passes without measuring is worse than no check.")
        return 1
    if report["passes"]:
        print("PASS: one continuous movement.")
        return 0
    print("FAIL: do not build on this footage.")
    print("The cause is almost always the storyboard: a clip that changes place, scale and light together")
    print("teleports. Shorten the move, add an intermediate keyframe (one more clip)")
    print("and fix BOTH ends of the clip.")
    return 1


if __name__ == "__main__":
    sys.exit(main())
