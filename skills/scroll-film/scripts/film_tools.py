"""film_tools.py: helpers shared by the scroll-film scripts (module, not run on its own).

- reads the single configuration (../film-config.json);
- computes SSIM between two images and along a video with ffmpeg;
- extracts a clip's first and last frame;
- reads a video's properties with ffprobe.

Needs ffmpeg and ffprobe. No model, no network.
"""
from __future__ import annotations

import json
import re
import shutil
import subprocess
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

CONFIG_PATH = Path(__file__).resolve().parent.parent / "film-config.json"
SSIM_ALL_PATTERN = re.compile(r"All:([0-9.]+)")


@lru_cache(maxsize=1)
def load_film_config() -> dict:
    return json.loads(CONFIG_PATH.read_text(encoding="utf-8"))


def require_ffmpeg() -> None:
    for program in ("ffmpeg", "ffprobe"):
        if shutil.which(program) is None:
            raise SystemExit(f"{program} is missing. On Mac: brew install ffmpeg. On Ubuntu: sudo apt install ffmpeg. On Windows: winget install ffmpeg.")


def run_command(arguments: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(arguments, capture_output=True, text=True, check=False)


# ---------------------------------------------------------------------------------------------
# SSIM
# ---------------------------------------------------------------------------------------------

def ssim_between_images(first_image: Path, second_image: Path) -> float:
    """Overall SSIM between two images (the second is scaled to the size of the first)."""
    result = run_command([
        "ffmpeg", "-hide_banner", "-i", str(first_image), "-i", str(second_image),
        "-filter_complex", "[1][0]scale2ref[second][first];[first][second]ssim", "-f", "null", "-",
    ])
    match = SSIM_ALL_PATTERN.search(result.stderr)
    if not match:
        raise RuntimeError(f"SSIM cannot be computed between {first_image} and {second_image}:\n{result.stderr[-400:]}")
    return float(match.group(1))


def ssim_along_sequence(video_or_pattern: str, frames_apart: int, analysis_width: int = 320,
                        input_frame_rate: int | None = None) -> list[float]:
    """SSIM between each frame and the one `frames_apart` later, in a single ffmpeg pass.

    video_or_pattern can be a video file (clip.mp4) or an image sequence (folder/f_%04d.jpg,
    which needs input_frame_rate). Returns one value every `frames_apart` frames: the sampling
    used by the continuity check.
    """
    input_arguments = ["-i", video_or_pattern]
    if input_frame_rate:
        input_arguments = ["-framerate", str(input_frame_rate), "-i", video_or_pattern]
    filter_graph = (
        f"[0:v]scale={analysis_width}:-2,split[original][copy];"
        f"[copy]trim=start_frame={frames_apart},setpts=PTS-STARTPTS[shifted];"
        "[original][shifted]ssim=stats_file=-"
    )
    result = run_command(["ffmpeg", "-hide_banner", "-nostats", *input_arguments,
                          "-filter_complex", filter_graph, "-f", "null", "-"])
    per_frame_scores = [float(match.group(1)) for match in SSIM_ALL_PATTERN.finditer(result.stdout)]
    if not per_frame_scores:
        raise RuntimeError(f"No SSIM value from {video_or_pattern}:\n{result.stderr[-400:]}")
    return per_frame_scores[::frames_apart]


# ---------------------------------------------------------------------------------------------
# Frames and video information
# ---------------------------------------------------------------------------------------------

def extract_first_frame(video_path: Path, output_image: Path) -> Path:
    output_image.parent.mkdir(parents=True, exist_ok=True)
    result = run_command(["ffmpeg", "-y", "-v", "error", "-i", str(video_path),
                          "-vf", "select=eq(n\\,0)", "-frames:v", "1", "-update", "1", str(output_image)])
    if result.returncode != 0 or not output_image.is_file():
        raise RuntimeError(f"First frame not extracted from {video_path}: {result.stderr[-300:]}")
    return output_image


def extract_last_frame(video_path: Path, output_image: Path) -> Path:
    """The clip's REAL last frame: the actual pixels, never the similar-looking keyframe."""
    output_image.parent.mkdir(parents=True, exist_ok=True)
    result = run_command(["ffmpeg", "-y", "-v", "error", "-sseof", "-0.25", "-i", str(video_path),
                          "-update", "1", "-q:v", "1", str(output_image)])
    if result.returncode != 0 or not output_image.is_file():
        raise RuntimeError(f"Last frame not extracted from {video_path}: {result.stderr[-300:]}")
    return output_image


def side_by_side_image(first_image: Path, second_image: Path, output_image: Path) -> Path:
    run_command(["ffmpeg", "-y", "-v", "error", "-i", str(first_image), "-i", str(second_image),
                 "-filter_complex", "[1][0]scale2ref[second][first];[first][second]hstack", str(output_image)])
    return output_image


@dataclass(frozen=True)
class VideoInfo:
    width: int
    height: int
    frame_rate: float
    frame_count: int
    duration_seconds: float


def read_video_info(video_path: Path) -> VideoInfo:
    result = run_command(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_frames",
                          "-show_entries", "stream=width,height,r_frame_rate,nb_read_frames:format=duration",
                          "-of", "json", str(video_path)])
    if result.returncode != 0:
        raise RuntimeError(f"Cannot read {video_path}: {result.stderr[-300:]}")
    data = json.loads(result.stdout)
    stream = data["streams"][0]
    numerator, denominator = (int(part) for part in stream["r_frame_rate"].split("/"))
    return VideoInfo(width=int(stream["width"]), height=int(stream["height"]),
                     frame_rate=numerator / denominator if denominator else 0.0,
                     frame_count=int(stream.get("nb_read_frames", 0)),
                     duration_seconds=float(data["format"].get("duration", 0.0)))


# ---------------------------------------------------------------------------------------------
# Shared verdicts
# ---------------------------------------------------------------------------------------------

JUNCTION_PASSES = "passes"
JUNCTION_NEEDS_REVIEW = "look at it"
JUNCTION_LIKELY_CUT = "probable cut"


def classify_junction(ssim_score: float) -> str:
    thresholds = load_film_config()["junction"]
    if ssim_score >= thresholds["passSsim"]:
        return JUNCTION_PASSES
    if ssim_score >= thresholds["reviewSsim"]:
        return JUNCTION_NEEDS_REVIEW
    return JUNCTION_LIKELY_CUT


def median(values: list[float]) -> float:
    ordered = sorted(values)
    middle = len(ordered) // 2
    return ordered[middle] if len(ordered) % 2 else (ordered[middle - 1] + ordered[middle]) / 2


def analyze_continuity(scores: list[float]) -> dict:
    """Cuts and freezes in a series of sampled SSIM values (see check-continuity.py for why)."""
    settings = load_film_config()["continuity"]
    window = settings["localWindowPairs"]
    cuts, frozen = [], []
    for index, score in enumerate(scores):
        neighbours = scores[max(0, index - window): index + window + 1]
        local_median = median(neighbours)
        falls_below_ratio = score < settings["cutRatioToLocalMedian"] * local_median
        falls_by_absolute_drop = local_median - score > settings["cutAbsoluteDrop"]
        if falls_below_ratio or falls_by_absolute_drop:
            cuts.append({"pair": index, "ssim": round(score, 3), "localMedian": round(local_median, 3)})
        if score > settings["frozenSsim"]:
            frozen.append({"pair": index, "ssim": round(score, 4)})
    return {
        "pairs": len(scores),
        "median": round(median(scores), 3) if scores else None,
        "cuts": cuts,
        "frozen": frozen,
        "passes": not cuts and len(frozen) <= settings["maxFrozenPairs"] and len(scores) >= 3,
    }
