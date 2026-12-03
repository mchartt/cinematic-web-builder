#!/usr/bin/env python3
"""prepare-example.py: creates a synthetic film for the engine's example page, for free.

Uses ffmpeg to generate a continuous zoom into a fractal (a real "forward" movement), splits it
into two chained clips, and assembles them with assemble-film.py in desktop (16:9) and mobile
(9:16) variants. To see and test the engine before having a real film.

Usage:  python3 prepare-example.py
Then, from the engine/ folder (the page imports ../index.js, so the server must see the whole engine):
        python3 -m http.server 8765      and open http://localhost:8765/example/
"""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

EXAMPLE_FOLDER = Path(__file__).resolve().parent
ASSEMBLE_SCRIPT = EXAMPLE_FOLDER.parent.parent / "scripts" / "assemble-film.py"
CLIP_SECONDS = 5
VARIANTS = {"desktop": "1280x720", "mobile": "720x1280"}


def run(arguments: list[str]) -> None:
    result = subprocess.run(arguments, capture_output=True, text=True, check=False)
    if result.returncode != 0:
        raise SystemExit(f"Command failed: {' '.join(arguments[:4])}...\n{result.stderr[-500:]}")


def main() -> int:
    work_folder = EXAMPLE_FOLDER / "_work"
    work_folder.mkdir(exist_ok=True)
    for variant, size in VARIANTS.items():
        whole = work_folder / f"whole-{variant}.mp4"
        run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", f"mandelbrot=s={size}:rate=24",
             "-t", str(CLIP_SECONDS * 2), "-pix_fmt", "yuv420p", str(whole)])
        # Two touching clips: the second starts with the last frame of the first, just like
        # a real chain (assemble-film.py drops the duplicate).
        first_clip, second_clip = work_folder / f"c1-{variant}.mp4", work_folder / f"c2-{variant}.mp4"
        run(["ffmpeg", "-y", "-v", "error", "-i", str(whole), "-vf", f"trim=end_frame={CLIP_SECONDS * 24},setpts=PTS-STARTPTS",
             "-pix_fmt", "yuv420p", str(first_clip)])
        run(["ffmpeg", "-y", "-v", "error", "-i", str(whole), "-vf", f"trim=start_frame={CLIP_SECONDS * 24 - 1},setpts=PTS-STARTPTS",
             "-pix_fmt", "yuv420p", str(second_clip)])
        output_folder = EXAMPLE_FOLDER / "film" / variant
        command = [sys.executable, "-I", str(ASSEMBLE_SCRIPT), str(first_clip), str(second_clip),
                   "--output", str(output_folder), "--variant", variant, "--master", str(work_folder / f"master-{variant}.mp4")]
        if variant == "mobile":
            command += ["--compare-with", str(EXAMPLE_FOLDER / "film" / "desktop" / "film.json")]
        result = subprocess.run(command, capture_output=True, text=True, check=False)
        print(result.stdout)
        if result.returncode != 0:
            print(result.stderr)
            return 1
    print("Ready. From the engine/ folder: python3 -m http.server 8765, then open http://localhost:8765/example/")
    return 0


if __name__ == "__main__":
    sys.exit(main())
