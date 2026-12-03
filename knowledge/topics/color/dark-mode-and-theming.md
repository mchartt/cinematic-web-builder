---
title: Dark mode and theming
area: color
aliases: [dark theme, prefers-color-scheme, light-dark, color-scheme, themes, tema scuro, modalita scura, temi]
---
# Dark mode and theming

## Rules

- Dark mode is a second palette, not inverted colours. Surfaces go dark grey (oklch ~18–24 %), not
  pure black, to keep elevation visible; text goes off-white (~92–96 %), not pure white.
- **Elevation in dark**: higher surfaces are lighter, not shadowed.
- Desaturate brand colours slightly on dark backgrounds; check every pair again for contrast.
- Respect the OS: `prefers-color-scheme`, plus a manual toggle saved per visitor.
- Tell the browser: `color-scheme: light dark;` so form controls and scrollbars adapt.

```css
:root {
  color-scheme: light dark;
  --surface: light-dark(oklch(99% 0.003 255), oklch(20% 0.01 255));
  --text:    light-dark(oklch(22% 0.01 255),  oklch(94% 0.005 255));
}
[data-theme="dark"]  { color-scheme: dark; }
[data-theme="light"] { color-scheme: light; }
```

`light-dark()` is Baseline (2024). Images: provide darker variants or reduce brightness slightly;
logos need a light version.

## Theming architecture

Primitive tokens (raw colours) → semantic tokens (surface, text, action) → component tokens. Only
semantic tokens change between themes. See [tokens in three tiers](../design-systems/design-tokens.md).

## Sources

- `open/webdev-learn/design/theming.md`; MDN `light-dark()`.
