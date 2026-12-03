---
title: Responsive design checklist
area: css-platform
aliases: [responsive, breakpoints, fluid design, mobile layout, viewport units, sito adattivo, schermi diversi, versione mobile]
---
# Responsive design checklist

- Content-first breakpoints (where the layout breaks), not device lists. Typical: 40 rem, 64 rem, 80 rem.
- Fluid type and space with `clamp()`; fewer breakpoints needed.
- Images: `srcset`/`sizes`, art direction with `<picture>`.
- Test widths: 280, 320, 360, 390, 430, 768, 1024, 1280, 1440, 1920; landscape phone; 200 % zoom.
- No horizontal scroll at 320 px (WCAG 1.4.10 reflow).
- Touch and pointer: `@media (hover: hover) and (pointer: fine)` for hover-only niceties.
- Tables, code blocks and wide media scroll inside their own region.
- Navigation collapses before it wraps; CTA stays visible.

## Sources

- `open/webdev-learn/design/` (web.dev Learn Responsive Design course).
