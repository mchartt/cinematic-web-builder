---
title: Type anatomy and classification
area: typography
aliases: [typeface, font family, serif, sans serif, x-height, glyph, tipi di carattere, graziato, bastoni]
---
# Type anatomy and classification

## Vocabulary

- **Typeface**: the design (Inter). **Font**: one style file (Inter Bold). **Family**: all styles.
  **Glyph**: one drawn shape (a, ﬁ, →). **Variable font**: one file with axes (weight, width, optical size).
- **x-height**: height of lowercase; high x-height reads larger at small sizes (good for UI).
- **Cap height, ascender, descender, baseline, counter, stroke contrast, terminal, aperture.**
  Open apertures (e, c, a) stay legible small and in low light.
- **Optical size**: designs tuned for small or large sizes (`font-optical-sizing: auto`).

## Classification (useful for pairing)

| Class | Character | Typical web use |
|---|---|---|
| Humanist / old-style serif | calm, literary | long reading, editorial |
| Transitional / didone serif | high contrast, elegant | fashion, luxury display (large sizes only) |
| Slab serif | sturdy, mechanical | headlines with character |
| Grotesque / neo-grotesque sans | neutral, modern | UI, corporate, everything |
| Geometric sans | clean, constructed | tech, brands, display |
| Humanist sans | friendly, readable | UI, public services |
| Monospace | technical | code, data, labels |
| Display / script / decorative | loud | logos and short headlines only |

## Choosing for the screen

Generous x-height, open apertures, clear distinction between Il1 and O0, robust hinting or high
resolution rendering, many weights, real italics, tabular figures for prices and tables
(`font-variant-numeric: tabular-nums`), language coverage for every locale you ship.

## Sources

- Golombisky and Hagen (type vocabulary and categories); Ambrose and Harris (typography).
- `open/webdev-learn/design/typography.md`, `open/webdev-learn/css/typography.md`.
