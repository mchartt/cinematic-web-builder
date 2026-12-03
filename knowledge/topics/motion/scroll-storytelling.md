---
title: Scroll storytelling and scroll-driven animation
area: motion
aliases: [scrollytelling, scroll film, parallax, pinned sections, scroll timeline, gsap scrolltrigger, racconto allo scorrimento, animazioni allo scroll, sito cinematografico]
---
# Scroll storytelling and scroll-driven animation

## Grammar

Scroll is the playhead. A sequence has an **opening** (hook within 1 s), a **pinned hold** where
the subject changes state, a **cut** (mask wipe, depth push, hard contrast cut) and a **payoff**
that moves the story. Long text stays in normal flow; the reader owns scroll speed.

## Implementations

| Need | Tool |
|---|---|
| Simple reveal or progress bar | CSS `animation-timeline: view()` / `scroll()` |
| Pinned multi-step scenes | GSAP ScrollTrigger, or the plugin's `kit/reel.js` |
| Frame sequence (film) | canvas + preloaded frames (`skills/scroll-film` engine, `kit/sequence.js`) |
| Live 3D | Three.js stage (`kit/stage.js`) only when depth is the idea |

## Rules

- Never hijack scroll speed or direction; avoid scroll-jacking libraries that remap wheel events.
- Respect `prefers-reduced-motion`: composed stills, natural scroll, same information.
- Performance: animate `transform` and `opacity` only; avoid layout properties; keep main thread
  free (target long frames < 50 ms); preload frames progressively.
- Mobile: shorter sequences, smaller frame sets, test on a mid-range Android.
- Proof: check rendered state at progress 0, 0.25, 0.5, 0.75, 1 on the served URL.

## Sources

- Cinematic UI (`references/storyboard.md`, `references/editing-and-motion.md`, motion proof).
- `skills/scroll-film/references/` (the plugin's film engine).
