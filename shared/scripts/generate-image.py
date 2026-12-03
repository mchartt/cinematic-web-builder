#!/usr/bin/env python3
"""generate-image.py: generates an image (site asset or film keyframe) and records it in
assets/manifest.json with prompt, provider, estimated cost and alt text.

Strategy pattern: every provider is a class with the same interface (ImageProvider). To add a
provider write a new class and add it to PROVIDERS: the rest of the script does not change.

Providers:
  local-test    placeholder drawn locally, free: for testing the flow (v2 name: prova-locale)
  openai        OpenAI Images API (key OPENAI_API_KEY); model from --model or OPENAI_IMAGE_MODEL
  fal           Seedream on fal.ai (key FAL_KEY); with --reference uses the edit endpoint

Usage:
  python3 generate-image.py --provider openai --prompt "..." --output assets/originals/hero.png \
      [--size 1536x1024] [--quality high] [--reference img.png ...] \
      [--id hero] [--alt "alt text"] [--use home/hero] [--confirm]
(v2 Italian options still work.)

Without --confirm, for paid providers the script only shows what it would do and the estimated
cost (quote). Exit codes: 0 = done or quote shown, 1 = error.
"""
from __future__ import annotations

import argparse
import base64
import json
import sys
import urllib.error
import urllib.request
import uuid
from dataclasses import dataclass, field
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from project import assets_folder, find_project_root, read_secret, register_asset, relative_to_project  # noqa: E402

# Checked against the official documentation on 2026-11-03: if the API answers "model not
# found", check the current name and pass it with --model or OPENAI_IMAGE_MODEL.
DEFAULT_OPENAI_IMAGE_MODEL = "gpt-image-2.5-flare"
OPENAI_GENERATIONS_URL = "https://api.openai.com/v1/images/generations"
OPENAI_EDITS_URL = "https://api.openai.com/v1/images/edits"

FAL_TEXT_TO_IMAGE_ENDPOINT = "bytedance/seedream/v5/pro/text-to-image"
FAL_EDIT_ENDPOINT = "bytedance/seedream/v5/pro/edit"
# Prices marked as provisional by fal (checked on 2026-11-03).
FAL_PRICE_UP_TO_1536_SQUARE_USD = 0.0675
FAL_PRICE_UP_TO_2048_SQUARE_USD = 0.135
FAL_PRICE_PER_EXTRA_REFERENCE_USD = 0.0045

BROWSER_USER_AGENT = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"


@dataclass
class ImageRequest:
    prompt: str
    width: int
    height: int
    quality: str
    reference_images: list[Path] = field(default_factory=list)
    model: str | None = None
    endpoint: str | None = None


class ImageProvider:
    """Common interface of the providers (Strategy pattern)."""

    name = "abstract"
    is_paid = True
    secret_name: str | None = None

    def estimate_cost_usd(self, request: ImageRequest) -> float | None:
        return None

    def describe_plan(self, request: ImageRequest) -> str:
        raise NotImplementedError

    def generate(self, request: ImageRequest, output_path: Path, secret: str | None) -> dict:
        """Generates the image at output_path and returns the metadata to record."""
        raise NotImplementedError


class LocalPreviewProvider(ImageProvider):
    """Draws a placeholder image with the prompt written on it. Free, to test the flow."""

    name = "local-test"
    is_paid = False

    def estimate_cost_usd(self, request: ImageRequest) -> float | None:
        return 0.0

    def describe_plan(self, request: ImageRequest) -> str:
        return f"Drawing a local placeholder {request.width}x{request.height} (free)."

    def generate(self, request: ImageRequest, output_path: Path, secret: str | None) -> dict:
        from PIL import Image, ImageDraw

        base_color = (40, 44, 52)
        if request.reference_images:
            # Inherits the average colour of the reference: mimics the keyframe "chain".
            with Image.open(request.reference_images[-1]) as reference:
                base_color = reference.convert("RGB").resize((1, 1)).getpixel((0, 0))
        import random
        image = Image.new("RGB", (request.width, request.height), base_color)
        drawing = ImageDraw.Draw(image)
        # Different shapes for each prompt (same prompt = same image), so two test keyframes
        # are never identical and the continuity tests stay meaningful.
        shape_generator = random.Random(request.prompt)
        for _ in range(60):
            center_x, center_y = shape_generator.randrange(request.width), shape_generator.randrange(request.height)
            radius = shape_generator.randrange(10, max(11, request.height // 6))
            tint = tuple(min(255, max(0, channel + shape_generator.randrange(-70, 90))) for channel in base_color)
            drawing.ellipse([center_x - radius, center_y - radius, center_x + radius, center_y + radius], fill=tint)
        drawing.text((24, 24), f"LOCAL PREVIEW\n{request.prompt[:160]}", fill=(255, 255, 255))
        output_path.parent.mkdir(parents=True, exist_ok=True)
        image.save(output_path)
        return {"tool": "local-test", "costUsd": 0}


class OpenAIImageProvider(ImageProvider):
    name = "openai"
    secret_name = "OPENAI_API_KEY"

    def _model(self, request: ImageRequest) -> str:
        import os
        return request.model or os.environ.get("OPENAI_IMAGE_MODEL") or DEFAULT_OPENAI_IMAGE_MODEL

    def describe_plan(self, request: ImageRequest) -> str:
        mode = f"edit with {len(request.reference_images)} references" if request.reference_images else "text to image"
        return (f"OpenAI Images, model {self._model(request)}, {mode}, "
                f"{request.width}x{request.height}, quality {request.quality}. "
                "Cost: depends on model and quality, see OpenAI's pricing page.")

    def generate(self, request: ImageRequest, output_path: Path, secret: str | None) -> dict:
        fields = {"model": self._model(request), "prompt": request.prompt,
                  "size": f"{request.width}x{request.height}", "quality": request.quality, "n": "1"}
        if request.reference_images:
            body, content_type = _multipart_body(fields, [("image[]", path) for path in request.reference_images])
            url = OPENAI_EDITS_URL
        else:
            body, content_type = json.dumps({**fields, "n": 1}).encode(), "application/json"
            url = OPENAI_GENERATIONS_URL
        http_request = urllib.request.Request(url, data=body, method="POST", headers={
            "Authorization": f"Bearer {secret}", "Content-Type": content_type})
        try:
            with urllib.request.urlopen(http_request, timeout=300) as response:
                payload = json.loads(response.read())
        except urllib.error.HTTPError as error:
            details = error.read().decode(errors="replace")[:400]
            raise RuntimeError(f"OpenAI answered {error.code}: {details}") from error
        image_bytes = base64.b64decode(payload["data"][0]["b64_json"])
        output_path.parent.mkdir(parents=True, exist_ok=True)
        output_path.write_bytes(image_bytes)
        return {"tool": f"openai:{fields['model']}", "costUsd": None}


class FalImageProvider(ImageProvider):
    name = "fal"
    secret_name = "FAL_KEY"

    def _endpoint(self, request: ImageRequest) -> str:
        if request.endpoint:
            return request.endpoint
        return FAL_EDIT_ENDPOINT if request.reference_images else FAL_TEXT_TO_IMAGE_ENDPOINT

    def estimate_cost_usd(self, request: ImageRequest) -> float | None:
        area = request.width * request.height
        price = FAL_PRICE_UP_TO_1536_SQUARE_USD if area <= 1536 * 1536 else FAL_PRICE_UP_TO_2048_SQUARE_USD
        extra_references = max(0, len(request.reference_images) - 1)
        return round(price + extra_references * FAL_PRICE_PER_EXTRA_REFERENCE_USD, 4)

    def describe_plan(self, request: ImageRequest) -> str:
        return (f"fal {self._endpoint(request)}, {request.width}x{request.height}, "
                f"{len(request.reference_images)} references. Estimated cost: "
                f"{self.estimate_cost_usd(request)} $ (fal provisional price).")

    def generate(self, request: ImageRequest, output_path: Path, secret: str | None) -> dict:
        import os
        try:
            import fal_client
        except ImportError as error:
            raise RuntimeError("fal client missing: pip install fal-client") from error
        os.environ["FAL_KEY"] = secret or ""
        arguments = {"prompt": request.prompt,
                     "image_size": {"width": request.width, "height": request.height},
                     "num_images": 1, "output_format": "png"}
        if request.reference_images:
            arguments["image_urls"] = [fal_client.upload_file(path) for path in request.reference_images]
        result = fal_client.subscribe(self._endpoint(request), arguments=arguments)
        image_url = result["images"][0]["url"]
        download_file(image_url, output_path)
        return {"tool": f"fal:{self._endpoint(request)}", "costUsd": self.estimate_cost_usd(request)}


PROVIDERS: dict[str, ImageProvider] = {
    provider.name: provider for provider in (LocalPreviewProvider(), OpenAIImageProvider(), FalImageProvider())
}


def _multipart_body(fields: dict[str, str], files: list[tuple[str, Path]]) -> tuple[bytes, str]:
    boundary = uuid.uuid4().hex
    parts: list[bytes] = []
    for name, value in fields.items():
        parts.append(f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"\r\n\r\n{value}\r\n'.encode())
    for name, path in files:
        mime_type = "image/png" if path.suffix.lower() == ".png" else "image/jpeg"
        header = (f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"; filename="{path.name}"\r\n'
                  f"Content-Type: {mime_type}\r\n\r\n").encode()
        parts.append(header + path.read_bytes() + b"\r\n")
    parts.append(f"--{boundary}--\r\n".encode())
    return b"".join(parts), f"multipart/form-data; boundary={boundary}"


def download_file(url: str, output_path: Path) -> None:
    """Downloads with a browser User-Agent: some CDNs refuse the others."""
    output_path.parent.mkdir(parents=True, exist_ok=True)
    http_request = urllib.request.Request(url, headers={"User-Agent": BROWSER_USER_AGENT})
    with urllib.request.urlopen(http_request, timeout=600) as response:
        output_path.write_bytes(response.read())


def parse_size(size_text: str) -> tuple[int, int]:
    try:
        width_text, height_text = size_text.lower().split("x")
        return int(width_text), int(height_text)
    except ValueError as error:
        raise SystemExit(f"Invalid size: {size_text} (format: 1536x1024)") from error


def build_argument_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Generates an image and records it in the asset manifest.")
    parser.add_argument("--provider", "--fornitore", dest="fornitore", required=True, choices=sorted(PROVIDERS),
                        type=lambda value: "local-test" if value == "prova-locale" else value)
    parser.add_argument("--prompt", required=True, help="Image description in English")
    parser.add_argument("--output", "--uscita", dest="uscita", required=True, type=Path, help="File to create, e.g. assets/originals/hero.png")
    parser.add_argument("--size", "--dimensione", dest="dimensione", default="1536x1024")
    parser.add_argument("--quality", "--qualita", dest="qualita", default="high")
    parser.add_argument("--reference", "--riferimento", dest="riferimento", action="append", type=Path, default=[], help="Reference image (repeatable)")
    parser.add_argument("--model", "--modello", dest="modello", help="Model name (OpenAI)")
    parser.add_argument("--endpoint", help="Alternative fal endpoint")
    parser.add_argument("--id", help="Asset id in the manifest (default: file name)")
    parser.add_argument("--alt", default="", help="Alt text for accessibility")
    parser.add_argument("--use", "--uso", dest="uso", action="append", default=[], help="Where it is used, e.g. home/hero (repeatable)")
    parser.add_argument("--kind", "--tipo", dest="tipo", default="image", help="photo, illustration, keyframe, icon...")
    parser.add_argument("--no-register", "--non-registrare", dest="non_registrare", action="store_true", help="Do not write to the manifest (e.g. intermediate keyframes)")
    parser.add_argument("--confirm", "--conferma", dest="conferma", action="store_true", help="Really run even if paid")
    return parser


def main() -> int:
    arguments = build_argument_parser().parse_args()
    width, height = parse_size(arguments.dimensione)
    for reference in arguments.riferimento:
        if not reference.is_file():
            print(f"Reference not found: {reference}")
            return 1
    provider = PROVIDERS[arguments.fornitore]
    request = ImageRequest(prompt=arguments.prompt, width=width, height=height, quality=arguments.qualita,
                           reference_images=arguments.riferimento, model=arguments.modello, endpoint=arguments.endpoint)

    print(provider.describe_plan(request))
    if provider.is_paid and not arguments.conferma:
        print("Quote shown, nothing generated. After the person's yes, repeat with --confirm.")
        return 0

    project_root = find_project_root()
    secret = None
    if provider.secret_name:
        secret = read_secret(provider.secret_name, project_root)
        if not secret:
            print(f"Missing key {provider.secret_name} (neither in the environment nor in {project_root / '.env'}). "
                  "Follow the setup skill to add it.")
            return 1

    try:
        metadata = provider.generate(request, arguments.uscita, secret)
    except Exception as error:  # noqa: BLE001: show any provider error in readable form
        print(f"Generation failed with {provider.name}: {error}")
        print("I do not fall back to another provider without the person's consent.")
        return 1

    print(f"Image created: {arguments.uscita}")
    if not arguments.non_registrare:
        register_asset(project_root, {
            "id": arguments.id or arguments.uscita.stem,
            "kind": arguments.tipo,
            "usage": arguments.uso,
            "source": "local-preview" if provider.name == "local-test" else "ai-generated",
            "tool": metadata["tool"],
            "prompt": arguments.prompt,
            "references": [relative_to_project(project_root, path) for path in arguments.riferimento],
            "license": "Generated for this project: check the provider's terms",
            "altText": arguments.alt,
            "original": relative_to_project(project_root, arguments.uscita),
            "costUsd": metadata["costUsd"],
        })
        print(f"Recorded in {assets_folder(project_root) / 'manifest.json'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
