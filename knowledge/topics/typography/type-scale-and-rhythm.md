---
title: Type scale, line length and vertical rhythm
area: typography
aliases: [modular scale, fluid type, clamp, line height, measure, leading, dimensioni del testo, scala tipografica, interlinea, lunghezza della riga]
---
# Type scale, line length and vertical rhythm

## Numbers that matter

| Setting | Body text | Headings |
|---|---|---|
| Size | 16–20 px (1–1.25 rem); never below 16 px for body on mobile | scale steps |
| Line height | 1.5–1.7 | 1.05–1.25 (larger type needs less) |
| Measure | 45–75 characters (`max-width: 65ch`) | 10–20 words per line max |
| Paragraph spacing | 0.75–1.25 em | space above > space below |
| Letter spacing | 0 for body | slightly negative for very large display; positive for small caps labels |

## Modular scale

Pick a ratio and generate steps: 1.2 (minor third, dense UI), 1.25 (major third, most sites),
1.333 (perfect fourth, editorial), 1.5+ (expressive brand). Make it fluid between two viewports:

```css
:root {
  --step-0: clamp(1rem, 0.95rem + 0.25vw, 1.125rem);
  --step-1: clamp(1.25rem, 1.15rem + 0.5vw, 1.5rem);
  --step-2: clamp(1.56rem, 1.4rem + 0.8vw, 2rem);
  --step-3: clamp(1.95rem, 1.7rem + 1.3vw, 2.66rem);
  --step-4: clamp(2.44rem, 2rem + 2.2vw, 3.55rem);
  --step-5: clamp(3.05rem, 2.3rem + 3.8vw, 5.5rem);
}
h1 { font-size: var(--step-5); line-height: 1.05; text-wrap: balance; }
p  { font-size: var(--step-0); line-height: 1.6; max-width: 65ch; text-wrap: pretty; }
```

Always include a `rem` part in `clamp()` so text still grows with user zoom (WCAG 1.4.4).

## Rhythm

Use the line height as a unit for vertical spacing between blocks. Headings sit closer to the text
they introduce than to the text above them (proximity).

## Sources

- `open/webdev-learn/design/typography.md`; Utopia fluid type method (utopia.fyi).
- Golombisky and Hagen (typesetting lengthy copy).
