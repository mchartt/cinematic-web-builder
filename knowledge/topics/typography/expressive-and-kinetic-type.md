---
title: Expressive and kinetic typography
area: typography
aliases: [kinetic type, oversized type, type as image, variable font animation, split text, tipografia espressiva, testo animato]
---
# Expressive and kinetic typography

Type is not only for reading: at large sizes it becomes image, structure and motion.

## Patterns

- **Oversized wordmark or headline** cropped by the viewport or overlapped by a subject
  (type–subject depth: text behind a cut-out portrait).
- **Mixed weights or widths** in one headline to stress one word.
- **Vertical or rotated labels** as structure in editorial layouts.
- **Kinetic reveals**: blur-resolve, slit-scan, split-flap, odometer numbers, read-fill on scroll.
  The plugin ships 44 performances in `skills/cinematic-ui/kit/type-fx.js`.
- **Variable axes on scroll or hover** (weight, width) for subtle life.

## Rules

- The real headline is real DOM text from first paint; animation enhances it. Never put the only
  copy of a headline inside canvas or SVG paths without an accessible text equivalent.
- One kinetic performance per view; land within ~1.2 s; respect reduced motion (show final state).
- Keep body text calm. Expressive type is for 1–10 words.
- Check line breaks at every width; use `text-wrap: balance` and manual `<br>` only for display.

## Sources

- Cinematic UI, `skills/cinematic-ui/references/type-motion.md`, `kit/type-fx.js`.
- Golombisky and Hagen ("type: not just for reading").
