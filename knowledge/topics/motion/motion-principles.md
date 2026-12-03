---
title: Motion principles, timing and easing
area: motion
aliases: [animation, easing, duration, micro-interactions, choreography, gsap, animazioni, movimento, tempi delle animazioni]
---
# Motion principles, timing and easing

Motion explains change: where something came from, where it went, what caused it. Motion that
explains nothing is noise and costs performance and accessibility.

## Jobs motion can do

Feedback (a press, a save) · orientation (page and state changes) · attention (one element at a
time) · continuity (shared element morph) · personality (brand rhythm) · storytelling (scroll-led sequences).

## Timing

| Kind | Duration |
|---|---|
| Micro-feedback (button, toggle) | 100–150 ms |
| Small UI (menus, tooltips) | 150–250 ms |
| Larger UI (dialogs, panels) | 250–400 ms |
| Page transitions | 300–500 ms |
| Brand / storytelling moments | 600–1200 ms, used rarely |

Exits are faster than entrances. Frequent actions get faster motion. App instruments settle in 120–240 ms.

## Easing

Ease-out (fast start, gentle stop) for entrances; ease-in for exits; ease-in-out for moves on screen.
Avoid linear except for continuous loops and scroll-linked progress. Springs feel physical for drags.

```css
--ease-out: cubic-bezier(0.22, 1, 0.36, 1);
--ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
```

## Choreography

One focal move at a time; stagger 30–60 ms between siblings; total sequence ≤ 1.2 s for an opening.
A hold (stillness) makes the next cut feel strong. No generic "fade-up 24 px" on every block.

## Sources

- Cinematic UI `references/editing-and-motion.md`, `references/film-grammar.md`; `kit/ease.js`.
- `open/webdev-learn/css/animations.md`, `transitions.md`.
