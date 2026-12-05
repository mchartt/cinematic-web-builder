---
title: The expert modelling process: from reference to photoreal, with a render-and-fix loop
area: 3d
aliases: [modelling process, modeling workflow, blockout, proportions, reference, turnaround, hard surface, armor, armour, character, humanoid, skin modifier, edge wear, weathering, render loop, self check, cycles sequence, image sequence, render sequence, realtime or prerendered, processo di modellazione, proporzioni, sbozzo, riferimenti, armatura, personaggio, usura, sequenza di render, render cycles, fotorealistico]
---
# The expert modelling process: from reference to photoreal, with a render-and-fix loop

Photoreal is not one trick. It is a sequence a senior artist follows every time, and each step
fixes a different reason why a model looks fake: wrong proportions, perfect edges, clean materials,
flat light. Claude models through scripts and cannot see the viewport, so the loop of rendering,
looking and fixing is part of the method, not an extra.

## Principles

1. **Reference first.** Before any geometry, write down 3–5 references (photos, measured drawings,
   anatomy charts) and the real dimensions in metres. With no reference, proportions come from memory,
   and memory makes heads too big and limbs too thin.
2. **Proportions before detail.** Block out with primitives and get the silhouette and the ratios right.
   For a human figure use about 7.5 heads of height. Shoulders are about 2 heads wide. Elbow at the waist,
   wrist at the crotch, knee at the midpoint between hip and floor. Detail on wrong proportions is wasted.
3. **Structure follows the real object.** A suit of armour is plates over a body. It is not a body made of
   plates. Build the underlying form (skeleton plus skin modifier, or a base mesh), then cut and thicken
   the plates from its surface, with gaps where joints move. A product is built the way it is manufactured:
   turned parts are lathed, sheet parts are thickened, cast parts are bevelled.
4. **No perfect edges.** Every real edge catches light. Use bevels of 1–3 mm at real scale and weighted
   normals, or subdivision with support loops. A hard 90° edge reads as CG at once.
5. **Materials tell the history.** Base colour varies by ±5–10 %. Roughness varies more than colour.
   Edge wear goes where hands and impacts reach: convex edges, via an AO or curvature mask. Dirt and
   dust collect in cavities. Metal is metallic 1 or 0, never 0.5.
6. **Light like a studio.** Use an HDRI or strip softboxes, a key, a fill and a rim, plus a floor for
   contact shadows. Metals need large bright shapes to reflect (see `3d/lighting-and-rendering`).
7. **Render, look, fix: every iteration.** After each step render a cheap still from the page's camera
   and from a three-quarter view. Look at it (open the image), list what is wrong, fix the biggest error
   first. Stop when the fix list holds only details the page will not show.
8. **Originality.** Design your own silhouette, name and colour scheme. Never recreate an existing
   character, product or trademarked design, even renamed. A real client product is modelled only from
   the client's own references.

## Choosing the lane: realtime or pre-rendered

| Need | Lane | Why |
|---|---|---|
| The visitor rotates, configures or inspects the object | Realtime (glTF + three.js) | Interaction needs geometry in the page |
| A fixed camera path tied to scroll, maximum realism | **Cycles image sequence** (24–90 frames) or video | Path tracing, no GPU cost on the phone, works without WebGL |
| One hero image | Cycles still (poster) | Cheapest, best LCP |
| Both | Sequence or poster first, realtime loaded on demand | Fast first paint, interaction for those who want it |

Cycles sequence for scroll: 960–1600 px wide, 16–64 samples with the denoiser, AgX, JPEG/WebP at
quality 80. That is about 15–40 KB a frame at 960 px. Preload the first frame, lazy-load the rest, and
draw them on a canvas by scroll position. Turn the frames into a video (`ffmpeg -framerate 24 -i f%03d.jpg -c:v libx264 -crf 23 -pix_fmt yuv420p`) when there are more than ~60 frames.

## Do / Don't

- Do model at real scale in metres, and apply transforms before you bevel or solidify.
- Do keep the steps as named, re-runnable functions in the script (`build_body`, `cut_plates`, `materials`,
  `light`, `render`), so a fix reruns one step, not everything.
- Do render a contact sheet (4 views in one image) at each iteration: front, side, three-quarter, close-up.
- Do check the silhouette in black on white: if it does not read as the thing, no material will save it.
- Don't add detail (rivets, panel lines, decals) before the silhouette and proportions pass review.
- Don't trust a model you have not looked at. "It exported" is not "it looks right".
- Don't push bloom or emission to hide weak forms. Glow is the last 5 %.
- Don't ship a sequence without a static fallback frame for reduced motion.

## Checklist

- [ ] References and real dimensions written in `docs/3d.md` before modelling.
- [ ] Blockout reviewed: silhouette and proportions checked on a render, front and side.
- [ ] Structure is right: plates over a body, parts as manufactured, gaps where joints move.
- [ ] Every edge bevelled; no stray faces, fins or holes (check a close-up render).
- [ ] Materials: varied base colour and roughness, edge wear and cavity dirt, metals at metallic 1.
- [ ] Studio light or HDRI; metals reflect bright shapes; contact shadow on the floor.
- [ ] Render-look-fix loop done until only invisible details remain; fix list in `docs/3d.md`.
- [ ] Lane chosen with the table above; poster or first frame is the LCP image.
- [ ] Original design: no existing character, logo or trade dress.

## Numbers

- Human figure: about 7.5 heads tall; shoulders about 2 heads wide; arm span close to height.
- Bevel: 1–3 mm on hard props at real scale; 3–8 mm on large armour plates.
- Plate gap: 3–8 mm at joints; plate thickness 6–16 mm.
- Edge wear: covers 2–5 % of the surface, only on convex edges.
- Cycles preview: 16 samples plus the denoiser at 960×540 takes about 2 s a frame on a laptop CPU for
  ~30k triangles. Final render: 64–128 samples.

## Sources

- Freeman, *Mastering Blender 3D for Beginners*, ch. 2–4 (modelling, modifiers), ch. 5–6 (materials,
  realistic texturing), ch. 7 (natural assets, HDRI).
- Blender Manual: Modifiers → Skin, Solidify, Bevel, Subdivision Surface; Render → Cycles → Denoising.
- Loomis, *Figure Drawing for All It's Worth* (proportions in heads), as a reference for human ratios.
- This plugin's HALCYON test (Dec 2026): primitives with no body read as "strange"; skeleton plus plates
  cut from the skin read as armour at once.
