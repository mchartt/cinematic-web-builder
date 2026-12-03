---
title: Semantic HTML and ARIA
area: accessibility
aliases: [aria, landmarks, roles, accessible name, screen reader, html semantico, lettore di schermo, etichette accessibili]
---
# Semantic HTML and ARIA

Assistive technology reads the accessibility tree, built from HTML semantics. Good HTML is
90 % of screen-reader support. ARIA patches the rest and is easy to misuse.

## The five rules of ARIA (paraphrased from the W3C)

1. If a native element does the job, use it instead of ARIA.
2. Do not change native semantics (`<h2 role="button">` is wrong; put a button inside the heading).
3. Every interactive ARIA control must work with the keyboard.
4. Never hide a focusable element (`aria-hidden="true"` or `role="presentation"` on something focusable).
5. Every interactive element needs an accessible name.

## Landmarks and structure

`<header>` (banner), `<nav>` (navigation, label it if there are several: `aria-label="Main"`),
`<main>` (one per page), `<aside>`, `<footer>` (contentinfo), `<search>` (2023+ element),
`<section>` with a heading. Heading levels describe the outline; do not pick them for size.

## Accessible names, in priority order

`aria-labelledby` → `aria-label` → native label (`<label for>`, `<caption>`, `<legend>`, `alt`) →
text content → `title` (last resort). Visible label text must be contained in the accessible name
(WCAG 2.5.3) so voice users can say what they see.

## Common states and properties

`aria-expanded`, `aria-pressed`, `aria-current="page"` (current nav link), `aria-selected`
(tabs), `aria-invalid` + `aria-describedby` (field errors), `aria-live="polite"` (status messages
such as "Added to cart"), `aria-busy` while loading.

## Do / Don't

- Do use `<button type="button">` for actions and `<a href>` for navigation.
- Do announce async results with a polite live region present in the DOM from page load.
- Don't add `role="button"` to a link; don't put `aria-label` on a `div` with no role.
- Don't write "image of" in `alt`; describe the content or purpose.
- Don't use ARIA to fix a design that hides labels; show the label.

## Quick audit

Open the browser's accessibility tree panel and check each control's role, name and state; run
axe-core; listen with VoiceOver (Cmd+F5) or NVDA for one key journey.

## Sources

- W3C, *Using ARIA* and *ARIA in HTML*; WAI-ARIA APG.
- `open/webdev-learn/accessibility/aria-html.md`, `open/webdev-learn/html/` in this knowledge base.
