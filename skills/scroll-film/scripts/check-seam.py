#!/usr/bin/env python3
"""check-seam.py: measures the seam between two consecutive clips.

Compares the REAL LAST frame of the previous clip with the FIRST of the next. Accepts images
(.png/.jpg) or the clips (.mp4) directly: then it extracts the right frames. Also creates a
side-by-side image to look at.

Usage:
  python3 check-seam.py <previous-clip.mp4|last.png> <next-clip.mp4|first.png> [--side-by-side seam.jpg]

Verdicts (thresholds in ../film-config.json):
  passes          (exit 0)  the seam is invisible
  look at it      (exit 2)  look at the side-by-side and the seam in motion
  probable cut    (exit 1)  almost always regenerate; exception: chaotic textures
                            (clouds, sparks, water) that lower SSIM while continuous
"""
from __future__ import annotations

import argparse
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from film_tools import (JUNCTION_LIKELY_CUT, JUNCTION_PASSES, classify_junction, extract_first_frame,  # noqa: E402
                        extract_last_frame, require_ffmpeg, side_by_side_image, ssim_between_images)

VIDEO_SUFFIXES = {".mp4", ".mov", ".webm", ".mkv"}


def as_image(path: Path, take_last: bool, scratch_folder: Path) -> Path:
    if path.suffix.lower() not in VIDEO_SUFFIXES:
        return path
    target = scratch_folder / f"{path.stem}-{'last' if take_last else 'first'}.png"
    return extract_last_frame(path, target) if take_last else extract_first_frame(path, target)


def main() -> int:
    parser = argparse.ArgumentParser(description="Measures the seam between two clips.")
    parser.add_argument("precedente", type=Path)
    parser.add_argument("successiva", type=Path)
    parser.add_argument("--side-by-side", "--affiancata", dest="affiancata", type=Path, help="Where to save the side-by-side image")
    arguments = parser.parse_args()
    require_ffmpeg()
    for path in (arguments.precedente, arguments.successiva):
        if not path.is_file():
            print(f"Not found: {path}")
            return 1

    with tempfile.TemporaryDirectory() as scratch:
        scratch_folder = Path(scratch)
        previous_last = as_image(arguments.precedente, take_last=True, scratch_folder=scratch_folder)
        next_first = as_image(arguments.successiva, take_last=False, scratch_folder=scratch_folder)
        score = ssim_between_images(previous_last, next_first)
        verdict = classify_junction(score)
        comparison_path = arguments.affiancata or arguments.successiva.with_name(f"{arguments.successiva.stem}-giuntura.jpg")
        side_by_side_image(previous_last, next_first, comparison_path)

    print(f"Seam SSIM: {score:.3f}  ->  {verdict}")
    print(f"Side-by-side to look at: {comparison_path}")
    if verdict == JUNCTION_PASSES:
        return 0
    if verdict == JUNCTION_LIKELY_CUT:
        print("Probable cut. If horizon, objects or colours change in the side-by-side: regenerate the clip with")
        print("'Continue the exact same shot from the reference frame, identical framing, identical colour grade.'")
        print("If it is only a chaotic texture (clouds, sparks, water) with the same scene: it can be accepted.")
        return 1
    print("To look at: compare the side-by-side and watch the seam in motion before going on.")
    return 2


if __name__ == "__main__":
    sys.exit(main())
