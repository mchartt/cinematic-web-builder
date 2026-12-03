---
name: design
description: "Designs a website the way a studio does: page modes, the Cinematic UI six-axis creative engine and Anti-Template Lock, a compact plan reviewed against defaults (frontend-design), variant exploration with Superdesign, product context and critique with Impeccable, named concepts critiqued independently (design-critic), art direction (palette with verified contrast, font pairing, logo, shapes, photography, motion), a three-tier design system by design-system-architect (tokens.css, design-tokens.json, DESIGN.md, component specs), wireframes and mockups in Figma, Canva, Superdesign or HTML preview. Triggers: \"what style\", \"palette and fonts\", \"design system\", \"design tokens\", \"wireframe\", \"mockup\", \"show me how it will look\", \"art direction\", \"design variants\", \"make it not look like a template\", \"DESIGN.md\". Phase 5 of build-site; produces docs/design.md and tokens."
metadata:
  version: "3.0.0"
---

# Site design

Goal: a design **approved before code**, described in one system (tokens + components) that code uses
without scattering values. Inputs: `docs/brief.md` (style, references, things to avoid), `docs/goals.md`
(main action), `docs/site-type.md` (sitemap, page modes), `docs/architecture.md` (technology).

Reply in the user's language. This phase runs on the most capable model available (common rule 6). Taste
is not delegated.

Theory and tools, read before §1: `../../shared/theory/modern-design.md` (principles, modes, stencil
signals) and `../../shared/theory/design-tools.md` (when to use Cinematic UI, Superdesign,
frontend-design, Impeccable, Figma, Canva). Knowledge: `visual-foundations/`, `typography/`, `color/`,
`trends-ai/anti-template-and-ai-slop`. Exit gates: `../../shared/quality-gates.md` (5 and 5b).

## 0. Product context and modes

1. If `docs/ux.md` exists (studio mode), start there: personas, tasks, page modes. Otherwise assign the
   **mode** to each page (Persuade, Operate, Read, Experience: `modern-design.md` §2) and write it in
   `docs/design.md`. Web apps: Cinematic UI App Mode (`../cinematic-ui/references/app-mode.md`) instead
   of §1's site engine.
2. Write the **subject's world**: concrete subject, audience, main task of the home, three elements of
   that world that can become form (`modern-design.md` §3; brief question 1.5).
3. Optional but recommended: `/cinematic-web-builder:impeccable init` writes PRODUCT.md from the brief
   (so Impeccable's detector and commands know the product). Do not invent what the brief does not say.

## 1. Concepts (2–3, named)

For Persuade and Experience pages, generate each concept with the **six-axis creative engine**
(`../cinematic-ui/references/creative-engine.md`): physical media premise, type–subject Z-depth, lighting
as layout, 1-second poster, 1-beat tactile payoff, pacing. Then write per concept: name, idea in one
sentence, **walk-through** of the home (what the visitor sees top to bottom, how it leads to the main
action), indicative palette and typography, motion level. Recommended first with "(Recommended)".

Cinematic sites: film concepts are made in `scroll-film` F1; here design the rest of the site to match.

Before showing them, apply the **frontend-design** two-pass method: compact plan (4–6 named colours with
hex or OKLCH, typography and roles, layout in one sentence with an ASCII wireframe, alignment, principles
that make it unique), then review against the brief: anything that would come out the same for a similar
brief (`modern-design.md` §13 defaults) is changed, with what and why. Then the **Anti-Template Lock**:
competitor swap and reference collision tests (`../cinematic-ui/SKILL.md` §1). A concept that fails is
reworked, not shown.

**See before choosing** (optional): if the person wants to see directions and Superdesign is installed
and connected, generate drafts on the canvas (one per concept, same content) following
`/superdesign:superdesign`; show the canvas link. Generations use the person's credits: ask how many
variants first. Without Superdesign, one static HTML page per concept published as a preview.

**Independent critique**: `design-critic` receives only the brief, `docs/ux.md` if present and the
concepts (with drafts), never the conversation; it attacks them (fit to brief, identity, memorability,
service to the main action, the four Cinematic UI critique questions) and proposes a new angle. Without
agents, write the critique in a separate sceptic pass and say so. You arbitrate; cite the outcome in one
line and save the report in `docs/reviews/`.

The person chooses or mixes.

## 2. Moodboard (optional, recommended)

Before fixing details, a cheap visual preview: 6–9 reference images, colour swatches and fonts. In Canva
or Figma if connected, otherwise an HTML page published as an artifact. References are for orientation
only: they never end up in the site.

## 3. Art direction

Decide and write in `docs/design.md`:

1. **Palette** with exact values (OKLCH preferred, hex fallback) and the **role** of each colour
   (background, text, primary/action, accent, borders, error and success states). Verify contrasts
   (normal text ≥ 4.5:1, large text and icons ≥ 3:1) by calculation: script below.
2. **Typography**: a display + text pairing, with character and legibility; Google Fonts or Fontshare
   (open licences) unless brand fonts. Fluid type scale (`clamp` with a rem term). Never a system font as
   the design choice for headings unless speed or neutrality is the concept.
3. **Logo**: the person's if it exists (SVG preferred). If one must be made: concept in Canva or Figma,
   final in vector; if text-only, the name in the display font.
4. **Shapes and space**: corner radii by hierarchy, spacing scale (4, 8, 12, 16, 24, 32, 48, 64, 96),
   max text width (60–75 characters).
5. **Photography and illustration**: style, light, framing; what NOT to use; for generated plates the
   shot brief of `../cinematic-ui/references/art-department.md`.
6. **Motion**: level (from the brief), durations and curves, the one orchestrated moment, the reduced
   (still) cut.

Contrast check (paste the pairs to verify):

```bash
python3 - <<'EOF'
def luminance(hex_color):
    channels = [int(hex_color.lstrip('#')[i:i+2], 16) / 255 for i in (0, 2, 4)]
    linear = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels]
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
def contrast(foreground, background):
    lighter, darker = sorted([luminance(foreground), luminance(background)], reverse=True)
    return (lighter + 0.05) / (darker + 0.05)
for foreground, background in [("#14110f", "#f5f3ef"), ("#e8b04a", "#14110f")]:
    ratio = contrast(foreground, background)
    print(f"{foreground} on {background}: {ratio:.2f}:1", "OK normal text" if ratio >= 4.5 else ("large text/icons only" if ratio >= 3 else "NOT readable"))
EOF
```

## 4. Design system and tokens

Tokens are brand values written **once**. After the art direction is approved, hand the system to
`design-system-architect`: three-tier tokens (primitive, semantic, component), `base.css` with themed
browser surfaces, `docs/design-tokens.json` (W3C format), `DESIGN.md` at the project root and component
specs with states (structure in `../../shared/theory/design-system.md`). Then `design-critic` checks the
system (gate 5b). Without agents, follow `design-system.md` yourself with the same result. Minimum shape
for a small project:

- `site/src/styles/tokens.css` (or `styles/tokens.css`), used by code:
  ```css
  :root {
    /* Colours: the name says the ROLE, not the hue (changing palette does not break names) */
    --color-background: oklch(96.5% 0.006 85);
    --color-text: oklch(18% 0.01 60);
    --color-action: oklch(55% 0.17 45);
    --color-action-text: oklch(100% 0 0);
    --color-accent: oklch(78% 0.13 80);
    --color-border: oklch(85% 0.015 85);
    /* Typography */
    --font-display: 'Fraunces', Georgia, serif;
    --font-text: 'Inter', system-ui, sans-serif;
    --font-size-hero: clamp(2.5rem, 1.5rem + 5vw, 5.5rem);
    /* Space, shape, motion */
    --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px; --space-6: 24px; --space-8: 32px;
    --radius-card: 14px;
    --duration-enter: 600ms;
    --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  }
  ```
- `docs/design-tokens.json` (same values as data) for the recipe, regeneration and Figma import.

No colour, font or spacing written "by hand" in components: only `var(--…)`.

## 5. Wireframes and mockups

1. **Wireframes** of the home and main pages (structure without colour): quick approval of layout. In
   FigJam/Figma if connected, otherwise as a list or whiteboard.
2. **Mockup** of the home (and the next most important page) with tokens, fonts, indicative images: in
   **Figma** if connected (the person can retouch it), on the **Superdesign** canvas if that is the
   chosen exploration tool, otherwise as a static HTML page published as an artifact. Always two sizes:
   desktop (1440) and phone (390). Before delivering, re-read the quality floor (`modern-design.md` §17)
   and remove one accessory.
3. Explicit approval, recorded in `docs/design.md` (Approvals table).

## 6. Components

List the components the site will use (button with states, card, hero section, grid, form with error
states, footer…) with variants and states (rest, hover, focus, pressed, disabled, loading, error). This
list guides `build` and goes into the recipe.

## Close

`docs/design.md` complete (page modes, creative engine, reviewed plan, anti-template checks), system
written (tokens, DESIGN.md, component specs), mockup approved, `design-critic` reports in `docs/reviews/`,
gates 5 and 5b passed, `docs/state.md` updated.

From here on the plugin hooks check by themselves, on every edit, that colours and fonts come from tokens
and that contrasts hold: hand-written values will be flagged.
