---
title: Keyboard access and focus management
area: accessibility
aliases: [focus ring, tab order, focus trap, skip link, roving tabindex, navigazione da tastiera, tasto tab, focus visibile, ordine del focus]
---
# Keyboard access and focus management

If a site works with the keyboard it usually works with switches, voice control and screen readers
too. Keyboard support is the cheapest accessibility win and the one custom UI breaks most.

## Principles

- **Native first.** `<button>`, `<a href>`, `<input>`, `<select>`, `<details>`, `<dialog>` and
  `popover` give focus, keys and semantics for free. A `div` with `onclick` gives none of them.
- **DOM order is tab order.** Lay out with CSS grid or flex while keeping the source order logical.
  Never use positive `tabindex`.
- **Focus is always visible** and has 3:1 contrast against what surrounds it.
- **Focus goes where the person expects**: into a dialog when it opens, back to the trigger when it
  closes, to the new content after a client-side route change.

## Expected keys

| Widget | Keys |
|---|---|
| Link | Enter |
| Button | Enter, Space |
| Checkbox / switch | Space |
| Radio group, tabs, menu, listbox | Arrow keys move within; Tab leaves the group (roving `tabindex`) |
| Dialog | Esc closes; Tab cycles inside (native `<dialog>` with `showModal()` does this) |
| Disclosure / accordion | Enter or Space toggles; `aria-expanded` reflects state |
| Combobox / autocomplete | Down opens, arrows move, Enter selects, Esc closes |

## Do / Don't

- Do style `:focus-visible`, for example `outline: 2px solid var(--color-focus); outline-offset: 2px`.
- Do add a skip link (`<a class="skip" href="#main">Skip to content</a>`) visible on focus.
- Do set `scroll-padding-top` to the sticky header height so focused targets are not hidden (WCAG 2.4.11).
- Do use `inert` on the page behind a modal if you do not use `<dialog>`.
- Don't remove outlines globally. Don't trap focus outside modals. Don't open menus on hover only.
- Don't move focus on page load except to an error summary after a failed submit.

## Example: accessible disclosure

```html
<button aria-expanded="false" aria-controls="faq-1">Shipping times</button>
<div id="faq-1" hidden>Orders leave within 2 working days.</div>
<script>
  document.querySelectorAll('[aria-controls]').forEach((button) => {
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!open));
      document.getElementById(button.getAttribute('aria-controls')).hidden = open;
    });
  });
</script>
```

## Test

1. Unplug the mouse. Tab from the address bar to the footer. Every interactive element is reached,
   in a sensible order, with a visible ring.
2. Open and close every menu, dialog, carousel and form with keys only.
3. Check that nothing is focused while invisible (off-canvas menus need `inert` or `hidden`).

## Sources

- W3C WAI, *ARIA Authoring Practices Guide* (w3.org/WAI/ARIA/apg).
- `open/webdev-learn/accessibility/focus.md` and `keyboard-focus.md` in this knowledge base.
