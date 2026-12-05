---
name: model-3d
description: "Designs, makes, optimises and puts on a website photoreal 3D models (source textures up to 4K): decides whether 3D is worth it and which medium (poster, video, CSS 3D, model-viewer, three.js), picks the lane per asset (Blender scripted with bpy, AI generation plus Blender clean-up, licensed assets), models at real scale, bakes PBR maps, renders a Cycles poster, exports glTF/GLB, makes phone and desktop variants within budgets (triangles, MB, draw calls, GPU memory, FPS) with Meshopt/Draco/KTX2, integrates with three.js, React Three Fiber, Next.js or Astro with poster fallback and reduced motion, and plans an A/B test of its impact. Triggers: \"add a 3D model\", \"3D product viewer\", \"make it in Blender\", \"photoreal 3D\", \"optimise this GLB\", \"the model is too heavy\", \"three.js scene\", \"modello 3D\", \"crea un modello 3D\", \"oggetto 3D ultra realistico\", \"texture 4K\", \"fallo in Blender\", \"ottimizza il modello\", \"vetrina 3D\"."
metadata:
  version: "3.6.1"
---

# 3D models for the site

Goal: every 3D element on the site **answers a visitor question, looks real, stays within budget on a
phone and degrades to a good image**. Reply in the user's language; explain choices to non-experts
in one or two plain sentences (what it costs, what it buys).

Inputs: `docs/brief.md`, `docs/goals.md` (non-functional requirements), `docs/design.md` and
`DESIGN.md` (art direction, light, palette), `docs/architecture.md` (stack), `assets/manifest.json`.
Output: `docs/3d.md` (template: `references/3d-brief.md`), models in `assets/models/` (source) and
the site's public models folder (variants), posters, manifest rows.

Knowledge (search with `node ../../knowledge/kb.mjs search "<words>"` or read directly):
`3d/when-to-use-3d`, `3d/modelling-and-topology`, `3d/pbr-materials-and-textures`,
`3d/lighting-and-rendering`, `3d/gltf-web-pipeline`, `3d/threejs-integration`, `3d/math-for-3d`,
`3d/optimising-3d-assets`, `3d/measuring-3d-impact`, `3d/sourcing-3d-models`. For the photoreal
look inside a cinematic three.js scene, `../cinematic-ui/references/vfx-threejs.md` is the reference;
do not duplicate it.

## Phases

| # | Phase | Output | Gate |
|---|---|---|---|
| 1 | 3D brief | `docs/3d.md` §1–2 | person approves the medium |
| 2 | Lane per asset | `docs/3d.md` §3 | cost quote approved if paid |
| 3 | Model | `.blend` + source GLB | silhouette check |
| 4 | UV and PBR textures | baked maps at 4K | material check under page light |
| 5 | Light and poster | Cycles poster | `design-critic` on the poster |
| 6 | Export and variants | GLB per tier | `check-3d-budget.mjs` passes |
| 7 | Integrate | component or page | `3d-artist` review + `qa-tester` FPS |
| 8 | Verify and measure | `docs/3d.md` §6–7 | budgets, FPS, a11y; A/B plan |

Record progress in `docs/state.md` after each phase.

## 1. 3D brief: is 3D worth it, and which kind?

Ask (one question at a time, `../../shared/question-protocol.md`):
1. Which **visitor question** needs a viewpoint they choose? ("see the back", "the size in my
   hand", "how it opens"). No question → recommend a Cycles poster or a turntable video and stop here.
2. What is the object, its **real dimensions** and materials? Is it the client's **real product**
   (then the model must be faithful: CAD, scan, or measured modelling, never invented)?
3. Where on the page, how large, from which angles, does it move with scroll?
4. Target devices and the share of phone traffic (`docs/goals.md`).

Then propose the **lightest medium that answers the question** (table in `3d/when-to-use-3d`):
poster → video → CSS 3D → `<model-viewer>` → three.js → WebXR. Say what each heavier step buys.
"Ultra-realistic 4K" means **4K source textures and a 4K-capable poster**; on the web the model ships
at 2K on desktop and 1K on phones. If realism and performance conflict, say so and show the
trade-off with numbers (phase 6), never hide it.

## 2. Choose the lane per asset

`references/lanes.md` has the decision rules, the commands and the costs. Summary:

- **Lane 1, Blender scripted (default)**: reproducible `bpy` script, real scale, clean topology,
  4K bakes, poster from the same scene. Template: `scripts/blender-model.py` (procedural ceramic
  vase: lathe, Smart UV, procedural material baked to Base Color, Roughness, Normal, GLB, poster).
  Runs with the Blender MCP on the person's computer (`execute_blender_code`), with
  `blender -b -P script.py -- args`, or with `pip install bpy`.
- **Lane 2, AI generation + Blender clean-up**: Meshy (plugin `meshy-3d-agent`), Higgsfield 3D, or
  similar for organic props and concepts. Quote the cost and wait for a yes; then always clean up in
  Blender (`3d/sourcing-3d-models`): scale, retopology or decimation, re-bake without baked light.
- **Lane 3, licensed asset**: Poly Haven / ambientCG (CC0), Sketchfab (check CC BY / NC), client CAD.
  Record source, author, licence and changes in `assets/manifest.json` via the `assets` skill.

## 3. Model

Follow `3d/expert-modelling-process` (the senior sequence) and `3d/modelling-and-topology` (the rules):

1. **Reference first**: 3–5 references and real dimensions in `docs/3d.md`; proportions from the
   references, never from memory (human figure ≈ 7.5 heads).
2. **Blockout** with primitives; check silhouette and ratios on a render before any detail.
3. **Structure as the real thing is made**: a body with plates cut and thickened from its surface
   (skeleton + Skin modifier, then Solidify), turned parts lathed, sheet parts thickened; gaps at joints.
4. **Bevels and weighted normals** on every edge; detail in maps, not in triangles.
5. **Render, look, fix**: after every step render a 4-view contact sheet (front, side, three-quarter,
   close-up) at 16 samples + denoiser, open it, write the fix list in `docs/3d.md`, fix the biggest error
   first. You model blind: a step is done only when you have looked at its render.

Metres, applied transforms, modifiers live until export. Keep the script split into re-runnable functions
and the `.blend` and sources in `assets/models/source/` (never in the public folder). Original designs
only: no existing character, product or trademarked look, even renamed.

## 4. UV and PBR textures

Follow `3d/pbr-materials-and-textures`: unwrap after applying scale, even texel density, island
margin ≈ 0.007; Base Color without light; Roughness/Metallic/Normal as Non-Color; bake at 4096 px;
procedural nodes **must** be baked (glTF cannot carry them). Variation in roughness and colour is
what reads as real.

## 5. Light, poster and the pre-rendered lane

Follow `3d/lighting-and-rendering`: environment + soft key + fill + rim, long lens, contact shadow,
AgX in Blender **and** `AgXToneMapping` in the page. Render the poster from the exact opening
camera, 2× the displayed width, denoised; export AVIF/WebP in two widths. Ask `design-critic`
(clean context, poster + `docs/design.md`) whether it fits the art direction and looks real.

When the camera path is fixed and realism matters more than interaction, use the **Cycles image
sequence** lane instead of realtime: 24–90 frames along the scroll path, 16–64 samples + denoiser,
960–1600 px, frames on a canvas driven by scroll, first frame as poster and reduced-motion fallback
(table and numbers in `3d/expert-modelling-process`). Over ~60 frames, encode a video with ffmpeg.

## 6. Export and web variants

```bash
cd skills/model-3d/scripts && npm install            # once
node optimize-model.mjs <source.glb> --out <public/models/name> --tiers phone,desktop \
     --codec quantize|meshopt|draco --textures webp|avif|ktx2 [--max-triangles N]
node check-3d-budget.mjs <public/models/name-phone.glb> --tier phone
node allocate-3d-budget.mjs plan.json                 # several models sharing one page budget
```

Budgets, codecs and the CSP consequence of WebAssembly decoders: `references/web-pipeline.md`.
Default codec `quantize` (no decoder, strict CSP); choose `meshopt` when the size gain matters and
the CSP can allow `'wasm-unsafe-eval'`; KTX2 when GPU memory is the limit (many or large textures).
Write the Pareto choice (variants tried, sizes, quality) in `docs/3d.md` §5 (`3d/optimising-3d-assets`).

## 7. Integrate

Start from `example/index.html` (plain HTML) or `references/integration.md` (React Three Fiber in
Next.js, Astro island, plain three.js in React like the plugin's portfolio). Non-negotiable:
- poster first as LCP, fixed aspect ratio, 3D after `load` + idle; tier chosen before download;
- pixel ratio capped (1.5 phone, 2 desktop), render on demand, paused off screen and in hidden tabs;
- reduced motion: no autorotation, no scroll-driven camera; keyboard turning; `touch-action: pan-y`;
- no wheel zoom in a scrolling page; canvas `aria-hidden`, information in text and alt;
- decoders self-hosted and CSP updated when needed (`../secure-site/references/headers-csp.md`);
- dispose everything on unmount; retry a failed load once, then keep the poster.
For scroll-driven 3D shots inside a cinematic page, hand the camera to `scroll-film` / `cinematic-ui`.

## 8. Verify and measure

- `check-3d-budget.mjs` on every shipped GLB (also run by `verify`).
- FPS on real hardware while turning: desktop ≥ 60, mid-range phone ≥ 30 median
  (`window.__model3d.fps` pattern from the example; `qa-tester` scripts it with Playwright).
- `3d-artist` reviews topology, UVs, materials, light and the poster→3D hand-off (clean context).
- Accessibility: keyboard, reduced motion, alt text; Core Web Vitals unchanged (LCP is the poster).
- Plan the A/B test of the 3D viewer against the poster (`3d/measuring-3d-impact`): primary metric,
  guardrails, per-device analysis, sample size; record it in `docs/goals.md`.

## Never

- Never call a model done without opening its render; never recreate an existing character or design.
- Never invent the client's real product in 3D, or show a generated model as the real thing.
- Never ship the 4K source to the web, or preload a model before the poster.
- Never spend on a paid generator without a quote and a yes; never switch provider silently.
- Never leave a page without a working view when WebGL, the network or the decoder fails.
