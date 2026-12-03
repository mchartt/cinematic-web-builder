# The engine in the page

The engine (`../engine/`) is reusable code, written as JavaScript modules with no dependencies and no build step. It
is copied into the project (e.g. `site/src/scripts/scroll-film/` in Astro, or next to `index.html` in a site without a
framework) and used as is. For new behaviour, **add** a module (a strategy, an observer) instead of editing existing ones.

## 1. Parts and their pattern

| File | What it does | Pattern |
|---|---|---|
| `scroll-film.js` | Single entry point: `createScrollFilm({...})` assembles everything and drives the draw loop | Facade + Mediator |
| `frame-sequence.js` | Reads `film.json`: how many frames, where, what sizes | (data) |
| `frame-loader.js` | Downloads frames, few requests at a time, priority to what is needed now | State + Observer |
| `decoded-frame-window.js` | Keeps nearby frames decoded, within a memory budget | Proxy (cache) |
| `fit-strategies.js` | How to fit the frame to the screen: cover, contain, adaptive | Strategy |
| `film-renderer.js` | Draws a source on the canvas, knows nothing else | (single responsibility) |
| `playheads.js` | Smooth playhead, or chapter steps with reduced motion | Strategy |
| `scroll-progress-tracker.js` | Measures section progress (0–1) and notifies subscribers | Observer (subject) |
| `overlays.js` | Overlaid texts, chapter indicator, adaptive header, seam fade | Observer (observers) |
| `dev-contract.js` | `?jump` and `window.__ready` for automated checks | (contract) |
| `index.js` | What the engine exposes | |

Working example: `../engine/example/` (`prepare-example.py` creates a free synthetic film).

## 2. HTML structure

```html
<header class="site-header" id="site-header">…</header>

<section class="film" id="film" aria-label="Introduction">        <!-- tall: ~120vh per clip -->
  <div class="film__stage">                                         <!-- sticky at the top of the screen -->
    <canvas class="film__canvas" id="film-canvas" role="img"
            aria-label="Short description of what is shown, for screen readers"></canvas>
    <div class="film__seam-fade"></div>
    <div class="beat" data-beat-in="-0.1" data-beat-peak="0" data-beat-out="0.16">
      <h1>The brand's claim</h1>                                      <!-- first beat visible at scroll 0 -->
    </div>
    <div class="beat" data-beat-in="0.3" data-beat-peak="0.4" data-beat-out="0.52">…</div>
    <div class="beat" data-beat-in="0.72" data-beat-peak="0.84" data-beat-out="2">…</div>  <!-- out > 1.5: stays to the end -->
  </div>
</section>

<div class="after-film">…</div>                                      <!-- starts from the seam colour -->
```

Section height: about 120vh per 5 seconds of film is a good start (25 s → 600vh). Taller = slower film under the
finger. Tune by looking, not by formula.

## 3. Essential style

```css
.film { position: relative; height: 600vh; }
.film__stage { position: sticky; top: 0; height: 100vh; height: 100svh; overflow: hidden; }
.film__canvas { display: block; width: 100%; height: 100%; }
.film__seam-fade { position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(to bottom, transparent, var(--film-seam-color));
  opacity: var(--film-seam-fade, 0); }
.after-film { background: var(--film-seam-color); }
.beat { position: absolute; visibility: hidden; will-change: opacity, transform; }
```

The engine sets `--film-seam-color` on the page root (colour sampled by `assemble-film.py`) and `--film-progress` /
`--film-seam-fade` on the film section. Styles use them freely: fades, grain, vignettes that dissolve at the end.

Legibility over footage (white header with shadow, veil under beats): `finishing.md` §2.

## 4. Start

```js
import { createScrollFilm, shouldSkipSmoothScroll } from './scroll-film/index.js';

// Optional smooth scroll (Lenis): never with ?jump, checks must find the page still.
if (!shouldSkipSmoothScroll() && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const lenis = new Lenis({ lerp: 0.09 });
  const animate = (time) => { lenis.raf(time); requestAnimationFrame(animate); };
  requestAnimationFrame(animate);
}

createScrollFilm({
  section: document.getElementById('film'),
  canvas: document.getElementById('film-canvas'),
  filmInfoUrl: '/film/desktop/film.json',
  mobileFilmInfoUrl: '/film/mobile/film.json',      // optional: the vertical variant
  beats: document.querySelectorAll('.beat'),
  header: document.getElementById('site-header'),
  chapterIndicator: {
    labelElement: document.getElementById('chapter-label'),
    barElement: document.getElementById('chapter-bar'),
    chapters: [{ title: 'I. The threshold', startsAt: 0 }, { title: 'II. Inside', startsAt: 0.34 }],
  },
  onLoadingProgress: ({ loadedCount, totalCount }) => { /* visible loading bar */ },
});
```

Advanced options (all with a reasoned default in `scroll-film.js`): `fit` (`adaptive`, `cover`, `contain`),
`maxCropRatio`, `maxDevicePixelRatio`, `smoothingFactor`, `memoryBudgetMb` (`{ desktop: 160, mobile: 96 }`),
`mobileMediaQuery`.

In Astro: the script goes in a `ScrollFilm.astro` component with `<script>` (Astro bundles it and loads it only on that
page); frames in `public/film/…` so they are copied as is.

## 5. Reduced motion

If the OS asks for less motion, the engine uses the stepped playhead: the film rests on a still scene and changes at
each chapter boundary (declared chapter starts, or 5 even positions), beats appear without moving, Lenis must not
start. No extra page code needed.

## 6. Development contract

The engine implements it: `window.__ready` is `false` until the first frame is drawn (with `?jump`: until the whole
film is loaded and the target frame decoded and drawn). `shared/scripts/check-page.mjs` uses it for screenshots and
measurements. Decorative cursors that follow the mouse: hide them until the first real mouse move, or they appear
frozen top-left in automated screenshots.

## 7. Errors and fallbacks

- A frame that does not arrive never empties the canvas: the nearest available one is shown.
- If `film.json` cannot be read, `createScrollFilm` rejects: the page must have a readable static fallback (the first
  keyframe as the section's background image, with `alt`).
- Frames on another domain need CORS headers, otherwise the adaptive header disables itself (still readable thanks to the veil).
