---
title: Layout techniques: flex, grid, container queries, intrinsic design
area: css-platform
aliases: [flexbox, css grid, intrinsic layout, auto-fit, minmax, responsive layout, impaginazione css, flexbox, griglia css]
---
# Layout techniques

- **Flexbox**: one dimension, content-sized items (nav bars, button groups, media objects).
- **Grid**: two dimensions or alignment across rows (page layouts, galleries, forms).
- **Intrinsic grids** without breakpoints:
  `grid-template-columns: repeat(auto-fit, minmax(min(18rem, 100%), 1fr));`
- **Subgrid** aligns card internals across a row: `grid-template-rows: subgrid; grid-row: span 3;`.
- **Container queries** for components; **media queries** for page-level changes and user
  preferences (`prefers-reduced-motion`, `prefers-color-scheme`, `prefers-contrast`, `hover`, `pointer`).
- **Stack, cluster, sidebar, switcher, cover, frame** (Every Layout primitives) cover most needs
  with a few lines each.
- Avoid fixed heights on text containers; use `min-block-size`. Use `dvh`/`svh` for mobile full-height sections.

## Sources

- `open/webdev-learn/css/flexbox.md`, `grid.md`, `container-queries.md`, `layout.md`.
- Heydon Pickering and Andy Bell, *Every Layout* (concepts).
