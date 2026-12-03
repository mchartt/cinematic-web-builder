# Building a site's design system

The design system is the set of **design decisions written once** that code and every new page
reuse: tokens, components with their states, usage rules, documentation. The agent
`design-system-architect` produces it inside `design`, after the art direction is approved. Sources:
Impeccable (`document`, `extract`, DESIGN.md format compatible with Google Stitch), Superdesign
(`design-system.md`), frontend-design (compact token system), theory in `modern-design.md`, knowledge
`design-systems/`.

## 1. Three tiers of tokens

| Tier | Contains | Example | Used by |
|---|---|---|---|
| **Primitive** | raw palette and scale values | `--orange-600: oklch(0.58 0.17 45)`, `--space-4: 16px` | semantic tokens only |
| **Semantic** | the **role** | `--color-action: var(--orange-600)`, `--color-text`, `--space-section` | components and pages |
| **Component** (optional) | a component's choices | `--button-radius: var(--radius-control)` | the component itself |

Rule: components use only semantic or component tokens, never primitives or hand-written values
(the edit hook checks). Changing theme = changing the semantic map, not components.

Minimum families: colour (roles of `modern-design.md` §7, success/warning/error states, focus),
typography (families, fluid scale, weights, line heights, tracking), space (4/8 scale, section
spacing), shape (radii by hierarchy, border widths), elevation (2–4 shadow levels), motion
(durations, curves, distances), grid (columns, gutter, max widths, breakpoints), z-levels with names
(`--z-header`, `--z-modal`).

## 2. Files produced

```
site/src/styles/tokens.css        tokens as CSS variables (primitive + semantic), single source
site/src/styles/base.css          reset, base typography, themed browser surfaces
docs/design-tokens.json           the same values as data (W3C Design Tokens format:
                                  { "$value": …, "$type": … }), for Figma, recipes, regeneration
DESIGN.md (project root)          the system described for people and agents (§4)
docs/design.md                    art direction and approvals (already existing)
```

With Tailwind, the theme reads the CSS variables (`@theme` in Tailwind 4); colours are not redefined
in its configuration.

## 3. Components: contract, variants, states

For each component, a spec in DESIGN.md:

- **Purpose** in one sentence and when NOT to use it.
- **Anatomy**: the parts (icon, label, container).
- **Props** (max 7; beyond that, split): name, type, default.
- **Variants** (primary, secondary, ghost…): each honours the same contract (Liskov: whoever uses
  `Button` need not know which variant it gets).
- **States**: rest, hover, visible focus, pressed, disabled, loading, error, success, empty (those
  that make sense).
- **Accessibility**: role, accessible name, keyboard, contrast, announcements.
- **Content**: max text lengths, behaviour with long or missing text.
- **Usage example** in code.

Minimum set for a site: button, link, form field (label, help, error), header and navigation (with
phone version), footer, hero section, grid or list of items, grid item, image with caption, notice
or message, contact or booking form. Each site type adds its own (product card, cart, opening hours,
calendar…).

## 4. DESIGN.md

The file an agent reads to stay inside the system. Structure (compatible with the Stitch format used
by Impeccable):

1. **Atmosphere**: 3–5 adjectives and one sentence on the visual world; what the site is NOT.
2. **Colour**: table of role, token, value, use, verified contrast.
3. **Typography**: families and roles, scale with sizes per breakpoint, rules (measure, line height, tracking).
4. **Space and grid**: scale, columns, max widths, breakpoints.
5. **Shape and elevation**: radii, borders, shadows.
6. **Motion**: level, durations, curves, the "orchestrated moment", reduced behaviour.
7. **Iconography and imagery**: icon library, stroke, photo direction.
8. **Components**: the §3 specs.
9. **Writing**: tone, words to use and avoid, action names.
10. **What to avoid**: defaults rejected for this project and why.

With Impeccable, `/cinematic-web-builder:impeccable document` generates DESIGN.md from existing code
and `extract` brings scattered values back into the system; with Superdesign, `design-system.md` can be
extracted from a reference site (inspiration only, never copied).

## 5. Living documentation page

For sites with more than 5 components: an internal `/system` page (excluded from sitemap and robots)
showing tokens and components in all states. Used for review, visual regression screenshots and the
owner manual.

## 6. Versions and governance

- The system has a version (`1.0.0` at first approval); changes that break appearance or props =
  major version.
- A new value enters the system only if used at least twice or with a clear role; otherwise use an
  existing token.
- Every system change updates `tokens.css`, `design-tokens.json` and DESIGN.md together.
- The recipe (`recipes`) saves tokens, DESIGN.md and component specs.
