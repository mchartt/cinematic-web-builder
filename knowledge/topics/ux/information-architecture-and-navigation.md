---
title: Information architecture and navigation
area: ux
aliases: [ia, sitemap, navigation, menu, card sorting, breadcrumbs, wayfinding, menu confuso, navigazione, struttura del sito]
---
# Information architecture and navigation

## Build the structure

1. Inventory content (existing pages, documents, FAQs, product data).
2. Group by the visitor's mental model, not the org chart. Quick **card sort** with 5 people or
   the client's staff.
3. Name groups with the visitor's words (from searches and reviews).
4. Draw the **sitemap**: depth ≤ 3 clicks for top tasks; 5–7 top-level items.
5. Test with a **tree test**: "Where would you find the cancellation policy?"

## Navigation patterns

| Pattern | When |
|---|---|
| Horizontal top nav (5–7 items) | most marketing sites on desktop |
| Mega menu | large catalogues; group with headings, keep it keyboard-operable |
| Hamburger / drawer | mobile; keep the primary CTA visible outside it |
| Bottom tab bar | mobile web apps with 3–5 primary destinations |
| Sidebar | apps, docs, dashboards |
| Breadcrumbs | hierarchies deeper than 2 levels |
| Search | > ~50 pages, catalogues, docs |
| Footer "fat" nav | secondary links, legal, contact, sitemap |

## Wayfinding rules

Show where I am (`aria-current="page"` + visual state), where I can go, how to go back. Logo links
home. Same nav order on every page. Primary action (Book, Buy, Contact) visually distinct in nav.

## Sources

- Păduraru (navigations, navbars, sidebars, footers); *How To Website Design 2026* (site architecture).
- `open/webdev-learn/design/` (macro and micro layouts).
