#!/usr/bin/env python3
"""assemble-film.py: joins the chained clips into one film and prepares the frames for the site.

What it does, in order:
 1. checks the clips exist and normalises them (same size and frame rate as the first);
 2. joins them dropping the first frame of every clip from the second on (it duplicates the
    previous clip's last frame) and encodes the master with -fps_mode vfr (a constant rate would
    pad duplicate frames at seams: frozen scroll zones);
 3. trims the start if asked (generated films often open on a still shot);
 4. extracts EVERY frame at native rate (never decimate: half the frames = half the smoothness)
    at the given width;
 5. samples the colour of the last frame's bottom edge (the section after the film starts from
    that colour, so the passage is invisible);
 6. writes film.json next to the frames: the site engine reads it by itself (frame count, rate,
    sizes, seam colour). No FRAME_COUNT to update by hand.

Usage:
  python3 assemble-film.py --output site/public/film/desktop --variant desktop c1.mp4 c2.mp4 c3.mp4 ...
      [--width 1280] [--quality 6] [--trim-start 1.5] [--compare-with site/public/film/mobile/film.json]
(v2 Italian options still work.)

For the vertical phone film re-run with --variant mobile and the 9:16 clips.
Exit codes: 0 = done, 1 = error.
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from film_tools import load_film_config, read_video_info, require_ffmpeg, run_command  # noqa: E402

FRAME_FILE_PREFIX = "f_"
FRAME_INDEX_DIGITS = 4
SEAM_STRIP_HEIGHT_RATIO = 0.12
DURATION_MISMATCH_TOLERANCE_SECONDS = 0.25


def build_concat_filter(clip_count: int, width: int, height: int, frame_rate: float) -> str:
    parts = []
    for index in range(clip_count):
        normalize = f"scale={width}:{height}:flags=lanczos,fps={frame_rate:g},setsar=1"
        drop_duplicate_first_frame = "select='gte(n\\,1)'," if index > 0 else ""
        parts.append(f"[{index}:v]{normalize},{drop_duplicate_first_frame}setpts=PTS-STARTPTS[clip{index}]")
    inputs = "".join(f"[clip{index}]" for index in range(clip_count))
    return ";".join(parts) + f";{inputs}concat=n={clip_count}:v=1:a=0[film]"


def sample_seam_color(image_path: Path) -> str | None:
    crop = f"crop=iw:ih*{SEAM_STRIP_HEIGHT_RATIO}:0:ih*{1 - SEAM_STRIP_HEIGHT_RATIO},scale=1:1"
    import subprocess
    result = subprocess.run(["ffmpeg", "-v", "error", "-i", str(image_path), "-vf", crop, "-frames:v", "1",
                             "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=False)
    if result.returncode != 0 or len(result.stdout) < 3:
        return None
    red, green, blue = result.stdout[:3]
    return f"#{red:02x}{green:02x}{blue:02x}"


def main() -> int:
    config = load_film_config()["frames"]
    parser = argparse.ArgumentParser(description="Joins clips and prepares the site frames.")
    parser.add_argument("clip", nargs="+", type=Path, help="Clips in order (at least 1)")
    parser.add_argument("--output", "--uscita", dest="uscita", required=True, type=Path, help="Folder of published frames")
    parser.add_argument("--variant", "--variante", dest="variante", default="desktop", choices=["desktop", "mobile"])
    parser.add_argument("--width", "--larghezza", dest="larghezza", type=int, help="Frame width in pixels")
    parser.add_argument("--quality", "--qualita", dest="qualita", type=int, default=config["jpegQuality"], help="ffmpeg JPEG quality (2 best, 31 worst)")
    parser.add_argument("--trim-start", "--taglia-inizio", dest="taglia_inizio", type=float, default=0.0, help="Seconds to trim from the start")
    parser.add_argument("--master", type=Path, help="Where to save the joined film (default: film/master-<variant>.mp4)")
    parser.add_argument("--compare-with", "--confronta-con", dest="confronta_con", type=Path, help="film.json of the other variant, to check duration")
    arguments = parser.parse_args()
    require_ffmpeg()

    missing = [str(clip) for clip in arguments.clip if not clip.is_file()]
    if missing:
        print("Missing clips:\n  " + "\n  ".join(missing))
        return 1
    if not 2 <= arguments.qualita <= 31:
        print("--quality must be between 2 and 31")
        return 1

    clip_infos = [read_video_info(clip) for clip in arguments.clip]
    reference = clip_infos[0]
    differing = [str(clip) for clips, info in zip(arguments.clip, clip_infos)
                 if (info.width, info.height) != (reference.width, reference.height)
                 or abs(info.frame_rate - reference.frame_rate) > 0.01]
    if differing:
        print(f"Note: these clips differ in size or frame rate from the first ({reference.width}x{reference.height}, "
              f"{reference.frame_rate:g} fps) and are being normalised: {', '.join(differing)}")
        print("If one is a low-resolution draft, regenerate it at final quality before delivery.")

    master_path = arguments.master or Path("film") / f"master-{arguments.variante}.mp4"
    master_path.parent.mkdir(parents=True, exist_ok=True)
    input_arguments = [part for clip in arguments.clip for part in ("-i", str(clip))]
    concat_filter = build_concat_filter(len(arguments.clip), reference.width, reference.height, reference.frame_rate)
    result = run_command(["ffmpeg", "-y", "-v", "error", *input_arguments, "-filter_complex", concat_filter,
                          "-map", "[film]", "-fps_mode", "vfr", "-c:v", "libx264", "-crf", "16",
                          "-preset", "slow", "-pix_fmt", "yuv420p", str(master_path)])
    if result.returncode != 0:
        print(f"Join failed:\n{result.stderr[-600:]}")
        return 1
    master_info = read_video_info(master_path)
    print(f"Master: {master_path} ({master_info.width}x{master_info.height}, {master_info.frame_count} frames, "
          f"{master_info.duration_seconds:.2f} s)")

    frame_width = arguments.larghezza or (config["mobileWidth"] if arguments.variante == "mobile" else config["desktopWidth"])
    arguments.uscita.mkdir(parents=True, exist_ok=True)
    for old_frame in arguments.uscita.glob(f"{FRAME_FILE_PREFIX}*.jpg"):
        old_frame.unlink()
    trim_arguments = ["-ss", f"{arguments.taglia_inizio:.3f}"] if arguments.taglia_inizio > 0 else []
    frame_pattern = arguments.uscita / f"{FRAME_FILE_PREFIX}%0{FRAME_INDEX_DIGITS}d.jpg"
    result = run_command(["ffmpeg", "-y", "-v", "error", *trim_arguments, "-i", str(master_path),
                          "-vf", f"scale={frame_width}:-2:flags=lanczos", "-fps_mode", "passthrough",
                          "-q:v", str(arguments.qualita), str(frame_pattern)])
    frames = sorted(arguments.uscita.glob(f"{FRAME_FILE_PREFIX}*.jpg"))
    if result.returncode != 0 or not frames:
        print(f"Frame extraction failed:\n{result.stderr[-600:]}")
        return 1

    from PIL import Image
    with Image.open(frames[0]) as first_frame:
        frame_size = first_frame.size
    total_megabytes = sum(frame.stat().st_size for frame in frames) / 1_048_576
    seam_color = sample_seam_color(frames[-1])
    film_info = {
        "schemaVersion": 1,
        "variant": arguments.variante,
        "frameCount": len(frames),
        "fps": round(reference.frame_rate, 3),
        "durationSeconds": round(len(frames) / reference.frame_rate, 3),
        "frameWidth": frame_size[0],
        "frameHeight": frame_size[1],
        "framePrefix": FRAME_FILE_PREFIX,
        "frameIndexDigits": FRAME_INDEX_DIGITS,
        "firstFrameIndex": 1,
        "frameExtension": "jpg",
        "seamColor": seam_color,
        "trimmedStartSeconds": arguments.taglia_inizio,
        "totalMegabytes": round(total_megabytes, 1),
        "sourceClips": [clip.name for clip in arguments.clip],
    }
    (arguments.uscita / "film.json").write_text(json.dumps(film_info, indent=2) + "\n", encoding="utf-8")

    print(f"Frames: {len(frames)} da {frame_size[0]}x{frame_size[1]} px, {total_megabytes:.1f} MB in {arguments.uscita}")
    print(f"Seam colour (bottom edge of the last frame): {seam_color or 'not sampled: check by hand'}")
    print(f"Wrote {arguments.uscita / 'film.json'}: the engine reads it by itself.")

    if arguments.confronta_con:
        if not arguments.confronta_con.is_file():
            print(f"Warning: not found {arguments.confronta_con} for the comparison.")
        else:
            other = json.loads(arguments.confronta_con.read_text(encoding="utf-8"))
            difference = abs(other["durationSeconds"] - film_info["durationSeconds"])
            if difference > DURATION_MISMATCH_TOLERANCE_SECONDS:
                print(f"Warning: variant {other['variant']} lasts {other['durationSeconds']} s, this one "
                      f"{film_info['durationSeconds']} s. The engine maps both to the same scroll, so the same point "
                      "of the page will show different moments of the journey: use the same start trim for both.")
            else:
                print(f"Duration consistent with variant {other['variant']}.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
