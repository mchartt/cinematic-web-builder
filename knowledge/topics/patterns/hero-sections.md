---
title: Hero sections
area: patterns
aliases: [hero, above the fold, first screen, header section, landing hero, sezione iniziale, prima schermata, copertina, invito all azione, i visitatori non contattano]
---
# Hero sections

The hero answers in under 5 seconds: **what is this, is it for me, what do I do next.**

## Anatomy

Headline (benefit or identity, ≤ 10 words) · supporting line (who, where, proof) · one primary
action · optional secondary action · a visual that shows the real thing (product, place, people,
work) · optional trust cue (rating with source, client logos with permission).

## Composition archetypes (vary them; do not default to text-left/image-right)

1. **Type-led**: oversized headline is the image; subject cut-out overlaps letters.
2. **Full-bleed photo or video** with a scrim and text on calm area.
3. **Product as world**: the actual UI or object large, staged, with light.
4. **Split asymmetric** (1/3 text, 2/3 visual) with overlap across the split.
5. **Editorial cover**: masthead, issue-like grid, multiple entry points.
6. **Interactive payoff**: the first action (pick a size, enter a postcode) gives a useful result.

## Rules

- LCP element (often the hero image) loads first: `fetchpriority="high"`, no lazy loading, correct `sizes`.
- Text stays readable on every crop; art-direct mobile with `<picture>` sources.
- No carousels in heroes (low engagement, accessibility cost).
- Motion lands in ≤ 1.2 s and never hides the headline or CTA.

## Sources

- Păduraru (hero component); Cinematic UI (`references/framer-craft.md` hero composition archetypes).
