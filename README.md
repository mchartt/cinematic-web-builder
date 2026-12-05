<p align="center">
  <img src="docs/assets/cover.jpg" alt="Cinematic Web Builder: a Claude Code plugin that takes an idea to a live, secure, cinematic website. A MacBook and an iPhone show sites built with it." width="100%">
</p>

<p align="center">
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-0b0b0d?style=flat-square"></a>
  <img alt="Claude Code plugin" src="https://img.shields.io/badge/Claude%20Code-plugin-ff5a2c?style=flat-square">
  <img alt="22 skills" src="https://img.shields.io/badge/skills-22-1f2023?style=flat-square">
  <img alt="14 agents" src="https://img.shields.io/badge/agents-14-1f2023?style=flat-square">
  <img alt="Windows, macOS, Linux" src="https://img.shields.io/badge/Windows%20·%20macOS%20·%20Linux-supported-1f2023?style=flat-square">
  <a href="https://github.com/mchartt/cinematic-web-builder/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/mchartt/cinematic-web-builder/actions/workflows/ci.yml/badge.svg"></a>
</p>

<p align="center">
  <b>English</b> · <a href="README.it.md">Italiano</a>
</p>

# Cinematic Web Builder

**A website studio inside Claude Code.** Say one sentence, such as *"make me a website for my gym"*,
*"redesign my client's site"* or *"is my site secure?"*. The plugin works out where your project is,
sends you to the right path, and takes you from a vague idea to a **live, accessible, secure and
genuinely designed** website. It stays useful for every change after launch.

It is not a template generator. It works like a small studio: interview, goals, information
architecture, a named design direction, a three-level design system, tested code, an independent
critique, security review and deployment. Every important decision is explained in plain language
and left to you.

<p align="center">
  <a href="https://github.com/mchartt/cinematic-web-builder/stargazers"><img alt="Leave me a star on GitHub" src="https://img.shields.io/github/stars/mchartt/cinematic-web-builder?style=for-the-badge&logo=github&label=%E2%AD%90%20Leave%20me%20a%20star&color=ff5a2c"></a>
</p>

> **⭐ Leave me a star!** If this plugin saves you a weekend, a star takes one click and is how
> other people find it. [Star the repo →](https://github.com/mchartt/cinematic-web-builder/stargazers)

<p align="center"><img src="docs/assets/promo.gif" alt="60-second demo: one sentence becomes a live website through router, design concepts, quality gates and lanes" width="100%"></p>

<p align="center">**See it in 60 seconds** · [full video (MP4)](docs/assets/promo.mp4)</p>

---

## Contents

- [Install in 30 seconds](#install-in-30-seconds)
- [What you can say](#what-you-can-say)
- [How it works](#how-it-works)
- [Lanes: every stage of a site's life](#lanes-every-stage-of-a-sites-life)
- [The build path, phase by phase](#the-build-path-phase-by-phase)
- [Specialist agents](#specialist-agents)
- [Cinematic motion](#cinematic-motion)
- [Knowledge base](#knowledge-base)
- [Quality gates and hooks](#quality-gates-and-hooks)
- [Showcase](#showcase)
- [Why not just prompt?](#why-not-just-prompt)
- [Requirements](#requirements)
- [FAQ](#faq)
- [Contributing](#contributing)
- [Credits and licences](#credits-and-licences)

## Install in 30 seconds

In Claude Code:

```text
/plugin marketplace add mchartt/cinematic-web-builder
/plugin install cinematic-web-builder@cinematic-web-builder
```

Then type what you want, or start explicitly:

```text
/cinematic-web-builder:start
```

Optional tools unlock more: Node 20+ and Python 3.10+ for the scripts; Chrome for screenshots and
checks; `ffmpeg` for scroll films; API keys (OpenAI, fal) only if you want generated images or
video. The `setup` skill checks what you have and never prints a key.

## What you can say

The `start` router matches meaning, in English or Italian. A few examples:

| You say | Where it goes |
|---|---|
| "Make me a website for my restaurant" | **build-site**, guided mode: it explains every step |
| "Build a site for my client, properly, with ADRs" | **build-site**, studio mode: requirements with numbers, ADRs, UML, TDD |
| "Let's continue" / "where are we?" | resumes from `docs/state.md` and shows the next action |
| "Add a blog" / "change the opening hours" | **change-site**: the smallest safe change, tested |
| "Our site looks old, redo it" | **redesign-site**: audit first, then refresh or full redesign |
| "How good is https://example.com?" | **audit-site**: read-only scorecard with fixes |
| "Is my site secure?" / "add login" | **secure-site**: threat model, OWASP ASVS 5.0, headers, CSP |
| "Monthly check" / "update dependencies" | **maintain-site** |
| "Make the hero feel like a film" | **cinematic-ui** and **scroll-film** |
| "Add a photoreal 3D model of my product" | **model-3d**: Blender, baked 4K PBR, phone and desktop GLB, three.js with a poster fallback |
| "What's INP?" | **knowledge**: an answer with sources |

## How it works

```mermaid
graph TD
    U["You: one sentence"] --> R["start (router)"]
    R -->|new or resume| D["build-site\nguided | studio"]
    R -->|change| C["change-site"]
    R -->|redesign| RD["redesign-site"]
    R -->|audit| A["audit-site"]
    R -->|security| S["secure-site"]
    R -->|after launch| M["maintain-site"]
    R -->|one phase| P
    D --> P["Phase skills\nsetup · interview · goals · site-type · architecture · design\nassets · build · verify · deploy · recipes"]
    C --> P
    RD --> A --> P
    P --> CU["cinematic-ui\ncreative engine · motion kit · screening"]
    P --> SF["scroll-film"]
    P --> IM["impeccable"]
    P --> AG["Agents: ux · design system · critic\nengineering · QA · security"]
    P --> KB[("knowledge/\ntopics · open docs · reading guides")]
    H["Hooks (Node): after edits · end of turn"] -.checks.-> P
    ST[("your project docs/\nstate · decisions · ADRs · reviews")] <--> R
    ST <--> P
```

Your project keeps a **site log** in `docs/`: `state.md` (phase, next action, open questions), the
brief, goals, architecture with ADRs, design system, reviews and the deploy record. You can stop at
any point and resume in another conversation, even months later.

## Lanes: every stage of a site's life

| Lane | Use it when | What you get |
|---|---|---|
| `build-site` | a new site, or resuming one | the full path from idea to live site. **Guided** mode explains each choice in plain words; **studio** mode adds numeric requirements, ADRs, UML, TDD and metrics |
| `change-site` | content edits, new pages, features, bug fixes | impact analysis, a test first, the smallest change, and a check that nothing else broke |
| `redesign-site` | the site works but looks or performs badly | audit, content inventory, refresh vs full redesign, a new direction, no lost SEO |
| `audit-site` | you want an honest score for any URL or folder | design, UX, accessibility (WCAG 2.2 AA), Core Web Vitals, SEO, security, code. Read-only |
| `secure-site` | before launch, or when adding forms, accounts or payments | threat model, ASVS 5.0 level, headers and CSP, forms and auth, data and GDPR, a review by `security-reviewer` |
| `maintain-site` | after launch | updates, backups, monitoring, performance, content freshness, a maintenance calendar |

## The build path, phase by phase

| # | Phase | Skill | Output |
|---|---|---|---|
| 0 | Setup | `setup` | the right tools and connectors for this project; keys stored safely |
| 1 | Idea | `interview` | a brief with no gaps or contradictions |
| 2 | Goals | `goals` | one SMART goal, KPIs, personas, user stories with MoSCoW priority |
| 3 | Site type | `site-type` | sitemap, sections, features and legal duties for 9 site types, including web apps |
| 4 | Architecture | `architecture` | technology chosen case by case (HTML, Astro, Next.js, Shopify…), folders, patterns, ADRs |
| 5 | Design | `design` | named concepts, independent critique, art direction, three-level tokens, `DESIGN.md`, mockups |
| 6 | Assets | `assets` | logo, photos, icons, generated images with provenance, licence, cost and alt text; WebP/AVIF |
| 7 | Build | `build` | vertical slices: content in data files, components, services behind adapters, SEO, a11y, reduced motion |
| 8 | Verify | `verify` | build, console, layouts on phone and desktop, axe, Lighthouse, user-story tests, copy checks |
| 9 | Deploy | `deploy` | host chosen on cost and needs, transparent traffic estimate, domain, CI, smoke tests |
| 10 | Recipe | `recipes` | the project saved as a reusable recipe for the next similar site |

Each phase can also be called on its own, for example "choose a palette and fonts" or "put it online".

## Specialist agents

Reviews run in a **clean context**, so a critic never inherits the enthusiasm of whoever wrote the work.

| Agent | Job |
|---|---|
| `ux-expert` | personas, tasks, information architecture, page modes, flows, states, UX copy |
| `design-system-architect` | tokens (primitive → semantic → component), `tokens.css`, W3C `design-tokens.json`, component specs, computed contrast |
| `design-critic` | scores concepts, mockups and built pages against the brief and design theory; ranked fixes |
| `engineering-reviewer` | contracts, ADTs and invariants, Liskov, SOLID, coupling, async, metrics, with file and line |
| `qa-tester` | test plan from user stories (equivalence classes, boundaries, state graphs), Vitest, Playwright, axe, Lighthouse |
| `security-reviewer` | OWASP Top 10:2025 and ASVS 5.0 review of plans and code; headers, CSP, secrets, dependencies |
| `inspector` | at phase gates, checks every claim of done against evidence (files, test output, axe, screenshots), no placeholders, no skipped steps |
| `counter-inspector` | reviews the inspector once: re-checks findings and a sample of accepted claims; the review ledger caps rounds and settles disputes by evidence, otherwise the person decides |
| `3d-artist` | reviews 3D models and their page: scale, topology, UVs, PBR materials, light, budgets, GPU memory, FPS, fallback |
| `impeccable-*` (5) | finish, motion, asset, documentation and live-edit helpers from Impeccable |

## Cinematic motion

- **cinematic-ui**: a six-axis creative engine with an anti-template lock, a motion kit (`reel.js`,
  `type-fx.js`), screening scripts that flag "AI-default" tells, and **App Mode** for dashboards.
- **scroll-film**: the top of the page is one continuous camera move that advances as you scroll and
  dissolves into the content. Two paths: pure code (GSAP and Lenis, free), or a film generated with
  an image-to-video model and chained clip after clip. Free checks run before you spend a credit:
  storyboard direction, continuity inside each clip and seams between clips.
- **Reduced motion** is always honoured, and performance budgets are checked on a mid-range phone.

## 3D models

**model-3d** decides first whether 3D is worth it (a poster, a video or CSS 3D is often enough), then
makes the model in one of three lanes: a reproducible Blender script (`bpy`), AI generation cleaned up
in Blender, or a licensed asset. Textures are baked at 4K; the web gets a 2K desktop and a 1K phone
variant within numeric budgets (triangles, MB, draw calls, GPU memory, FPS), compressed with
quantization, Meshopt, Draco or KTX2, and a Cycles poster that is the LCP image and the fallback.
Scripts: `blender-model.py` (model, unwrap, bake, GLB, poster), `optimize-model.mjs` (variants, with
bisection on the simplify ratio), `check-3d-budget.mjs` (zero-dependency GLB budget check, CSP
warning for WebAssembly decoders), `allocate-3d-budget.mjs` (knapsack split of a page budget).
A working demo lives in `skills/model-3d/example/`.

## Knowledge base

The skills and agents look things up instead of guessing. `node knowledge/kb.mjs search "focus order"`
runs a BM25 search across three tiers:

| Tier | What it is | Licence |
|---|---|---|
| `knowledge/topics/` | **109 original topic files** in 23 areas: senior design, UX and engineering judgment, site types, 3D, accessibility, typography, colour, UX, patterns, motion, design systems, architecture, APIs, backend and data, security, performance, SEO and content, operations, maps, AI trends… Each has principles, do and don't lists, checklists, numbers and sources | MIT |
| `knowledge/open/` | open documentation reproduced with attribution: **web.dev Learn** (130 modules), **OWASP Cheat Sheets** (143), **OWASP ASVS 5.0** | CC BY 3.0 / CC BY-SA 4.0 |
| `knowledge/library/` | reading guides that point you to the best books on each topic | MIT |

Numbers are current: WCAG 2.2 AA and the European Accessibility Act (in force since 28 June 2025),
OWASP Top 10:2025, ASVS 5.0, and Core Web Vitals thresholds (LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 at p75).

**How the search works.** No server, no database, no internet: plain Node over Markdown files.

1. Every note is split into sections at its headings.
2. An **inverted index** maps each word to the sections that contain it and how often. It is saved
   to `knowledge/.cache/` and rebuilt only when a note is added, changed or removed
   (`node knowledge/kb.mjs index` forces it).
3. A query visits only the sections listed under its own words and ranks them with **BM25**.
   Heading words count double, the aliases in `knowledge/INDEX.md` add synonyms (INP → interaction
   to next paint), and the original notes in `topics/` come first.
4. The vocabulary is kept sorted, so a **binary search** completes partial words: `accessib` finds
   accessibility and accessible.
5. A **min-heap** keeps only the best results instead of sorting them all.
6. Words are reduced to a simple stem, so plurals and verb forms meet (`fonts` finds font).
7. Questions in Italian or in plain words work: `INDEX.md` maps common Italian and everyday words
   ("sito lento", "hacked", "crowded") to the terms the notes use.
8. Several wordings in one call are searched separately and fused by rank:
   `node knowledge/kb.mjs search "sito lento | page speed lcp | slow loading"`.

**How good is it.** `node tests/kb-eval.mjs` measures 100 questions with known answers; CI fails if
the share of right answers in the top 3 drops. In 3.2.0: 98% with expert keywords, 85% on questions
written before tuning, 100% on the Italian set (used while writing the aliases, so optimistic).

A search from the command line takes about 0.1 s (it was 0.6–0.9 s before the index), and about
1 ms inside a running process.

## Quality gates and hooks

Hooks are plain Node, so they work the same on Windows, macOS and Linux.

- **Before each request** about a website (prompt-boost): the request is split into facets
  (3D, motion, e-commerce, legal, performance...) and each gets its own note and slice of the budget,
  plus notes chosen as a senior would (the site type, one senior-judgment note on design, UX or engineering, and
  the launch checklist when a page is built or published), with their checklist, numbers and matched
  rules, never whole books; plus the project state from `docs/state.md` and the skill that fits,
  about 1,500 tokens at most. Silent on short replies and
  off-topic requests; every injection is logged in `.cwb/boost-log.jsonl`. Off with `CWB_BOOST=off`
  or `{"promptBoost": false}`. Whether it helps is measured, not assumed: `tests/ab/`.
- **After each edit** to a UI file: literal colours and fonts that bypass the design tokens, and
  text/background pairs with insufficient contrast.
- **At the end of a turn**: placeholder text left in (`[TO PROVIDE]`, `[DA FORNIRE]`, lorem ipsum), a state file
  that was not updated, and a design pass with Impeccable, only if UI files changed.
- **Gates**: a phase does not close until its gate passes. Examples: critique at design, review at
  architecture, axe and Lighthouse at verify, security review before deploy.
- Turn hooks off per project in `.cwb/hook.json`.

## Showcase

Sites and interfaces designed with the plugin's method.

<table>
  <tr>
    <td><img src="docs/assets/showcase-elias-monroe.jpg" alt="Editorial author site on a MacBook and an iPhone"></td>
    <td><img src="docs/assets/showcase-corbel-dashboard.jpg" alt="Commerce dashboard in App Mode on a MacBook and an iPhone"></td>
  </tr>
  <tr>
    <td><img src="docs/assets/showcase-clothing-rail.jpg" alt="Interactive clothing rail on a MacBook and an iPhone"></td>
    <td><img src="docs/assets/showcase-kedhareswer.jpg" alt="Fashion campaign landing on a MacBook and an iPhone"></td>
  </tr>
  <tr>
    <td><img src="docs/assets/showcase-folio.jpg" alt="Tactile portfolio folio on a MacBook and an iPhone"></td>
    <td><img src="docs/assets/showcase-glass-folders.jpg" alt="Glass file manager interface on a MacBook and an iPhone"></td>
  </tr>
</table>

Live projects: [OpenAccessMap](https://openaccessmap.onrender.com/) ·
[Cadence Coordinator](https://cadence-coordinator.onrender.com/) (free hosting: the first load can take a minute).

All mockups are pure HTML and CSS, rendered by `python3 tools/render/render.py`. Add `--shoot` to
capture the live sites too.

## Why not just prompt?

| | Plain prompting | A single design skill | **Cinematic Web Builder** |
|---|---|---|---|
| Knows where your project is | no | no | yes: a site log and a router |
| Covers idea → deploy → maintenance | no | partly | yes: 6 lanes, 11 phases |
| Independent critique and review | no | sometimes | yes: clean-context agents at every gate |
| Accessibility and security as gates | rarely | partly | yes: WCAG 2.2 AA, OWASP ASVS 5.0 |
| Cites sources | no | no | yes: a searchable knowledge base |
| Explains choices to non-experts | depends | no | yes: guided mode |
| Cinematic motion with performance budgets | no | sometimes | yes |

## Requirements

- Claude Code with plugin support.
- Node.js 20 or newer. Python 3.10 or newer for image, film and traffic scripts.
- Optional: Chrome or Chromium (screenshots, axe, Lighthouse), `ffmpeg` (scroll films), OpenAI or
  fal API keys (generated assets), accounts on your chosen host.

## FAQ

**Do I need to know how to code?** No. Guided mode explains every choice and asks you only for
decisions. Professionals can use studio mode.

**Which frameworks?** The `architecture` phase picks per project: plain HTML, Astro, Next.js,
Shopify or external services. Each choice is explained with its alternatives and recorded as an ADR.

**Will it cost money?** The plugin is free. Hosting can be free for most small sites (the `deploy`
phase shows the calculation). Generated images and films are paid by you, and the scripts always
show a quote before spending.

**Does it work in Italian?** Yes. Skills are written in English and reply in your language. Router
triggers include Italian phrases.

**Can I use it on an existing site?** Yes: `audit-site`, `redesign-site`, `change-site` and
`maintain-site` all start from a URL or a folder.

**I used v2 (Italian skill names).** See [docs/MIGRATION-v3.md](docs/MIGRATION-v3.md). Old project
folders (`docs/stato.md`, `sito/`, `asset/`) still work.

## Contributing

Issues and pull requests are welcome. Run the self-tests before you open a PR:

```bash
node tests/validate-plugin.mjs
node --test "tests/*.test.mjs"
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for how skills, agents and knowledge files are written.

## Credits and licences

- **Cinematic Web Builder** © 2026 Matteo Cesandri, [MIT](LICENSE).
- **[Cinematic UI](https://github.com/akseolabs-seo/cinematic-ui)** by akseolabs-seo, MIT, merged in `skills/cinematic-ui/`.
- **[Impeccable](https://github.com/pbakaus/impeccable)** by Paul Bakaus, Apache 2.0, bundled unmodified.
- **[web-designer-plugin](https://github.com/MickeyAlton33/web-designer-plugin)** by Mickey Alton, MIT: CSS 3D patterns adapted (rewritten, with accessibility fixes) in `knowledge/topics/3d/when-to-use-3d.md`.
- **[web.dev Learn](https://web.dev/learn)** content, CC BY 3.0; **[OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)** and **[OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/)**, CC BY-SA 4.0.
  Each folder in `knowledge/open/` has a `LICENSE-NOTE.md`.

See [NOTICE](NOTICE) for details.

<p align="center"><br><b>Built something with it?</b> Open an issue with a link: the best sites join the showcase.<br>
If the plugin helped you, <a href="https://github.com/mchartt/cinematic-web-builder/stargazers"><b>⭐ leave me a star</b></a>: it helps the next person find it.</p>
