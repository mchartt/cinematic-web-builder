---
title: Colour theory and building palettes
area: color
aliases: [colour, palette, harmony, complementary, analogous, 60-30-10, oklch, palette di colori, scegliere i colori, abbinare i colori, ruota dei colori]
---
# Colour theory and building palettes

## Colour properties

**Hue** (which colour), **saturation/chroma** (how intense), **value/lightness** (how light).
Hierarchy and legibility come from value first; hue is the least reliable signal (colour blindness
affects about 1 in 12 men).

## Harmonies

Monochromatic (one hue, many values: elegant, safe), analogous (neighbours: calm), complementary
(opposites: energy, use one as accent), split-complementary, triadic. On the web most palettes are
**one neutral ramp + one brand hue + one accent + semantic states**.

## Proportion

60–30–10 as a starting point: 60 % neutral surface, 30 % secondary (brand tint, imagery),
10 % accent reserved for action and focus. If the accent is everywhere, buttons stop standing out.

## Build palettes in OKLCH

OKLCH is perceptually uniform: equal lightness steps look equal, unlike HSL.

```css
:root {
  --brand-hue: 255;
  --neutral-50:  oklch(98% 0.005 var(--brand-hue));
  --neutral-900: oklch(22% 0.01 var(--brand-hue));
  --brand-500:   oklch(62% 0.17 var(--brand-hue));
  --brand-600:   oklch(54% 0.17 var(--brand-hue));
  --accent-500:  oklch(72% 0.17 45);
}
```

Tint neutrals slightly toward the brand hue so greys feel related. Generate 10–12 steps per ramp
(50–950). Check contrast on the actual pairs used, not on swatches.

## Screen and print

Screens are additive RGB; print is subtractive CMYK. Vivid screen colours (especially greens and
blues) may not print; Display-P3 screens show colours sRGB cannot. Provide sRGB fallbacks for P3.

## Sources

- Golombisky and Hagen (colour basics, palettes, colour spaces); Păduraru (colours, gradients).
- `open/webdev-learn/design/color.md`; Evil Martians, "OKLCH in CSS".
