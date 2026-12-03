#!/usr/bin/env python3
"""optimise-images.py: prepares images for the web in several widths and modern formats.

Why: a camera photo weighs 5-10 MB; a phone visitor needs 100-300 KB. We generate several widths
(the browser picks the right one through srcset) in WebP and, if available, AVIF (lighter still),
and update assets/manifest.json.

Usage:
  python3 optimise-images.py <image or folder> [--output assets/optimised]
                             [--widths 640,1024,1600] [--quality 78] [--no-avif]

Images smaller than a requested width are not enlarged.
Exit codes: 0 = done, 1 = error.
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from project import assets_folder, find_project_root, load_manifest, relative_to_project, save_manifest  # noqa: E402

SUPPORTED_SUFFIXES = {".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff", ".heic"}
DEFAULT_WIDTHS = (640, 1024, 1600)
DEFAULT_QUALITY = 78


def collect_images(input_path: Path) -> list[Path]:
    if input_path.is_file():
        return [input_path]
    return sorted(path for path in input_path.rglob("*") if path.suffix.lower() in SUPPORTED_SUFFIXES)


def optimize_image(source_path: Path, output_folder: Path, widths: list[int], quality: int, include_avif: bool) -> list[Path]:
    from PIL import Image, ImageOps, features

    created_files: list[Path] = []
    with Image.open(source_path) as opened:
        image = ImageOps.exif_transpose(opened)   # respects the rotation saved by the camera
        has_transparency = image.mode in ("RGBA", "LA") or "transparency" in image.info
        image = image.convert("RGBA" if has_transparency else "RGB")
        target_widths = sorted({min(width, image.width) for width in widths})
        output_folder.mkdir(parents=True, exist_ok=True)
        for width in target_widths:
            height = round(image.height * width / image.width)
            resized = image.resize((width, height), Image.Resampling.LANCZOS)
            webp_path = output_folder / f"{source_path.stem}-{width}.webp"
            resized.save(webp_path, "WEBP", quality=quality, method=6)
            created_files.append(webp_path)
            if include_avif and features.check("avif"):
                avif_path = output_folder / f"{source_path.stem}-{width}.avif"
                resized.save(avif_path, "AVIF", quality=max(30, quality - 20))
                created_files.append(avif_path)
    return created_files


def update_manifest(project_root: Path, source_path: Path, created_files: list[Path]) -> None:
    manifest = load_manifest(project_root)
    source_relative = relative_to_project(project_root, source_path)
    for asset in manifest["assets"]:
        if asset.get("original") == source_relative:
            asset["optimized"] = [relative_to_project(project_root, path) for path in created_files]
            break
    else:
        print(f"  note: {source_relative} is not in the manifest: add it with source and licence")
    save_manifest(project_root, manifest)


def main() -> int:
    parser = argparse.ArgumentParser(description="Optimises images for the web.")
    parser.add_argument("sorgente", type=Path)
    parser.add_argument("--output", "--uscita", dest="uscita", type=Path, default=None)
    parser.add_argument("--widths", "--larghezze", dest="larghezze", default=",".join(map(str, DEFAULT_WIDTHS)))
    parser.add_argument("--quality", "--qualita", dest="qualita", type=int, default=DEFAULT_QUALITY)
    parser.add_argument("--no-avif", "--senza-avif", dest="senza_avif", action="store_true")
    arguments = parser.parse_args()

    if not arguments.sorgente.exists():
        print(f"Not found: {arguments.sorgente}")
        return 1
    widths = [int(value) for value in arguments.larghezze.split(",") if value.strip()]
    project_root = find_project_root()
    if arguments.uscita is None:  # v3 default, v2 projects keep their folder
        arguments.uscita = assets_folder(project_root) / ("ottimizzati" if assets_folder(project_root).name == "asset" else "optimised")
    images = collect_images(arguments.sorgente)
    if not images:
        print("No images to optimise.")
        return 1

    total_before = total_after = 0
    for source_path in images:
        created_files = optimize_image(source_path, arguments.uscita, widths, arguments.qualita, not arguments.senza_avif)
        largest_webp = max((path for path in created_files if path.suffix == ".webp"), key=lambda path: path.stat().st_size)
        total_before += source_path.stat().st_size
        total_after += largest_webp.stat().st_size
        print(f"{source_path.name}: {source_path.stat().st_size // 1024} KB -> "
              f"largest version {largest_webp.stat().st_size // 1024} KB ({len(created_files)} file)")
        update_manifest(project_root, source_path, created_files)

    print(f"Total: {total_before // 1024} KB -> {total_after // 1024} KB (largest versions)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
