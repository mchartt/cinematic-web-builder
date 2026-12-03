#!/usr/bin/env python3
"""estimate-traffic.py: estimates a site's monthly traffic and compares it with free hosting
limits, to choose where to publish without billing surprises.

The calculation is simple and must be shown to the person:
    monthly bandwidth = average weight of a visit x visits per month

Usage:
  python3 estimate-traffic.py --folder site/dist --visits 2000 [--film-share 0.6]
  python3 estimate-traffic.py --visit-weight-mb 35 --visits 2000
(v2 options --cartella, --visite, --quota-film, --peso-mb still work.)

--folder measures the weight of published files (pessimistic: as if each visit downloaded
everything). --film-share is the share of visitors reaching the end of the film (0-1): frames load
progressively, people who leave early download fewer.

The limits below were checked on 2026-11-03 (see shared/costs-and-services.md): re-check them on
the official sites if the date is old.
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

LIMITS_VERIFIED_ON = "2026-11-03"

# (name, free GB per month or None if not metered, note)
FREE_TIER_BANDWIDTH = [
    ("Cloudflare (static files)", None, "static bandwidth not metered; check the terms for commercial use"),
    ("Vercel Hobby", 100, "personal, NON-commercial use only"),
    ("Netlify Free", 300 / 20, "300 credits, 20 credits per GB; each deploy uses 15"),
]

FILM_FRAME_FOLDER_NAMES = {"frames", "fotogrammi", "film"}


def folder_weight_mb(folder: Path) -> tuple[float, float]:
    """Returns (total weight MB, weight of the film frames MB)."""
    total_bytes = film_bytes = 0
    for path in folder.rglob("*"):
        if not path.is_file():
            continue
        size = path.stat().st_size
        total_bytes += size
        if FILM_FRAME_FOLDER_NAMES & {part.lower() for part in path.parts}:
            film_bytes += size
    return total_bytes / 1_048_576, film_bytes / 1_048_576


def main() -> int:
    parser = argparse.ArgumentParser(description="Estimates monthly traffic and compares it with free hosting plans.")
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--folder", "--cartella", dest="cartella", type=Path, help="Published site folder (e.g. site/dist)")
    source.add_argument("--visit-weight-mb", "--peso-mb", dest="peso_mb", type=float, help="Average weight of a visit in MB")
    parser.add_argument("--visits", "--visite", dest="visite", type=int, required=True, help="Expected visits per month")
    parser.add_argument("--film-share", "--quota-film", dest="quota_film", type=float, default=0.6, help="Share of visitors who watch the whole film (0-1)")
    arguments = parser.parse_args()

    if arguments.cartella:
        if not arguments.cartella.is_dir():
            print(f"Folder {arguments.cartella} not found: build the site first.")
            return 1
        total_mb, film_mb = folder_weight_mb(arguments.cartella)
        visit_weight_mb = (total_mb - film_mb) + film_mb * arguments.quota_film
        print(f"Weight of published files: {total_mb:.1f} MB (of which film frames: {film_mb:.1f} MB)")
        if film_mb:
            print(f"Estimated average visit weight: {total_mb - film_mb:.1f} + {film_mb:.1f} x {arguments.quota_film} = {visit_weight_mb:.1f} MB")
    else:
        visit_weight_mb = arguments.peso_mb

    monthly_gb = visit_weight_mb * arguments.visite / 1024
    print(f"Bandwidth per month: {visit_weight_mb:.1f} MB x {arguments.visite} visits = {monthly_gb:.1f} GB")
    print(f"\nComparison with free plans (limits checked on {LIMITS_VERIFIED_ON}):")
    for name, free_gb, note in FREE_TIER_BANDWIDTH:
        if free_gb is None:
            verdict = "fits"
        else:
            usage = monthly_gb / free_gb
            verdict = "fits" if usage <= 0.7 else ("at the limit" if usage <= 1 else f"does NOT fit ({usage:.1f} times the limit)")
            verdict += f" ({monthly_gb:.1f} GB su {free_gb:.0f} GB)"
        print(f"  {name:<28} {verdict}. Note: {note}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
