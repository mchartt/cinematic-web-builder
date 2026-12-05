---
name: change-site
description: "Changes an existing website safely: content edits, new pages or sections, new features (blog, booking, shop, accounts, languages), bug fixes, style tweaks. Runs an impact analysis, keeps the design system and architecture intact, tests the change and checks for regressions before publishing. Works on plugin projects and on any site whose code is available. Triggers: \"add a page\", \"add a blog\", \"change the prices\", \"update opening hours\", \"the menu is broken on mobile\", \"add booking\", \"translate the site\", \"aggiungi una pagina\", \"cambia i prezzi\", \"modifica il sito\"."
metadata:
  version: "3.3.0"
---

# Change site

Reply in the user's language. Read `../../shared/common-rules.md` and `../../shared/project-folder.md`.

## 1. Understand the change

- Restate it in one line and classify: **content** (text, images, hours, prices), **section or
  page**, **feature** (new behaviour, data, integration), **bug**, **style**.
- Find the project: `docs/state.md`, `DESIGN.md`, `docs/architecture.md`. If the site is not a
  plugin project, read the code structure first and create a light `docs/state.md` and
  `docs/change-log.md` (template `../../shared/templates/change-request.md`).

## 2. Impact analysis (write it in `docs/change-log.md`)

| Question | Answer before coding |
|---|---|
| Which files, components, data and pages are touched? | list |
| Does it need new content types, routes, services or dependencies? | yes/no + which |
| Security impact (forms, accounts, personal data, uploads, payments, third-party scripts)? | if yes, run `secure-site` in gate mode for this change |
| Accessibility, performance, SEO impact (new URLs, redirects, budgets)? | list |
| Legal impact (privacy policy, cookies, accessibility statement)? | list |
| Size: S (content), M (section/page), L (feature) | S / M / L |

L changes in studio mode get an ADR. If the change contradicts `DESIGN.md` or the architecture,
say so and offer: adapt the change, or update the system first (`design` / `architecture`).

## 3. Do it

- **Content (S)**: edit the data files or CMS entries, not components. Check text length against
  the component's content rules. Optimise new images (`../../shared/scripts/optimise-images.py`).
- **Section or page (M)**: reuse components and tokens; new component only if no existing one fits,
  with its spec added to `DESIGN.md`. Run the relevant parts of `build`.
- **Feature (L)**: mini-cycle: stories with acceptance criteria (`goals` format) → architecture
  check → test first for logic (`qa-tester`) → build → `secure-site` gate if flagged.
- **Bug**: reproduce, write a failing test (or a recorded manual repro), fix the cause, keep the test.
- **Style**: change tokens before components; the hook will flag literal values.

## 4. Check before publishing

- `npm run check`, `npm run lint`, tests, build.
- `node ../../shared/scripts/check-page.mjs checks <url> --widths 1440,390` on every touched page
  and on the home page.
- Visual comparison of touched pages before/after (screenshots).
- New URLs in the sitemap; moved URLs have 301 redirects.
- Owner-visible changes listed in `docs/owner-manual.md` if editing steps changed.

## 5. Publish and record

Deploy with `deploy` (preview first, then production with the person's yes). Update
`docs/state.md` (lane: change, done) and `docs/change-log.md` (what, why, date, links). Commit:
`change: add booking page`.
