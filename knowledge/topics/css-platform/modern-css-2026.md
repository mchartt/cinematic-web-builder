---
title: Modern CSS and platform features (Baseline, 2026)
area: css-platform
aliases: [baseline, new css, nesting, has, container queries, subgrid, scope, css features, css moderno, novita css]
---
# Modern CSS and platform features (Baseline, 2026)

**Baseline** (web-features project) says when a feature works in all major engines: *newly
available* (all current browsers) and *widely available* (30 months later). Pick a target in
`browserslist` (`browserslist-config-baseline`) and use features at or below it; progressively
enhance above it.

## Widely available, use freely

Grid and subgrid · flexbox `gap` · custom properties · `clamp()`/`min()`/`max()` · `:is()` `:where()`
· `:has()` (parent selector) · container size queries · CSS nesting · cascade layers (`@layer`) ·
`aspect-ratio` · logical properties · `color-mix()` · OKLCH/OKLab · `accent-color` · `inert` ·
`<dialog>` · `:focus-visible` · `text-wrap: balance` · `light-dark()` · `popover` attribute.

## Newly available 2024–2025 (enhance with care, check your target)

- **View transitions**, same-document; cross-document (`@view-transition { navigation: auto; }`) in Chromium and Safari.
- **Scroll-driven animations** (`animation-timeline: scroll()/view()`): Chromium 115+, Safari 26; Firefox behind flag in 2026. Provide a non-animated fallback.
- **Anchor positioning** (`anchor-name`, `position-anchor`, `position-try`): Chromium 125, Safari 26, Firefox 147.
- `@scope` (Baseline Dec 2025), `contrast-color()` (Baseline Dec 2025), `text-wrap: pretty`,
  `@starting-style` and `transition-behavior: allow-discrete` (animate from `display: none`),
  `field-sizing: content`, `interpolate-size: allow-keywords` (animate to `auto`).
- LCP and INP measurable in all engines (Safari 26.2).

## Patterns worth knowing

```css
/* Parent-aware styling */
.card:has(img) { grid-template-rows: auto 1fr; }
/* Component that adapts to its container */
.card-list { container-type: inline-size; }
@container (min-width: 40rem) { .card { grid-template-columns: 1fr 2fr; } }
/* Layers keep resets, tokens, components and utilities in order */
@layer reset, tokens, base, components, utilities;
```

## Sources

- web.dev blog "New to the web platform" (monthly), Interop 2025, webstatus.dev.
- `open/webdev-learn/css/` (complete web.dev Learn CSS course, 2023 snapshot).
