#!/usr/bin/env python3
"""render.py: builds the README imagery (cover + device showcases) from tools/render/shots/.

Usage:
  python3 tools/render/render.py                 # render cover and showcases from existing shots
  python3 tools/render/render.py --shoot         # first capture the live demo sites, then render

Needs: pip install playwright pillow && python -m playwright install chromium
(or a local Chrome: set CHROME_PATH). Output goes to docs/assets/ as JPEG under 600 KB.
"""
import argparse
import functools
import http.server
import io
import json
import os
import sys
import threading
import time
from pathlib import Path
from urllib.parse import urlencode

from PIL import Image
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
OUT = ROOT / "docs" / "assets"
SHOTS = HERE / "shots"
MAX_BYTES = 600 * 1024


def serve(folder: Path) -> int:
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):  # keep the console for render results
            pass
    handler = functools.partial(Quiet, directory=str(folder))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server.server_address[1]


def save_jpeg(png_bytes: bytes, path: Path, size: tuple[int, int]) -> None:
    image = Image.open(io.BytesIO(png_bytes)).convert("RGB").resize(size, Image.LANCZOS)
    for quality in (88, 82, 76, 70):
        buffer = io.BytesIO()
        image.save(buffer, "JPEG", quality=quality, optimize=True, progressive=True)
        if buffer.tell() <= MAX_BYTES:
            break
    path.write_bytes(buffer.getvalue())
    print(f"wrote {path.relative_to(ROOT)} ({buffer.tell() // 1024} KB, q{quality})")


def edge_colour(path: Path) -> str:
    """Average colour of the screenshot's bottom rows: fills the screen when the shot is wider than 16:10."""
    image = Image.open(path).convert("RGB")
    strip = image.crop((0, image.height - 6, image.width, image.height)).resize((1, 1), Image.BOX)
    return "#%02x%02x%02x" % strip.getpixel((0, 0))


def shoot_live(browser, sites: list[dict]) -> None:
    """Captures each live site at desktop and phone size. Render free tiers cold-start: wait up to 90 s."""
    for site in sites:
        for name, (w, h, mobile) in {"desktop": (1440, 900, False), "phone": (393, 852, True)}.items():
            page = browser.new_page(viewport={"width": w, "height": h}, device_scale_factor=2, is_mobile=mobile, has_touch=mobile)
            try:
                page.goto(site["url"], wait_until="networkidle", timeout=90_000)
                time.sleep(2.5)
                target = SHOTS / f"{site['id']}-{name}.png"
                page.screenshot(path=str(target))
                print(f"shot {target.name}")
            except Exception as error:  # a slow or sleeping site must not stop the other renders
                print(f"could not capture {site['url']} ({name}): {error}", file=sys.stderr)
            finally:
                page.close()


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--shoot", action="store_true", help="capture the live demo sites first (needs network)")
    args = parser.parse_args()

    config = json.loads((HERE / "showcases.json").read_text(encoding="utf-8"))
    OUT.mkdir(parents=True, exist_ok=True)
    port = serve(HERE)
    base = f"http://127.0.0.1:{port}"
    launch = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}

    with sync_playwright() as p:
        browser = p.chromium.launch(**launch)
        if args.shoot:
            shoot_live(browser, config["live"])

        jobs = [("cover", "cover.html", config["cover"], (1280, 640))]
        for item in config["showcases"] + config["live"]:
            if not (HERE / item["mac"]).exists():
                print(f"skip {item['id']}: missing {item['mac']} (run with --shoot)")
                continue
            params = {k: v for k, v in item.items() if k not in ("id", "url", "title")}
            params.setdefault("macBg", edge_colour(HERE / item["mac"]))
            jobs.append((f"showcase-{item['id']}", "showcase.html", params, (1200, 720)))

        for name, page_file, params, size in jobs:
            page = browser.new_page(viewport={"width": size[0], "height": size[1]}, device_scale_factor=2)
            page.goto(f"{base}/{page_file}?{urlencode(params)}")
            page.wait_for_selector("body[data-ready='1']", timeout=30_000)
            save_jpeg(page.screenshot(), OUT / f"{name}.jpg", size)
            page.close()
        browser.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
