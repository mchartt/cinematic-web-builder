---
title: Grids and layout structure
area: visual-foundations
aliases: [grid system, 12 column, columns, gutters, modular grid, layout, griglia a colonne, impaginazione, layout]
---
# Grids and layout structure

A grid is a set of agreed alignment lines. It makes many pages feel like one site and speeds up
every later decision.

## Grid types

- **Manuscript (single column)**: long reading, articles. Measure 60–75 characters.
- **Column grid**: 12 columns on desktop (divisible by 2, 3, 4, 6), 8 on tablet, 4 on mobile.
- **Modular grid**: columns × rows; galleries, product listings, editorial covers.
- **Hierarchical / asymmetric**: deliberate broken grid for expressive brand pages; still uses
  hidden lines.
- **Baseline grid**: vertical rhythm from line height; good for editorial, optional elsewhere.

## Web implementation

```css
.page {
  --gutter: clamp(1rem, 2.5vw, 2rem);
  display: grid;
  grid-template-columns:
    [full-start] minmax(var(--gutter), 1fr)
    [content-start] min(72rem, 100% - 2 * var(--gutter)) [content-end]
    minmax(var(--gutter), 1fr) [full-end];
}
.page > * { grid-column: content; }
.page > .bleed { grid-column: full; }
```

Named lines give full-bleed and contained sections without wrapper divs. Use **container
queries** for components that live in columns of different widths.

## A reliable section layout

For a section that "must work today": a strong visual on one side or above, a headline that states
the benefit, 2–3 lines of supporting text, one call to action, generous space, everything aligned
to the same column edges. Variety comes from changing the visual and the scale, not the structure.

## Hierarchy inside the grid

Order of attention: size → contrast → position (top-left in LTR) → colour → motion. Put the most
important item where two strong lines cross. Keep related content in the same column.

## Do / Don't

- Do align text blocks to a shared left edge; ragged right is fine.
- Do let images bleed or break the grid on purpose, once per page.
- Don't stair-step blocks down the page with slightly different indents.
- Don't make every section the same 50/50 split; vary proportion (1/3–2/3, full-bleed, inset).

## Sources

- Golombisky and Hagen, *White Space Is Not Your Enemy* (layout, grids, hierarchy).
- web.dev, `open/webdev-learn/css/grid.md`, `open/webdev-learn/design/macro-layouts.md`.
