---
title: Gradients, shadows and surface materials
area: color
aliases: [gradient, shadow, elevation, glassmorphism, neumorphism, specular, grain, sfumature, ombre, materiali, vetro]
---
# Gradients, shadows and surface materials

## Elevation system (L0–L3)

Define a few surface levels and use them consistently: L0 page, L1 card/section, L2 popover/menu,
L3 dialog. Express elevation with **lightness change + a soft layered shadow + a 1 px specular
hairline** rather than heavy borders.

```css
--shadow-1: 0 1px 2px oklch(0% 0 0 / 0.06), 0 1px 1px oklch(0% 0 0 / 0.04);
--shadow-2: 0 4px 12px oklch(0% 0 0 / 0.08), 0 2px 4px oklch(0% 0 0 / 0.05);
--shadow-3: 0 16px 40px oklch(0% 0 0 / 0.14), 0 4px 10px oklch(0% 0 0 / 0.06);
--hairline: inset 0 1px 0 oklch(100% 0 0 / 0.08);
```

Shadows should share one light direction. Coloured shadows (tinted toward the surface below) feel
more natural than grey.

## Gradients

Interpolate in OKLCH to avoid grey dead zones: `linear-gradient(in oklch, …)`. Use gradients as
light (a glow from one side), as material (subtle top-to-bottom), or as data. Gradient text and
purple-blue glows on dark backgrounds are a 2024–26 template tell; use only with intent.

## Materials

Glass (`backdrop-filter: blur()`) needs enough opacity behind text to keep contrast; grain and
noise add warmth but raise file size and can lower contrast; real photographic texture beats fake.

## Sources

- Păduraru (gradients, shadows); Cinematic UI `references/framer-craft.md` (L0–L3 optical craft).
