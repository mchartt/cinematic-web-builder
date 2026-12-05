---
name: assets
description: "Plans, gathers and creates a website's assets (logo, photos, illustrations, icons, fonts, video, share image, favicon) choosing the right source for each: the person's material from Google Drive, licensed stock, generation with OpenAI Images, fal, Higgsfield or Blender plates (Cinematic UI rigs), graphics with Canva or Figma. Records source, licence, prompt, cost and alt text in a manifest and optimises images for the web (AVIF/WebP in several sizes). Triggers: \"create the site images\", \"I need photos\", \"generate an image\", \"logo\", \"favicon\", \"optimise images\", \"site assets\", \"crea le immagini\". Phase 6 of build-site."
metadata:
  version: "3.6.1"
---

# Site assets

Goal: every non-code file the site uses **exists, is light, is accessible and has a clear source**.
Inputs: `docs/design.md` (photo and illustration style), `docs/site-type.md` (pages and sections),
`docs/tools.md` (what is connected). Reply in the user's language. Knowledge: `imagery/`.

## 1. Asset plan

Go through the sitemap section by section and fill the table in `docs/assets.md`: for each asset id,
what, where used, **source**, tool, status, licence. Always add: favicon (SVG + PNG 32 and 180 px), social
share image (1200×630), logo in light and dark versions.

Source rule, in this order (explain it):

1. **The person's real material** for anything showing real people, places or products (the gym room,
   the dish, the staff). Generating them would mislead visitors.
2. **Licensed stock** (Unsplash, Pexels) for generic moods, with author and licence recorded.
3. **AI generation or 3D plates** for illustrations, abstract backgrounds, film keyframes, visual
   concepts, controlled product-in-context shots (marked as illustrative).
4. **Drawn graphics** (Canva, Figma) for logo, custom icons, share images.

Show the plan, ask what the person can provide and where (Drive, upload), and what they prefer to
generate. Missing assets stay `[TO PROVIDE: …]` in the plan (the copy check prevents publishing placeholders).

## 2. Gather the person's material

- **Drive**: find files with the Google Drive connector, download into `assets/originals/`.
- **Uploaded**: copy into `assets/originals/` (never modify the original).
- Record each file in the manifest with `source: "client"` and who holds the rights.

## 3. Generate

### Images (OpenAI or fal)

`python3 ../../shared/scripts/generate-image.py --provider <openai|fal> --prompt "<in English>"
--output assets/originals/<id>.png --size 1536x1024 --id <id> --alt "<alt text>" --use <page/section>`

- Without `--confirm` it shows the quote: present it, wait for yes, then repeat with `--confirm`.
- To test the flow without spending: `--provider local-test`.
- For consistency across images (same light, same world): pass the first as `--reference`.
- Prompts in English, written as a **shot brief** (`../cinematic-ui/references/art-department.md`):
  ratio, desktop and phone safe crops, subject anchor, type-safe empty space, light, background colour
  (from tokens), style, what to avoid. Review **one** test in the actual layout before generating more.
  Save good prompts: they go into the recipe.
- If generation fails, never switch provider silently: say so and ask.

### 3D plates (Blender)

If Blender is available (local MCP or `blender --version`), controlled geometry, light and camera come
from `../cinematic-ui/scripts/blender-shoot.py` with the studio rigs in `scripts/blender-rigs/`.
Real-time 3D models (GLB for a viewer or a three.js scene) are made in `../model-3d/SKILL.md`; record
them here with source, licence, lane, cost and the poster's alt text.

### With connectors

- **Higgsfield** (if connected): images and video per its tools; download into `assets/originals/` and
  record in the manifest by hand in the same format.
- **Canva**: logo, social graphics, share image; export PNG/SVG into `assets/originals/`.
- **Figma**: vector logo, custom icons; export SVG.

### Video for a cinematic site

Made in `scroll-film` (clip chain with checks). Here they are only recorded in the manifest when done.

## 4. Optimise

`python3 ../../shared/scripts/optimise-images.py assets/originals --output assets/optimised` creates
versions at several widths (640, 1024, 1600) in WebP and AVIF and updates the manifest. Code uses them
with `srcset` / `<picture>` (or the framework's image component). Budgets: knowledge
`imagery/image-delivery`.

Useful recipes:
- **black logo on a dark site**: recolour keeping transparency
  ```python
  from PIL import Image
  logo = Image.open('assets/originals/logo.png').convert('RGBA')
  white_logo = Image.new('RGBA', logo.size, (255, 255, 255, 255))   # all white...
  white_logo.putalpha(logo.getchannel('A'))                          # ...with the original logo's transparency
  white_logo.save('assets/originals/logo-white.png')
  ```
- **favicon**: from a square SVG; PNG 32×32 and 180×180 with Pillow.
- **SVG**: strip useless metadata (SVGO); inline only if small and recoloured by CSS.
- **Photos from people**: strip EXIF location before publishing.

## 5. Alt text

Every informative image has an `altText` in the manifest describing **what it communicates**, not how it
was made ("Bright weights room with dumbbell racks", not "gym photo.jpg"). Purely decorative images:
`alt=""`. Alt texts are in the site's language(s).

## 6. Close

Every row of `docs/assets.md` is "ready" (or "to provide" with an agreed date), the manifest has source
and licence for everything, costs added to `docs/state.md`. Ready assets are copied or imported into the
project in `build`.
