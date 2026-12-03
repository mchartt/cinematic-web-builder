#!/usr/bin/env python3
"""render-promo.py: renders the 60-second promo video and GIF from tools/render/promo.html.

Usage:
  python3 tools/render/render-promo.py                     # docs/assets/promo.mp4 + promo.gif
  python3 tools/render/render-promo.py --stills 3,10,20    # only check frames at these seconds
  python3 tools/render/render-promo.py --gif-seconds 20    # shorter GIF for the README

Needs: pip install playwright && python -m playwright install chromium, plus ffmpeg on PATH.
Each scene is rendered to its own MP4 (JPEG frames piped to ffmpeg), then joined with the concat
demuxer without re-encoding. The page is deterministic: window.seek(t) draws time t.
"""
import argparse
import functools
import http.server
import os
import subprocess
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
OUT = ROOT / "docs" / "assets"
WORK = HERE / "_promo"
FPS = 30
SIZE = (1920, 1080)
ENCODE = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-r", str(FPS)]


def serve(folder: Path) -> int:
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(folder)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server.server_address[1]


def open_page(browser, port: int):
    page = browser.new_page(viewport={"width": SIZE[0], "height": SIZE[1]})
    page.goto(f"http://127.0.0.1:{port}/promo.html")
    page.wait_for_selector("body[data-ready='1']", timeout=30_000)
    return page


def render_scene(page, scene: dict) -> Path:
    target = WORK / f"{scene['id']}.mp4"
    partial = WORK / f"{scene['id']}.partial.mp4"
    frames = round((scene["end"] - scene["start"]) * FPS)
    ffmpeg = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS),
                               "-i", "-", *ENCODE, str(partial)], stdin=subprocess.PIPE)
    for index in range(frames):
        page.evaluate(f"window.seek({scene['start'] + index / FPS})")
        ffmpeg.stdin.write(page.screenshot(type="jpeg", quality=92))
    ffmpeg.stdin.close()
    if ffmpeg.wait() != 0:
        raise RuntimeError(f"ffmpeg failed on scene {scene['id']}")
    partial.rename(target)  # only a complete render gets the final name
    print(f"scene {scene['id']}: {frames} frames")
    return target


def make_gif(video: Path, gif: Path, seconds: float | None) -> None:
    limit = ["-t", str(seconds)] if seconds else []
    palette = WORK / "palette.png"
    filters = "fps=10,scale=640:-1:flags=lanczos"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *limit, "-i", str(video), "-vf", f"{filters},palettegen=max_colors=128:stats_mode=diff", str(palette)], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *limit, "-i", str(video), "-i", str(palette),
                    "-lavfi", f"{filters}[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle", str(gif)], check=True)
    print(f"wrote {gif} ({gif.stat().st_size // 1024} KB)")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--stills", help="comma-separated seconds: save JPEG stills only")
    parser.add_argument("--gif-seconds", type=float, default=None, help="limit the GIF to the first N seconds")
    args = parser.parse_args()
    WORK.mkdir(exist_ok=True)
    port = serve(HERE)
    launch = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
    with sync_playwright() as p:
        browser = p.chromium.launch(**launch)
        page = open_page(browser, port)
        if args.stills:
            for second in args.stills.split(","):
                page.evaluate(f"window.seek({float(second)})")
                still = WORK / f"still-{second}.jpg"
                page.screenshot(path=str(still), type="jpeg", quality=85)
                print(f"still {still}")
            return 0
        scenes = page.evaluate("window.SCENES")
        files = [render_scene(page, scene) for scene in scenes]
        browser.close()
    listing = WORK / "scenes.txt"
    listing.write_text("".join(f"file '{f.name}'\n" for f in files))
    OUT.mkdir(parents=True, exist_ok=True)
    video = OUT / "promo.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(listing),
                    "-c", "copy", "-movflags", "+faststart", str(video)], check=True)
    print(f"wrote {video.relative_to(ROOT)} ({video.stat().st_size // 1024} KB)")
    make_gif(video, OUT / "promo.gif", args.gif_seconds)
    return 0


if __name__ == "__main__":
    sys.exit(main())
