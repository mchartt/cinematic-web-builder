---
title: Design tokens in three tiers
area: design-systems
aliases: [tokens, design tokens, w3c dtcg, primitives, semantic tokens, component tokens, css variables, variabili di design, token, sistema di design]
---
# Design tokens in three tiers

Tokens are named design decisions stored as data and exported to code.

## Tiers

1. **Primitive** (what exists): `--blue-600`, `--space-4`, `--radius-2`, `--font-sans`.
2. **Semantic** (what it is for): `--color-action`, `--color-surface`, `--color-text-muted`,
   `--space-section`, `--radius-control`.
3. **Component** (where it is used): `--button-bg`, `--card-padding`.

Code uses semantic and component tokens only. Themes and brands swap semantic mappings.

## Format

W3C Design Tokens Community Group format (`design-tokens.json`, `$value`, `$type`), exported to
`tokens.css` with Style Dictionary or a small script. Keep names stable; deprecate, do not rename silently.

```json
{ "color": { "action": { "$type": "color", "$value": "{blue.600}" } } }
```

## Categories

colour · typography (family, size steps, weight, line height, tracking) · space · size · radius ·
border width · shadow/elevation · motion (duration, easing) · z-index · breakpoints · opacity.

## Rules enforced by the plugin hook

No literal colours or font families in component styles; token text/background pairs ≥ 4.5:1.

## Sources

- W3C DTCG format; the plugin agent `design-system-architect`.
