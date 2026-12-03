"""project.py: helpers shared by the plugin's Python scripts.

- find the project folder (the one containing docs/ or .env);
- read keys from the .env file WITHOUT printing them;
- record an asset in assets/manifest.json (source, licence, prompt, alt text);
  v2 projects with asset/manifest.json keep working.

Imported by the other scripts; not run on its own.
"""
from __future__ import annotations

import datetime
import json
import os
from pathlib import Path

MANIFEST_SCHEMA_VERSION = 1


def find_project_root(start: Path | None = None) -> Path:
    """Walks up until it finds docs/ or .env; otherwise uses the current folder."""
    current = (start or Path.cwd()).resolve()
    for folder in [current, *current.parents]:
        if (folder / "docs").is_dir() or (folder / ".env").is_file():
            return folder
    return current


def read_secret(key_name: str, project_root: Path | None = None) -> str | None:
    """Returns a key's value from the environment or the project's .env.

    The value is never printed or logged: callers use it only to authenticate.
    """
    from_environment = os.environ.get(key_name, "").strip()
    if from_environment:
        return from_environment
    env_file = (project_root or find_project_root()) / ".env"
    if not env_file.is_file():
        return None
    for raw_line in env_file.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if line.startswith("export "):
            line = line[len("export "):]
        if not line.startswith(f"{key_name}="):
            continue
        value = line.split("=", 1)[1].strip().strip('"').strip("'")
        return value or None
    return None


def assets_folder(project_root: Path) -> Path:
    """assets/ (v3) unless the project already uses asset/ (v2)."""
    legacy = project_root / "asset"
    return legacy if legacy.is_dir() and not (project_root / "assets").is_dir() else project_root / "assets"


def load_manifest(project_root: Path) -> dict:
    manifest_path = assets_folder(project_root) / "manifest.json"
    if manifest_path.is_file():
        return json.loads(manifest_path.read_text(encoding="utf-8"))
    return {"schemaVersion": MANIFEST_SCHEMA_VERSION, "assets": []}


def save_manifest(project_root: Path, manifest: dict) -> None:
    manifest_path = assets_folder(project_root) / "manifest.json"
    manifest_path.parent.mkdir(parents=True, exist_ok=True)
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def register_asset(project_root: Path, asset_record: dict) -> None:
    """Adds or updates (by id) an asset in the project manifest."""
    if "id" not in asset_record:
        raise ValueError("Every asset needs an id")
    asset_record.setdefault("createdAt", datetime.date.today().isoformat())
    manifest = load_manifest(project_root)
    existing = {asset["id"]: index for index, asset in enumerate(manifest["assets"])}
    if asset_record["id"] in existing:
        merged = {**manifest["assets"][existing[asset_record["id"]]], **asset_record}
        manifest["assets"][existing[asset_record["id"]]] = merged
    else:
        manifest["assets"].append(asset_record)
    save_manifest(project_root, manifest)


def relative_to_project(project_root: Path, file_path: Path) -> str:
    try:
        return str(file_path.resolve().relative_to(project_root.resolve()))
    except ValueError:
        return str(file_path)
