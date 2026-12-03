# Lane A: the film in pure code

The "film" is a sequence of scroll-driven scenes made of shapes, type, still images and masks. No video, no cost,
a light page. Tools: **GSAP** with **ScrollTrigger** (animations tied to scroll position; free also for commercial
use today) and **Lenis** (smooth scroll), or the Cinematic UI kit (`../../cinematic-ui/kit/reel.js`). Check GSAP's
current licence on the official site before delivering.

## 1. Wiring

```js
// Lenis moves the real page; ScrollTrigger must recalculate at every Lenis step.
const smoothScroll = new Lenis({ lerp: 0.09, smoothWheel: true });
smoothScroll.on('scroll', ScrollTrigger.update);
gsap.ticker.add((timeInSeconds) => smoothScroll.raf(timeInSeconds * 1000));
gsap.ticker.lagSmoothing(0);
```

Do not start Lenis with `?jump` (see `dev-contract.js`) or with reduced motion.

## 2. Vocabulary

Choose what tells THIS brand's journey; the concept walk-through is the storyboard.

| Effect | What the visitor sees | Recipe |
|---|---|---|
| **Letter-by-letter logo reveal** | The name rises one letter at a time | split into `<span>`, `gsap.from(letters, { yPercent: 120, stagger: 0.04, ease: 'power4.out' })` |
| **Pinned scene** | The screen holds while a shape grows, rotates, opens | `gsap.timeline({ scrollTrigger: { trigger: scene, pin: true, scrub: true, end: '+=140%' } })` |
| **Horizontal run** | Scrolling down, content slides sideways | translate a `width: max-content` track by `-(track.scrollWidth - innerWidth)`; child parallax with `containerAnimation`; `invalidateOnRefresh: true` |
| **Opening mask** | An image or line reveals from the top | `clip-path: inset(0 0 100% 0)` → `inset(0)` tied to scroll |
| **Velocity skew** | A ribbon of text tilts when scrolling fast | `ScrollTrigger.getVelocity()` clamped between −10 and 10 degrees |
| **Counters** | Numbers rise to the value (real values only) | trigger with `once: true` and `snap: { textContent: 1 }` |
| **Infinite ribbon** | A line scrolls forever | duplicated line, `xPercent: -50, repeat: -1, ease: 'none'` |
| **Kinetic type** | Slit-scan, blur-resolve, split-flap, odometer | Cinematic UI `kit/type-fx.js` |
| **Hard cut** | Mask wipe, depth push, contrast cut between scenes | Cinematic UI `kit/reel.js` `data-cut` |

## 3. Order law (the silent failure)

ScrollTriggers recalculate **in creation order**. Create ALL pinned scenes first, then ambient and background effects.
The other way round, effects compute their positions before the pinned scenes' added space exists and start thousands
of pixels early, with no visible console error.

## 4. Code structure

Even in pure code, separate by responsibility (`shared/design-patterns.md`):

```
src/scripts/motion/
├── smooth-scroll.js        Lenis + ScrollTrigger wiring (starts only when allowed)
├── scenes/
│   ├── hero-reveal.js      one function per scene: createHeroReveal(element) -> timeline
│   ├── horizontal-run.js
│   └── index.js            scene registry: type -> function (Factory)
└── setup-motion.js         creates pinned scenes, THEN ambient effects (order law)
```

Each scene is declared in HTML with `data-scene="hero-reveal"`: `setup-motion.js` reads the registry and creates the
scenes. New scene = new file + one registry line.

## 5. Performance and accessibility

- Only properties the GPU animates without relayout: `transform` and `opacity` (plus `filter`, `clip-path` carefully).
- `will-change` only on the few moving elements.
- No measurement reads (`getBoundingClientRect`, `offsetHeight`) inside per-frame functions.
- With `prefers-reduced-motion: reduce`: no pinned scenes or horizontal runs; content appears with a simple fade
  (the composed still cut).
- Development contract: with `?jump` call `ScrollTrigger.update()`, set each scroll-linked animation's progress
  explicitly, then `window.__ready = true`.
- Same jank meter as Lane B (`check-page.mjs jank`).
