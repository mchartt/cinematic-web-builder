---
title: When a website needs 3D, and which kind
area: 3d
aliases: [3d, three.js, threejs, webgl, model, 3d model, product viewer, css 3d, tilt, perspective, model-viewer, ar, augmented reality, webxr, modello 3d, modelli 3d, sito 3d, oggetto 3d, prodotto 3d, rendering, vetrina 3d, realta aumentata]
---
# When a website needs 3D, and which kind

Real-time 3D costs download, battery, GPU memory and engineering time. It earns them only when the
visitor learns or feels something a photo or a video cannot give. Decide with the question below
before choosing a tool; the `model-3d` skill records the answer in `docs/3d.md`.

## Principles

1. **3D must answer a visitor question.** "What does the back look like?", "how big is it next to my
   hand?", "how does the mechanism open?". If no question needs a viewpoint the visitor chooses,
   a rendered image or a short video carries the same craft at a fraction of the cost.
   Tazetdinov (ch. 1–2) frames 3D on the web as a tool that should solve a real problem,
   not a decoration; the plugin adopts that test.
2. **Pick the lightest medium that answers it.** From light to heavy:

   | Medium | Use when | Cost |
   |---|---|---|
   | Rendered poster (Blender Cycles) | one hero view is enough; also the fallback for every other row | one image, 50–250 KB |
   | Turntable or scroll video | a fixed path around the object is enough | 1–4 MB streamed |
   | CSS 3D (perspective, `preserve-3d`) | cards, flips, layered parallax, tilt; flat things in space | no download, compositor only |
   | `<model-viewer>` | a product to turn and place in AR, no custom scene | one web component, GLB + USDZ |
   | three.js scene | custom light, materials that change, scroll-driven camera, many objects, effects | 150–250 KB JS + assets |
   | three.js + WebXR / A-Frame | the visitor should walk around it or see it in their room | heavy; test on target devices |

3. **The poster is not optional.** Every 3D block ships a rendered image that is the LCP element, the
   view for browsers without WebGL2, for `Save-Data`, and the share image.
4. **Realism comes from light and material, not from polygon count** (Freeman, ch. 6;
   `skills/cinematic-ui/references/vfx-threejs.md`). Spend the budget on textures and environment light first.
5. **3D is a progressive enhancement.** The page reads and converts with 3D off.

## CSS 3D: depth without WebGL

Good for flat things moving in space: cards that tilt toward the pointer, two-sided cards, layered
dioramas, isometric showcases. Patterns adapted from the MIT-licensed
[web-designer-plugin](https://github.com/MickeyAlton33/web-designer-plugin) (Mickey Alton), rewritten
with the accessibility fixes the original lacks:

- **Tilt toward the pointer**: parent with `perspective: 1000px`, child with `transform-style:
  preserve-3d`; on `pointermove` set `rotateX/rotateY` within ±8° (the source uses ±10°: more reads
  as wobble), write the transform once per animation frame, reset on `pointerleave`. Only for
  `(hover: hover)`; nothing under `prefers-reduced-motion`.
- **Two-sided card**: `backface-visibility: hidden` on both faces, back face `rotateY(180deg)`.
  Flip on click and on `:focus-within`, never on hover alone: touch and keyboard users must reach
  the back. Both faces stay in the accessibility tree in reading order.
- **Layered parallax**: layers at different `translateZ` with compensating `scale`. Cap at 3–4
  layers; layers are composited, so each costs GPU memory at full size.
- **Text entering in perspective**: letters rotate in from `rotateX(-90deg)`, staggered 30–40 ms.
  Wrap the word in an element with the real text as its accessible name; split letters are `aria-hidden`.

## Do / Don't

- Do write in `docs/3d.md`: the visitor question, the chosen medium and why the lighter ones were not enough.
- Do keep the 3D block inside a fixed `aspect-ratio` box so loading never shifts layout.
- Don't put a three.js canvas behind body text: contrast changes as the scene moves (WCAG 1.4.3).
- Don't capture the wheel for zoom in a page that scrolls; zoom with buttons or pinch only.
- Don't add 3D to a page whose goal is fast reading (legal, docs, blog articles).

## Checklist

- [ ] Visitor question written; lighter media considered.
- [ ] Poster rendered and set as LCP; 3D loads after `load` + idle.
- [ ] Works with keyboard (turn with arrow keys) or offers the same information as text.
- [ ] `prefers-reduced-motion`: no autorotation, no camera moves on scroll.
- [ ] Within the 3D budget for phone and desktop (`check-3d-budget.mjs`).

## Numbers

- three.js core module ≈ 150–180 KB compressed; with loaders and controls ≈ 200–250 KB. That alone
  fills the JS budget of a brochure site (`performance/performance-budget.md`), so load it lazily.
- CSS tilt range ±5–8°; perspective 800–1200 px for cards.

## Sources

- Tazetdinov, *3D Web Development with Three.js and Next.js* (BPB, 2025), ch. 1–2, 5.
- Straccia, *Interactive Web Development with Three.js and A-Frame* (Orange AVA), ch. 6–8 (WebAR, WebVR, A-Frame).
- Freeman, *Mastering Blender 3D for Beginners*, ch. 6.
- web-designer-plugin by Mickey Alton (MIT), `skills/web-designer/design-patterns.md` §40–46.
- Google `<model-viewer>` documentation (modelviewer.dev).
