---
title: White space and density
area: visual-foundations
aliases: [negative space, whitespace, spacing scale, breathing room, density, spazio bianco, pagina affollata, troppo pieno, respiro]
---
# White space and density

White space (negative space) is not empty: it is the material that groups, separates, slows and
signals quality. The most common amateur layout is not "too empty" but "evenly full".

## Kinds of space

- **Macro space**: margins, section padding, space around the hero. Sets tone (luxury = generous).
- **Micro space**: line height, letter spacing, gaps between label and field. Sets readability.
- **Active space**: deliberately shaped empty areas that guide the eye toward the focal point.
- **Trapped space**: leftover holes between elements that pull attention and read as mistakes.
  Push leftover space to the edges or to one deliberate area.

## A spacing system

Use a scale, not arbitrary numbers. A 4 px base with steps 4, 8, 12, 16, 24, 32, 48, 64, 96, 128
works for most sites. Store it as tokens (`--space-1` … `--space-10`). Fluid section spacing:
`padding-block: clamp(3rem, 8vw, 8rem)`.

Rule of grouping: the space **inside** a group is smaller than the space **between** groups.
Label-to-field 4–8 px, field-to-field 16–24 px, section-to-section 64–128 px.

## Density by context

| Context | Density | Why |
|---|---|---|
| Brand, portfolio, luxury | low | attention is the product |
| Editorial, blog | medium | rhythm of reading |
| E-commerce listing | medium-high | comparison |
| Dashboards, admin | high, calm | scanning many values; use type and rules, not cards |

## Do / Don't

- Do keep margins honest: equal outer margins, never content touching the viewport edge on mobile
  (min 16–20 px).
- Do let the hero breathe: one message, one action, space.
- Don't fill space because the client fears emptiness; show them two versions side by side.
- Don't use borders to fix grouping that space should do.

## Sources

- Golombisky and Hagen, *White Space Is Not Your Enemy* (title thesis, layout chapters).
- Păduraru, *Roots of UI/UX Design* (grid and layout). See [reading guide](../../library/roots-of-ui-ux-design.md).
