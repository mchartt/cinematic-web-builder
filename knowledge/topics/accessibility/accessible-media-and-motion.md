---
title: Accessible images, media and motion
area: accessibility
aliases: [alt text, captions, reduced motion, vestibular, autoplay, testo alternativo, sottotitoli, alt text immagini, video accessibili]
---
# Accessible images, media and motion

## Alternative text

- Informative image: say what matters in context in one short sentence ("Chef plating risotto at the pass").
- Functional image (inside a link or button): describe the action ("Open cart, 2 items").
- Decorative image: `alt=""` so it is skipped. Background images set in CSS are skipped by default.
- Complex image (chart, map, diagram): short `alt` plus a longer text equivalent nearby (data table,
  summary of the trend).
- Text in images: avoid; if unavoidable, repeat the text in `alt`.

## Video and audio

- Captions for every video with speech (burned-in is not enough: use a `<track kind="captions">`).
- Transcript for audio; audio description or a descriptive transcript when visuals carry meaning.
- No autoplay with sound; autoplaying muted video longer than 5 s needs a pause control (WCAG 2.2.2).
- Background video: `muted playsinline loop`, a visible pause button, a poster image, and no
  autoplay when `prefers-reduced-motion: reduce`.

## Motion

Vestibular disorders make large movement, parallax and zoom physically sickening for some people.

- Honour `prefers-reduced-motion: reduce`: remove travel, parallax, scrubbed camera moves and
  looping motion; keep opacity or colour changes and the same information.
- Never flash more than **3 times per second** (WCAG 2.3.1).
- Anything that moves for more than 5 s and starts automatically must be pausable.
- Scroll-driven sequences must not hijack scrolling speed or direction.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

The blanket rule is a safety net. Cinematic sites ship a composed still version instead
(see `skills/cinematic-ui` "two cuts" and [reduced motion](../motion/reduced-motion.md)).

## Sources

- W3C, *Understanding WCAG 2.2*: 1.1.1, 1.2.x, 2.2.2, 2.3.1, 2.3.3.
- `open/webdev-learn/accessibility/images.md`, `motion.md`, `video-audio.md`.
