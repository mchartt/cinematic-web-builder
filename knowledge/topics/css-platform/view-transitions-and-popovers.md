---
title: View transitions, popover, dialog and anchor positioning
area: css-platform
aliases: [view transition api, page transitions, popover api, dialog element, tooltip, anchor, transizioni tra pagine, finestre di dialogo, popup]
---
# View transitions, popover, dialog and anchor positioning

## View transitions

Morph between states or pages without a framework.

```css
@view-transition { navigation: auto; }            /* multi-page sites, same origin */
.product-photo { view-transition-name: product; } /* shared element across pages */
::view-transition-old(root), ::view-transition-new(root) { animation-duration: 250ms; }
@media (prefers-reduced-motion: reduce) { ::view-transition-group(*) { animation: none; } }
```

Same-document: `document.startViewTransition(() => updateDom())`. Names must be unique per page.

## Popover and dialog

- `popover` attribute: menus, tooltips, toasts. Top layer, light dismiss, Esc closes, no JS needed:
  `<button popovertarget="menu">Menu</button><div id="menu" popover>…</div>`.
- `<dialog>` + `showModal()`: modal with focus trap, `inert` background, Esc, `::backdrop`.

## Anchor positioning

```css
.trigger { anchor-name: --help; }
.tip { position: absolute; position-anchor: --help; position-area: top;
       position-try-fallbacks: flip-block; }
```

Use for tooltips and menus that must stay attached and in view; fall back to static placement.

## Sources

- MDN and web.dev documentation (2025–2026); WWDC 2025 session on Safari CSS features.
