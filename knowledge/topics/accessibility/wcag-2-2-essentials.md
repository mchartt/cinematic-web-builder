---
title: WCAG 2.2 essentials for websites
area: accessibility
aliases: [wcag, a11y, contrast ratio, success criteria, AA, contrasto del testo, testo difficile da leggere, leggibilita, requisiti accessibilita]
---
# WCAG 2.2 essentials for websites

WCAG 2.2 (W3C Recommendation, October 2023; also ISO/IEC 40500:2025) is the legal and practical
baseline in 2026. Target **Level AA**. WCAG 3.0 is still a Working Draft (latest: September 2026) and
does not replace WCAG 2; do not design to WCAG 3 requirements yet.

## The four principles (POUR)

- **Perceivable**: every piece of information reaches at least one sense the person has. Text
  alternatives, captions, enough contrast, content that survives zoom and reflow.
- **Operable**: everything works with a keyboard, a pointer, a switch or voice. No time traps, no
  seizures, visible focus, targets large enough.
- **Understandable**: plain language, predictable behaviour, errors explained and easy to fix.
- **Robust**: valid semantics so assistive technology can read names, roles, states and values.

## Contrast ratio for body text and UI

| What | Minimum (AA) | Enhanced (AAA) |
|---|---|---|
| Body text (< 24 px, or < 18.66 px bold) | **4.5:1** | 7:1 |
| Large text (≥ 24 px, or ≥ 18.66 px bold) | **3:1** | 4.5:1 |
| UI component boundaries, icons that carry meaning, focus indicators | **3:1** against adjacent colours | — |
| Disabled controls, logos, pure decoration | no requirement | — |

Contrast is computed from relative luminance in sRGB. Check every text/background pair of the
design tokens once (the plugin hook does this on `tokens.css`) and every pair over images by eye,
using a scrim when the photo varies.

## The criteria that fail most often on real sites

1. 1.1.1 Non-text content: images without `alt`, icon buttons without a name.
2. 1.4.3 Contrast (minimum): grey-on-white body text, text over photos.
3. 2.4.7 Focus visible: `outline: none` with no replacement.
4. 1.3.1 Info and relationships: headings that are only bold text, tables built with divs,
   inputs without `<label>`.
5. 2.1.1 Keyboard: custom dropdowns, carousels and modals that trap or skip focus.
6. 4.1.2 Name, role, value: `div` buttons, toggles without `aria-pressed` or `aria-expanded`.
7. 1.4.10 Reflow: horizontal scrolling at 320 CSS px wide (400 % zoom).
8. 3.3.1 / 3.3.3 Error identification and suggestion: red borders with no text.

## New in 2.2 (all apply to ordinary marketing sites)

- **2.4.11 Focus not obscured (AA)**: a sticky header or cookie banner must not fully cover the
  focused element. Add `scroll-padding-top` equal to the header height.
- **2.5.7 Dragging movements (AA)**: anything done by dragging (sliders, reorder lists, maps) also
  works with single taps or clicks.
- **2.5.8 Target size (AA)**: pointer targets at least **24 × 24 CSS px**, or spaced so a 24 px
  circle around each does not overlap another. 44 × 44 px remains the comfortable goal for touch.
- **3.2.6 Consistent help (A)**: help (contact link, chat, phone) sits in the same place on every page.
- **3.3.7 Redundant entry (A)**: do not ask again for information already given in the same flow.
- **3.3.8 Accessible authentication (AA)**: no cognitive tests to log in; allow paste and password
  managers; passkeys and magic links pass.
- 4.1.1 Parsing was removed (obsolete).

## Checklist (per page)

- [ ] `lang` on `<html>`, unique `<title>`, one `<h1>`, headings in order.
- [ ] Landmarks: `header`, `nav`, `main`, `footer`; a skip link to `main`.
- [ ] Every image: meaningful `alt`, or `alt=""` when decorative.
- [ ] Every control reachable and operable with Tab, Shift+Tab, Enter, Space, Esc, arrows.
- [ ] Focus always visible (≥ 3:1, ≥ 2 px) and never hidden under sticky elements.
- [ ] Token pairs ≥ 4.5:1 for text; 3:1 for borders of inputs and buttons.
- [ ] Works at 320 px wide and at 200 % text zoom without loss.
- [ ] Forms: visible labels, errors in text next to the field and summarised, `autocomplete` set.
- [ ] Motion: `prefers-reduced-motion` honoured; nothing flashes more than 3 times per second.
- [ ] Media: captions for video with speech, transcript for audio, no autoplay with sound.
- [ ] Automated check (axe-core) clean, then a manual keyboard pass and a screen-reader spot check.

## Numbers that matter

4.5:1 · 3:1 · 24 × 24 px · 320 px reflow · 200 % text resize · 3 flashes per second · 20 hours
(AAA re-authentication) · 1.5 line height and 2× paragraph spacing must not break layout (1.4.12).

## Sources and further reading

- W3C, *WCAG 2.2* and *Understanding WCAG 2.2* (w3.org/TR/WCAG22, w3.org/WAI/WCAG22/Understanding).
- W3C, *WCAG 3 Introduction* and Working Draft, September 2026 (w3.org/WAI/WCAG3).
- Open course in this knowledge base: `open/webdev-learn/accessibility/`.
- Related topics: [keyboard and focus](keyboard-and-focus.md), [semantic HTML and ARIA](semantic-html-and-aria.md), [EU accessibility law](eu-accessibility-law.md).
