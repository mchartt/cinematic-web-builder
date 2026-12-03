# Which design tool, at which moment

The plugin integrates five design tools. They are not alternatives: each is strong at a different
moment. `design` and `build-site` (studio mode) follow this table.

| Moment | Tool | Why | Output |
|---|---|---|---|
| Inventing a distinctive concept, pacing, motion, anti-template checks | **Cinematic UI** (`skills/cinematic-ui`, bundled) | six-axis creative engine, four-question critique, Anti-Template Lock, motion kit, App Mode for dashboards | named concept, shot list, kit-based slices, screening reports |
| Exploring different directions, comparing models, seeing variants side by side | **Superdesign** (`/superdesign:superdesign`, if installed) | infinite canvas, several AI models, branches and variants, style extraction from a reference site | canvas drafts with preview links, extracted `design-system.md` |
| Compact design plan and distinctive code | **frontend-design** skill | two-pass method: plan (palette of 4–6 values, type, ASCII layout, principles) → review against the brief to remove defaults → code | token plan and page code |
| Product context, critique, audit, polish, system | **Impeccable** (`/cinematic-web-builder:impeccable`, bundled) | modes, quality floor, scored critique, automatic detector (hook), targeted commands | PRODUCT.md, DESIGN.md, critique and audit reports, fixes |
| Mockups the person can edit, graphics, logo | **Figma**, **Canva** (connectors) | the person can edit them alone | shareable design files |

## Cinematic UI

- Use the creative engine and the Anti-Template Lock for every Persuade or Experience page.
- Use App Mode (`references/app-mode.md`, `references/saas-archetypes.md`) for dashboards and web apps.
- Use the kit (`kit/reel.js`, `kit/type-fx.js`, `kit/sequence.js`) in `build` for motion-led sites;
  `scroll-film` for frame-sequence films generated with video models.
- Screening scripts (`scripts/tells-check.mjs`, `scripts/screening.mjs`, `scripts/app-screening.mjs`)
  run in `verify`.

## Superdesign

- Used in `design` when the person wants to **see** several directions before choosing, or compare
  models.
- Needs the command line (`npx --yes @superdesign/cli@latest`) and an account: without a shell or an
  account, use frontend-design.
- Each generation consumes the person's credits: ask which direction and how many variants first.
- Drafts are **throwaway prototypes**: the chosen direction is rewritten into the site's tokens and
  components, the draft HTML is not copied.
- `extract-website` on a reference site is for understanding its language, never for copying it:
  other people's brands, texts and images never enter the site.

## frontend-design

- Always applied when writing interface code, even after Superdesign exploration.
- Pass 1: compact plan (4–6 named colours, typography and roles, layout in one sentence and an ASCII
  wireframe, alignments, principles that make the page unique).
- Review: for each part of the plan ask whether you would make the same choice for any similar brief;
  if yes, change it and write what changed and why.
- Pass 2: code, careful with CSS selector specificity (classes cancelling each other, especially
  margins between sections).
- Self-critique with screenshots of the result; "remove one accessory".

## Impeccable

Bundled (Apache 2.0, `skills/impeccable/`). Useful commands by phase:

| Phase | Command | Purpose |
|---|---|---|
| Design | `init` | writes PRODUCT.md (users, brand, principles) from the brief |
| Design | `shape` | plans UX and UI before code |
| Design system | `document`, `extract` | DESIGN.md from code; scattered values back into tokens |
| Critique | `critique` | UX review with heuristic score |
| Build | `typeset`, `layout`, `colorize`, `animate`, `delight` | improve one targeted aspect |
| Fix | `clarify`, `adapt`, `harden`, `optimize` | copy, responsive, edge cases, performance |
| Verify | `audit` | accessibility, performance, responsive |
| Polish | `polish`, `quieter`, `bolder`, `distill` | last pass, tone down or up, essentials |

The Impeccable **detector** runs by itself through the plugin hooks (only in projects with
`docs/state.md`): after each edit to a UI file it reports mechanical problems (contrast, gradient
text, glows, design-system drift); at the end of a turn where UI files changed it does a full pass.
Fix findings; silence a false alarm as narrowly as possible (`impeccable hooks ignore-value …`) with
the reason written.

The plugin's `impeccable-*` agents (finish reviewer, motion reviewer, documenter, asset producer,
manual-edit applier) are those Impeccable calls from its flows.

## Figma and Canva

If connected: wireframes in FigJam, mockups in Figma with variables created from the tokens (the
person can retouch them), graphics and logo in Canva. Changes the person makes in Figma flow back into
the tokens, never directly into code.

## Conflicts between sources

When guidance diverges: **the brief** wins over everything; then **accessibility, security and the
quality floor**; then **the approved direction** (DESIGN.md); then the tool's taste. A beautiful
Superdesign draft that fails contrast does not pass.
