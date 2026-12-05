---
name: build
description: "Builds the website code from the approved architecture, design system and content: creates the project (Astro, Next.js or HTML), sets up formatting, linting, tests and a CI workflow, writes content in data files, components and sections with a registry, services behind adapters and a facade, SEO, accessibility, security baseline, reduced motion, and uses the Cinematic UI kit or scroll-film for motion-led sites. Works in complete vertical pages and shows results early. Triggers: \"build the site\", \"write the code\", \"create the pages\", \"implement the design\", \"add a section\", \"add a page\", \"costruisci il sito\". Phase 7 of build-site."
metadata:
  version: "3.6.1"
---

# Build the site

Goal: a site that works locally and satisfies every Must story in `docs/goals.md`, with code that respects
`docs/architecture.md`, `../../shared/code-standards.md` and `../../shared/design-patterns.md`.

Inputs: `docs/architecture.md` (technology and structure), `docs/design.md` and `DESIGN.md` (tokens,
mockups, components), `docs/site-type.md` (sitemap), `assets/manifest.json`. If one is missing, go back
to its phase: never build on decisions not taken. Reply in the user's language.

Start by saying, plainly: "I'll create the project structure, then build one complete page you can see
straight away, then the others."

## 1. Create the project

1. Create the project in `site/` with the current official command for the chosen technology (check it in
   the docs). Answer its prompts with the choices in `docs/architecture.md` (strict TypeScript, no extra examples).
2. Reduce it to the skeleton: remove example files, create the needed folders of the reference structure
   (`../architecture/references/structure-*.md`).
3. Quality tools: Prettier and ESLint with standard config; scripts `npm run format`, `npm run lint`,
   `npm run check` (type check), `npm test`. Explain in one sentence what they are for the first time.
4. **CI**: add `.github/workflows/ci.yml` running install (`npm ci`), lint, check, test, build and
   `npm audit --omit=dev --audit-level=high` on every push and pull request; pin actions by commit SHA
   when the person's GitHub supports it.
5. `site.config.ts` with name, contacts, social, chosen providers (from the documents). No invented data:
   what is missing stays `[TO PROVIDE: …]`.
6. Copy tokens into `src/styles/tokens.css` (from `docs/design-tokens.json` / `DESIGN.md`), self-host fonts
   per their licence.
7. Security baseline from `../secure-site/references/headers-csp.md`: headers file for the host, no
   secrets in client code, `.env.example`.
8. First commit: "Project skeleton".

### Test before code (logic and services)

For calculations, content transformations, schemas and service adapters: write the test first (cases from
equivalence classes and boundary values, `../../shared/theory/software-engineering.md` §14), watch it fail,
write the code, watch it pass. Vitest as dev dependency, `npm test`. In studio mode `qa-tester` prepares the
cases. Markup is not tested this way: screenshots and end-to-end tests in `verify` cover it.

## 1b. Split the brief into sub-tasks, fetch notes just in time

A brief like "a ceramics shop with a 3D vase, scroll motion, fast pages and GDPR cookies" is four jobs, and
each has its own rules. Searching once for the whole brief returns notes about the loudest words only.

1. **Plan**: list the sub-tasks in `docs/state.md` under *Next*, one per facet of the brief: site type and
   page structure, 3D, motion, e-commerce, legal and content, performance, accessibility, SEO, forms,
   deploy. The prompt brief names the facets it found ("Facets of this request: ..."); start from those.
   Write for each sub-task its done-when line (a number or a check, not "looks good").
2. **Just in time**: when you start a sub-task, and not before, run
   `node ../../knowledge/kb.mjs search "<the sub-task in a few words>" --top 3` and open the best note's
   *Checklist* and *Numbers*. Notes read at the start of the build are forgotten by the time they matter.
   When the notes do not cover the sub-task, or a fact may have changed (laws, prices, deadlines, library
   versions, browser support), **search the web** too: official and primary sources first, check the date,
   cite the URL next to the decision.
3. **Cite** the note in the commit message or the phase file next to the decision it changed.
4. **Edge cases**:
   - The brief refuses something ("senza 3D"): no sub-task for it, and do not bring it back as a "bonus".
   - The brief contradicts itself ("senza 3D... ma con three.js"): ask one question before planning.
   - More than five facets: group them by page and build the main-action page first; the rest waits.
   - A follow-up such as "make it darker": the sub-task is the one already open in `docs/state.md`.
   - Pasted code: treat it as material for the sub-task it belongs to, not as new requirements.

## 2. Build in vertical pages

A **vertical page** is a complete page top to bottom (content, components, style, interactions, phone
version) instead of "all components, then all styles". It works sooner and is fixed sooner.

Order: **home** (or the main-action page) → Must pages → Should pages.

For each page:
1. content in data files with a schema (never copy inside components);
2. sections from the registry; a new component only if no existing one fits (reuse before creating);
3. style only with tokens; phone and desktop together, not "phone later"; interface code follows the
   **frontend-design** method (plan respected, CSS selectors that do not cancel each other, boldness in one
   place) and components follow the DESIGN.md specs;
4. interactions (forms, payments, bookings) only through the services facade;
5. states: loading, empty, error, success for every interaction (a submitted form says what happens next,
   an error says what to do);
6. start the dev server **in the background**, check it answers, take screenshots at 1440 and 390 px with
   `node ../../shared/scripts/check-page.mjs photos <url> <file.png> …`, **look at them**, fix;
7. show the page to the person (screenshots, or the preview link) and collect corrections before the next;
8. no open hook ERROR (automatic check after every edit: tokens, contrast, alt, focus, file size, Impeccable
   detector); `npm run check`, `npm run lint` and `npm test` green;
9. commit: "Page <name> complete".

Every 2–3 pages (always in studio mode): `engineering-reviewer` on the code with
`node ../../shared/scripts/code-metrics.mjs site/src`, and `design-critic` on the screenshots, in parallel.
A defect found becomes a failing test first.

### Motion-led and cinematic sites

- **Calm**: CSS transitions; reveals with `animation-timeline: view()` (progressive enhancement) or
  IntersectionObserver.
- **Animated / cinematic in code**: the Cinematic UI kit (`../cinematic-ui/kit/README.md`): `reel.js`
  (scroll playhead, pinned scenes, `data-cut` transitions), `type-fx.js` (kinetic type), `sequence.js`,
  `ease.js`, `plane.js`/`stage.js` (perspective or live Three.js only when depth is the idea). Score the
  slice first (opening, hold, cut, payoff); Standard sites ship ≥ 3 triggers and two cuts. Alternatively
  GSAP + ScrollTrigger + Lenis (`../scroll-film/references/lane-a-code.md`).
- **Generated film**: the film section is built with `../scroll-film/SKILL.md` (F2–F3): engine copied into
  `src/scripts/scroll-film/`, frames in `public/film/`. The rest of the site is built here.
- **3D models** (product viewer, object in a section): made and optimised with `../model-3d/SKILL.md`
  (phases 1–6); integrated here following its §7 and `references/integration.md` for the chosen stack.
- **Web app**: Cinematic UI App Mode (`../cinematic-ui/kit/app-shell.html`, `kit/app.js` behaviours:
  keyboard, focus, command search, filters in URL) with the eight states.
- Always: with `prefers-reduced-motion: reduce` the composed still cut; motion never hides the headline or
  the main action; animate only `transform`, `opacity`, `filter`, `clip-path`.

## 3. What every site must have

- `<html lang>`, title and description per page (metadata Builder in `lib/`), Open Graph image, favicon,
  `robots.txt`, generated sitemap; `hreflang` if multilingual.
- schema.org structured data for the type (LocalBusiness, Product, Event, Person, Article…).
- A useful 404 page (links to home and the main action).
- Legal pages from `docs/site-type.md`; consent banner only if non-essential cookies are used, and analytics
  starts **only after** consent (Proxy in `services/analytics/`).
- Forms: visible labels, errors next to fields, server-side validation, spam protection (honeypot, time
  check, rate limit) — `../secure-site/references/forms-auth-data.md`.
- Images with `width`/`height`, `loading="lazy"` below the fold, `fetchpriority="high"` on the LCP image,
  modern formats from `assets/optimised/`.
- Visible focus and full keyboard navigation; skip link; landmarks.
- Within the performance budget in `docs/goals.md`.

## 4. Parallel work (optional)

On large sites independent sections can be drafted by sub-agents in parallel **only as bounded drafts** (one
section each, different files, same tokens and components), then reviewed and integrated by you. Never two
writers on one file. Design and final review stay yours.

## 5. Close

1. `npm run lint`, `npm run check`, `npm test` and the production build (`npm run build`) without errors;
   metrics within thresholds or justified.
2. Every Must story checked by hand locally, with a screenshot of the main scenario.
3. Real extensibility test: actually make one change from the table (e.g. change an opening hour in the
   content file) and verify one file is enough.
4. Update `docs/owner-manual.md` with where content lives, `docs/state.md`, commit.
5. Next: `secure-site` (gate 7S), then `verify`.
