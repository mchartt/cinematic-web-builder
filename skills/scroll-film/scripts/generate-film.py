#!/usr/bin/env python3
"""generate-film.py: generates a cinematic site's film, clip after clip, as a chain.

The chain contract (same for every engine):
  keyframe 1 ──clip 1──> keyframe 2 ──clip 2──> keyframe 3 ...
  - clip 1 starts on keyframe 1;
  - every following clip starts on the REAL LAST FRAME of the previous clip (extracted with
    ffmpeg), never the similar keyframe;
  - every clip's end is fixed to the next keyframe (both ends, always);
  - clips are generated one after another, never in parallel;
  - keyframes are a chain too: each is generated with the previous as reference, so palette,
    light and scale are inherited.

After EVERY clip, free and before paying for the next:
  - continuity check of the clip (cuts or freezes in the middle);
  - seam check with the previous clip.
If something fails, the script stops and says what to look at.

Strategy pattern: video engines are interchangeable classes (VideoEngine).
  fal            Seedance 2.0 image-to-video on fal.ai (key FAL_KEY) - reference
  higgsfield-cli Seedance 2.0 through Higgsfield's CLI (already authenticated)
  local-test     cross-fade between the two ends made with ffmpeg: free, to test the flow
(With Claude's Higgsfield connector the same contract is followed by hand: see SKILL.md.)

Safe resume: every submitted job id is saved AT ONCE in film/jobs.json (v2: film/lavori.json). If
the script stops after paying, on restart it resumes that job instead of paying for another.

Usage:
  python3 generate-film.py film/storyboard.json --engine fal                  # quote only
  python3 generate-film.py film/storyboard.json --engine fal --confirm        # really generate
  python3 generate-film.py film/storyboard.json --engine fal --confirm --redo c3
  python3 generate-film.py film/storyboard.json --engine fal --confirm --accept-seam c3

Options: --resolution (overrides the storyboard), --keyframe-provider openai|fal|local-test.
(v2 Italian options still work.)
Exit codes: 0 = finished or quote shown, 1 = error, 2 = stopped: a human look is needed.
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import os
import re
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

SCRIPTS_FOLDER = Path(__file__).resolve().parent
SHARED_SCRIPTS_FOLDER = SCRIPTS_FOLDER.parent.parent.parent / "shared" / "scripts"
sys.path.insert(0, str(SCRIPTS_FOLDER))
sys.path.insert(0, str(SHARED_SCRIPTS_FOLDER))

from film_tools import (JUNCTION_LIKELY_CUT, JUNCTION_PASSES, analyze_continuity, classify_junction,  # noqa: E402
                        extract_first_frame, extract_last_frame, load_film_config, read_video_info,
                        require_ffmpeg, run_command, side_by_side_image, ssim_along_sequence, ssim_between_images)
from project import read_secret  # noqa: E402
from storyboard import check_storyboard, load_storyboard  # noqa: E402

BROWSER_USER_AGENT = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"
UPLOAD_MAX_SIDE_PIXELS = 1080
POLL_INTERVAL_SECONDS = 5
MAX_WAIT_SECONDS = 20 * 60

# Size of each resolution per aspect ratio (used by the local test and by the price estimate).
RESOLUTION_SIZES = {
    "16:9": {"480p": (854, 480), "720p": (1280, 720), "1080p": (1920, 1080)},
    "9:16": {"480p": (480, 854), "720p": (720, 1280), "1080p": (1080, 1920)},
    "1:1": {"480p": (480, 480), "720p": (720, 720), "1080p": (1080, 1080)},
}


def load_image_generator():
    """Imports generate-image.py (the hyphen in the name prevents a normal import)."""
    spec = importlib.util.spec_from_file_location("generate_image", SHARED_SCRIPTS_FOLDER / "generate-image.py")
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module          # must be registered before running it (@dataclass needs it)
    spec.loader.exec_module(module)
    return module


# =============================================================================================
# Video engines (Strategy pattern): same interface, different implementations
# =============================================================================================

class VideoEngine:
    name = "abstract"
    is_paid = True
    secret_name: str | None = None

    def price_per_second_usd(self, resolution: str, aspect: str) -> float | None:
        return None

    def submit(self, start_image: Path, end_image: Path, prompt: str, duration: int,
               resolution: str, aspect: str, output_path: Path) -> str:
        """Submits the job and returns its id at once (to be saved before waiting)."""
        raise NotImplementedError

    def wait_for_video(self, job_id: str, output_path: Path) -> None:
        """Waits for job `job_id` and saves the video to output_path. Also used to resume."""
        raise NotImplementedError


class FalSeedanceEngine(VideoEngine):
    name = "fal"
    secret_name = "FAL_KEY"
    endpoint = "bytedance/seedance-2.0/image-to-video"
    # Prices checked on 2026-11-03 on the model page (720p and 1080p). Other resolutions use the
    # token formula from the same page: (width x height x duration x 24) / 1024 tokens,
    # at $0.014 per 1000 tokens.
    known_price_per_second = {"720p": 0.3034, "1080p": 0.682}
    price_per_thousand_tokens = 0.014

    def price_per_second_usd(self, resolution: str, aspect: str) -> float | None:
        if resolution in self.known_price_per_second:
            return self.known_price_per_second[resolution]
        size = RESOLUTION_SIZES.get(aspect, {}).get(resolution)
        if not size:
            return None
        tokens_per_second = size[0] * size[1] * 24 / 1024
        return round(tokens_per_second / 1000 * self.price_per_thousand_tokens, 4)

    def _client(self):
        try:
            import fal_client
        except ImportError as error:
            raise RuntimeError("fal client missing: pip install fal-client") from error
        return fal_client

    def submit(self, start_image, end_image, prompt, duration, resolution, aspect, output_path) -> str:
        fal_client = self._client()
        handle = fal_client.submit(self.endpoint, arguments={
            "prompt": prompt,
            "image_url": fal_client.upload_file(start_image),
            "end_image_url": fal_client.upload_file(end_image),
            "duration": str(duration),
            "resolution": resolution,
            "aspect_ratio": aspect,
            "generate_audio": False,     # on by default on fal: we always turn it off
        })
        return handle.request_id

    def wait_for_video(self, job_id: str, output_path: Path) -> None:
        fal_client = self._client()
        deadline = time.monotonic() + MAX_WAIT_SECONDS
        while time.monotonic() < deadline:
            status = fal_client.status(self.endpoint, job_id)
            if isinstance(status, fal_client.Completed):
                break
            time.sleep(POLL_INTERVAL_SECONDS)
        else:
            raise TimeoutError(f"Job {job_id} did not finish in {MAX_WAIT_SECONDS // 60} minutes: "
                               "run again later: it will be resumed without paying again.")
        result = fal_client.result(self.endpoint, job_id)
        download_file(result["video"]["url"], output_path)


class HiggsfieldCliEngine(VideoEngine):
    """Higgsfield command-line calls, as used in the field by the old chain-step.sh."""

    name = "higgsfield-cli"
    secret_name = None   # the command line uses the session from "higgsfield login"
    model = "seedance_2_0"
    job_id_pattern = re.compile(r"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}")
    video_url_pattern = re.compile(r"https://[^\"\s]+\.mp4[^\"\s]*")

    def submit(self, start_image, end_image, prompt, duration, resolution, aspect, output_path) -> str:
        # "fast" mode never turns on by itself: it is only for declared drafts (480p).
        mode = "fast" if resolution == "480p" else "std"
        result = subprocess.run(["higgsfield", "generate", "create", self.model, "--prompt", prompt,
                                 "--start-image", str(start_image), "--end-image", str(end_image),
                                 "--duration", str(duration), "--resolution", resolution, "--mode", mode,
                                 "--generate-audio", "false", "--json"],
                                capture_output=True, text=True, check=False)
        match = self.job_id_pattern.search(result.stdout + result.stderr)
        if not match:
            raise RuntimeError("No job id in Higgsfield's response (I do not guess from the job list: "
                               f"it could belong to another project). End of the response:\n{(result.stdout + result.stderr)[-400:]}")
        return match.group(0)

    def wait_for_video(self, job_id: str, output_path: Path) -> None:
        result = subprocess.run(["higgsfield", "generate", "wait", job_id, "--timeout", "20m", "--interval", "5s", "--json"],
                                capture_output=True, text=True, check=False)
        urls = self.video_url_pattern.findall(result.stdout + result.stderr)
        if not urls:
            raise RuntimeError(f"No video for job {job_id}. Tail:\n{(result.stdout + result.stderr)[-400:]}")
        download_file(urls[-1], output_path)


class LocalPreviewEngine(VideoEngine):
    """Cross-fade with a slight zoom between the two ends: free, to test the chain and the site."""

    name = "local-test"
    is_paid = False

    def submit(self, start_image, end_image, prompt, duration, resolution, aspect, output_path) -> str:
        width, height = RESOLUTION_SIZES[aspect]["720p" if resolution == "1080p" else resolution]
        fit = f"scale={width}:{height}:force_original_aspect_ratio=increase,crop={width}:{height},setsar=1,fps=24,format=yuv420p"
        fade_seconds = max(0.5, duration - 0.5)
        frame_total = duration * 24
        # Simulated forward push: progressive zoom up to 25%, so the test has real movement.
        push_in = (f"zoompan=z='1+0.25*on/{frame_total}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
                   f":d=1:s={width}x{height}:fps=24")
        filter_graph = (f"[0:v]{fit}[start];[1:v]{fit}[end];"
                        f"[start][end]xfade=transition=fade:duration={fade_seconds}:offset=0.25,"
                        f"trim=duration={duration},{push_in},format=yuv420p[film]")
        result = run_command(["ffmpeg", "-y", "-v", "error", "-loop", "1", "-t", str(duration), "-i", str(start_image),
                              "-loop", "1", "-t", str(duration), "-i", str(end_image), "-filter_complex", filter_graph,
                              "-map", "[film]", "-c:v", "libx264", "-pix_fmt", "yuv420p", str(output_path)])
        if result.returncode != 0:
            raise RuntimeError(f"Local test failed: {result.stderr[-400:]}")
        return f"local-{output_path.stem}"

    def wait_for_video(self, job_id: str, output_path: Path) -> None:
        if not output_path.is_file():
            raise RuntimeError("The test clip does not exist: re-run the script.")


ENGINES: dict[str, VideoEngine] = {engine.name: engine for engine in
                                   (FalSeedanceEngine(), HiggsfieldCliEngine(), LocalPreviewEngine())}


# =============================================================================================
# Utilities
# =============================================================================================

def download_file(url: str, output_path: Path) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    request = urllib.request.Request(url, headers={"User-Agent": BROWSER_USER_AGENT})
    with urllib.request.urlopen(request, timeout=600) as response:
        output_path.write_bytes(response.read())


def downscaled_for_upload(image_path: Path, output_path: Path) -> Path:
    """Extracted frames are large local files: a JPEG with a 1080 px longest side for upload."""
    from PIL import Image
    with Image.open(image_path) as image:
        image = image.convert("RGB")
        image.thumbnail((UPLOAD_MAX_SIDE_PIXELS, UPLOAD_MAX_SIDE_PIXELS))
        image.save(output_path, "JPEG", quality=92)
    return output_path


class JobLedger:
    """film/jobs.json (v2: film/lavori.json): record of paid jobs, so the same clip is never paid twice."""

    def __init__(self, path: Path):
        self.path = path
        self.data = json.loads(path.read_text(encoding="utf-8")) if path.is_file() else {"keyframes": {}, "clips": {}}

    def save(self) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.path.write_text(json.dumps(self.data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    def clip(self, clip_id: str) -> dict:
        return self.data["clips"].setdefault(clip_id, {})

    def forget_clip(self, clip_id: str) -> None:
        self.data["clips"].pop(clip_id, None)
        self.save()


# =============================================================================================
# The phases
# =============================================================================================

def keyframes_to_generate(storyboard: dict, folders: dict) -> list[dict]:
    """Keyframes with no file supplied by the person and not generated yet."""
    return [keyframe for keyframe in storyboard["keyframes"]
            if not keyframe.get("file") and not (folders["keyframes"] / f"{keyframe['id']}.png").is_file()]


def clips_to_generate(storyboard: dict, folders: dict) -> list[dict]:
    return [clip for clip in storyboard["clips"] if not (folders["clips"] / f"{clip['id']}.mp4").is_file()]


def print_estimate(storyboard: dict, engine: VideoEngine, keyframe_provider, folders: dict, resolution: str) -> float | None:
    aspect = storyboard.get("aspect", "16:9")
    keyframes_to_make = keyframes_to_generate(storyboard, folders)
    clips_to_make = clips_to_generate(storyboard, folders)
    seconds = sum(clip.get("duration", 5) for clip in clips_to_make)
    price = engine.price_per_second_usd(resolution, aspect) if engine.is_paid else 0.0

    print("QUOTE")
    print(f"  Clips to generate: {len(clips_to_make)} ({seconds} seconds in total) at {resolution}, format {aspect}, engine {engine.name}")
    total = 0.0
    if price is None:
        print("  Video cost: credits or unknown for this resolution: check the provider's dashboard.")
        total = None
    else:
        video_cost = seconds * price
        total += video_cost
        print(f"  Video cost: {seconds} s x {price} $/s = {video_cost:.2f} $")
        if clips_to_make and price:
            each = clips_to_make[0].get("duration", 5) * price
            print(f"  Each clip to redo (failed seam) costs about {each:.2f} $ more.")
    if keyframes_to_make:
        width, height = load_film_config()["keyframeSize"].get(aspect, (1536, 864))
        sample = keyframe_provider.estimate_cost_usd(_keyframe_request("", width, height, []))
        print(f"  Keyframes to generate: {len(keyframes_to_make)} with {keyframe_provider.name}"
              + (f", about {sample} $ each" if sample is not None else ", cost per the provider's price list"))
        if sample is not None and total is not None:
            total += sample * len(keyframes_to_make)
    if total is not None:
        print(f"  ESTIMATED TOTAL: {total:.2f} $ (prices checked on 2026-11-03, actuals on the dashboard)")
    return total


def _keyframe_request(prompt: str, width: int, height: int, references: list[Path]):
    """Image request for a keyframe (ImageRequest comes from generate-image.py)."""
    module = sys.modules["generate_image"]
    return module.ImageRequest(prompt=prompt, width=width, height=height, quality="high", reference_images=references)


def make_keyframes(storyboard: dict, provider, folders: dict, project_root: Path, ledger: JobLedger) -> list[Path]:
    aspect = storyboard.get("aspect", "16:9")
    width, height = load_film_config()["keyframeSize"].get(aspect, (1536, 864))
    style = storyboard.get("style", "")
    secret = None
    if provider.secret_name and keyframes_to_generate(storyboard, folders):
        secret = read_secret(provider.secret_name, project_root)
        if not secret:
            raise SystemExit(f"Missing key {provider.secret_name} to generate keyframes "
                             "(or list ready-made keyframe files in the storyboard).")
    paths: list[Path] = []
    for index, keyframe in enumerate(storyboard["keyframes"]):
        if keyframe.get("file"):
            path = (project_root / keyframe["file"]).resolve()
            if not path.is_file():
                raise SystemExit(f"Keyframe {keyframe['id']}: file {path} does not exist.")
            paths.append(path)
            continue
        path = folders["keyframes"] / f"{keyframe['id']}.png"
        if not path.is_file():
            references = [paths[-1]] if paths else []   # the keyframe chain
            prompt = f"{keyframe['prompt']}. {style}".strip()
            if references:
                prompt += " Same world, palette, lighting and scale as the reference image."
            print(f"  keyframe {keyframe['id']} ({index + 1}/{len(storyboard['keyframes'])})...")
            metadata = provider.generate(_keyframe_request(prompt, width, height, references), path, secret)
            ledger.data["keyframes"][keyframe["id"]] = {"tool": metadata["tool"], "prompt": prompt}
            ledger.save()
        paths.append(path)
    return paths


def generate_clip(engine: VideoEngine, clip: dict, start_image: Path, end_image: Path, settings: dict,
                  output_path: Path, ledger: JobLedger) -> None:
    entry = ledger.clip(clip["id"])
    if entry.get("jobId") and entry.get("engine") == engine.name:
        print(f"  {clip['id']}: resuming already-paid job {entry['jobId']} (no new charge)")
    else:
        upload_start = downscaled_for_upload(start_image, output_path.with_name(f"{clip['id']}-start.jpg"))
        upload_end = downscaled_for_upload(end_image, output_path.with_name(f"{clip['id']}-end.jpg"))
        print(f"  {clip['id']}: sending ({settings['resolution']}, {clip.get('duration', 5)} s, audio off)...")
        job_id = engine.submit(upload_start, upload_end, clip["prompt"], clip.get("duration", 5),
                               settings["resolution"], settings["aspect"], output_path)
        entry.update({"engine": engine.name, "jobId": job_id, "status": "submitted", "resolution": settings["resolution"]})
        ledger.save()                                   # AT ONCE: this is what prevents paying twice
    engine.wait_for_video(entry["jobId"], output_path)
    entry["status"] = "downloaded"
    ledger.save()


def gate_clip(clip_id: str, clip_path: Path, previous_last_frame: Path | None, ledger: JobLedger,
              accepted_junctions: set[str]) -> int:
    """Free checks after each clip. Returns 0 to continue, 2 to stop."""
    entry = ledger.clip(clip_id)
    continuity = analyze_continuity(ssim_along_sequence(str(clip_path), load_film_config()["continuity"]["sampleEveryFrames"]))
    entry["continuity"] = {"passes": continuity["passes"], "cuts": len(continuity["cuts"]), "frozen": len(continuity["frozen"])}
    if not continuity["passes"]:
        ledger.save()
        print(f"  STOP: clip {clip_id} is not one continuous movement ({len(continuity['cuts'])} cuts, "
              f"{len(continuity['frozen'])} freezes). Look at it; usually it must be split into two clips with a keyframe in between.")
        print(f"  To regenerate it: --redo {clip_id}")
        return 2

    if previous_last_frame is not None:
        first_frame = extract_first_frame(clip_path, clip_path.with_name(f"{clip_id}-first.png"))
        score = ssim_between_images(previous_last_frame, first_frame)
        verdict = classify_junction(score)
        comparison = side_by_side_image(previous_last_frame, first_frame, clip_path.with_name(f"{clip_id}-giuntura.jpg"))
        entry["junction"] = {"ssim": round(score, 3), "verdict": verdict}
        ledger.save()
        print(f"  seam into {clip_id}: SSIM {score:.3f} -> {verdict} (side-by-side: {comparison})")
        if verdict != JUNCTION_PASSES and clip_id not in accepted_junctions:
            print("  STOP: look at the side-by-side." + (" Probable cut: usually it must be regenerated." if verdict == JUNCTION_LIKELY_CUT else ""))
            print(f"  If it is fine (e.g. chaotic textures): --accept-seam {clip_id}. If not: --redo {clip_id}")
            return 2
        if clip_id in accepted_junctions and verdict != JUNCTION_PASSES:
            entry["junction"]["acceptedByPerson"] = True
            ledger.save()
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Generates the film as a chain with checks after each clip.")
    parser.add_argument("storyboard", type=Path)
    parser.add_argument("--engine", "--motore", dest="motore", required=True, choices=sorted(ENGINES),
                        type=lambda value: "local-test" if value == "prova-locale" else value)
    parser.add_argument("--resolution", "--risoluzione", dest="risoluzione", choices=["480p", "720p", "1080p"])
    parser.add_argument("--keyframe-provider", "--fornitore-keyframe", dest="fornitore_keyframe", default="openai",
                        type=lambda value: "local-test" if value == "prova-locale" else value, help="openai, fal or local-test")
    parser.add_argument("--confirm", "--conferma", dest="conferma", action="store_true", help="Really run (without it: quote only)")
    parser.add_argument("--redo", "--rifai", dest="rifai", action="append", default=[], help="Regenerate this clip (repeatable)")
    parser.add_argument("--accept-seam", "--accetta-giuntura", dest="accetta_giuntura", action="append", default=[], help="Accept this clip's seam after looking at it")
    arguments = parser.parse_args()
    require_ffmpeg()

    if not arguments.storyboard.is_file():
        print(f"Not found: {arguments.storyboard}")
        return 1
    storyboard = load_storyboard(arguments.storyboard)
    report = check_storyboard(storyboard)
    if not report.passes:
        print("The storyboard fails the free direction check:")
        for error in report.errors:
            print(f"  - {error}")
        print("Fix it before spending (python3 check-direction.py for details).")
        return 1

    project_root = arguments.storyboard.resolve().parent.parent
    film_folder = arguments.storyboard.resolve().parent
    folders = {"keyframes": film_folder / "keyframes", "clips": film_folder / "clips"}
    for folder in folders.values():
        folder.mkdir(parents=True, exist_ok=True)
    ledger = JobLedger(film_folder / ("lavori.json" if (film_folder / "lavori.json").exists() else "jobs.json"))

    engine = ENGINES[arguments.motore]
    image_module = load_image_generator()
    if arguments.fornitore_keyframe not in image_module.PROVIDERS:
        print(f"Unknown keyframe provider: {arguments.fornitore_keyframe}")
        return 1
    keyframe_provider = image_module.PROVIDERS[arguments.fornitore_keyframe]
    resolution = arguments.risoluzione or storyboard.get("resolution", "1080p")
    settings = {"resolution": resolution, "aspect": storyboard.get("aspect", "16:9")}

    for clip_id in arguments.rifai:
        stale = folders["clips"] / f"{clip_id}.mp4"
        if stale.is_file():
            stale.unlink()
        ledger.forget_clip(clip_id)
        print(f"Clip {clip_id} will be regenerated. Note: its last frame changes, so the seam "
              "with the next clip will be checked again, and that clip may need to be redone too.")

    is_paid_run = ((engine.is_paid and bool(clips_to_generate(storyboard, folders)))
                   or (keyframe_provider.is_paid and bool(keyframes_to_generate(storyboard, folders))))
    print_estimate(storyboard, engine, keyframe_provider, folders, resolution)
    if is_paid_run and not arguments.conferma:
        print("\nNothing generated. Show the quote to the person; after their yes re-run with --confirm.")
        return 0

    needs_engine = bool(clips_to_generate(storyboard, folders))
    if needs_engine and engine.secret_name and not read_secret(engine.secret_name, project_root):
        print(f"Missing key {engine.secret_name}: follow the setup skill (never paste the key in chat).")
        return 1
    if needs_engine and engine.secret_name:
        os.environ[engine.secret_name] = read_secret(engine.secret_name, project_root)

    print("\nKEYFRAMES (chained: each inherits from the previous one)")
    keyframe_paths = make_keyframes(storyboard, keyframe_provider, folders, project_root, ledger)

    print("\nCLIPS (in sequence, checks after each)")
    accepted = set(arguments.accetta_giuntura)
    previous_last_frame: Path | None = None
    for index, clip in enumerate(storyboard["clips"]):
        clip_path = folders["clips"] / f"{clip['id']}.mp4"
        start_image = keyframe_paths[0] if index == 0 else previous_last_frame
        end_image = keyframe_paths[index + 1]
        newly_generated = not clip_path.is_file()
        if newly_generated:
            try:
                generate_clip(engine, clip, start_image, end_image, settings, clip_path, ledger)
            except Exception as error:  # noqa: BLE001
                print(f"  ERROR on {clip['id']} with {engine.name}: {error}")
                print("  I do not silently switch to a weaker engine. If the provider reports a server-side error, "
                      "check the billing status and run again: the job already submitted will be resumed.")
                return 1
        else:
            print(f"  {clip['id']}: already present, re-checking it")
        info = read_video_info(clip_path)
        print(f"  {clip['id']}: {info.width}x{info.height}, {info.frame_count} frames")
        outcome = gate_clip(clip["id"], clip_path, previous_last_frame, ledger, accepted)
        if outcome != 0:
            return outcome
        previous_last_frame = extract_last_frame(clip_path, folders["clips"] / f"{clip['id']}-last.png")

    print("\nDONE: every clip passes continuity and seams.")
    print("Next step: assemble-film.py with the clips in order (see SKILL.md, step B6).")
    ordered = " ".join(str(folders["clips"] / f"{clip['id']}.mp4") for clip in storyboard["clips"])
    print(f"  python3 assemble-film.py {ordered} --output site/public/film/desktop --variant desktop")
    return 0


if __name__ == "__main__":
    sys.exit(main())
