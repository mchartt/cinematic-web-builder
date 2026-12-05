# Changelog

## 3.6.1

- Prompt-boost: legal and accessibility facets are never cut by the cap (forgetting them costs fines);
  cap raised to 5 facets and 8 notes, still within ~1,500 tokens.
- Digests quote wrapped bullets whole (before, a rule that went on a second line was cut mid-sentence).
- The brief, `build` §1b and `build-site` tell Claude to search the web when the notes do not cover
  something or a fact may have changed (laws, prices, deadlines, versions), citing official sources.
- Reviewer agents (`3d-artist`, `design-critic`, `engineering-reviewer`, `design-system-architect`,
  `qa-tester`, `inspector`, `counter-inspector`) can use WebSearch and WebFetch to check facts against
  official sources; they still never modify files.
- Build requests without the word "sito" ("crea un negozio online...") now get the brief outside a project.
- Tests: 109.

## 3.6.0

- Query decomposition in the prompt-boost hook (`hooks/scripts/facets.mjs`, no model call, ~5–70 ms):
  the request is split into facets (3D, motion, e-commerce, legal, content, performance, accessibility,
  visual, SEO, deploy, security, forms), first mentioned first, at most 4. Each facet gets its own note
  from its own area and an equal slice of the ~1,500-token budget; notes are never repeated across facets.
- Edge cases: pasted code, data URIs and long blobs ignored; prompts cut to 2,000 characters of prose;
  negation ("senza 3D") excludes the facet, its notes and its skill; contradictions ("senza 3D... con
  three.js") make the brief ask; facets over the cap are listed, not dropped silently; site words in
  non-site talk stay silent; BOM/CRLF in input and `docs/state.md` handled; broken stdin, non-string
  prompts and a 3.5 s self-timeout all fail open.
- `build` §1b and `build-site`: split the brief into sub-tasks, one per facet, and search the notes when
  a sub-task starts (just in time), with edge cases.
- New note `3d/expert-modelling-process`: reference first, blockout and proportions, structure as the
  real thing is made, bevels, worn materials, studio light, render-look-fix loop, realtime vs Cycles
  image-sequence lane with numbers. `model-3d` §3 and §5 follow it.
- Inspector and counter-inspector agents with a review ledger (`hooks/scripts/review-ledger.mjs`)
  that guarantees the review ends: hierarchy (counter-inspector reviews the inspector, never the reverse),
  at most 2 inspector passes and 1 counter round per gate, fingerprint dedup of findings, tie-break by
  checked evidence else the person decides, token/time budget that closes the gate. The end-of-turn hook
  reminds of gates waiting for the person and now also catches "Nome Cognome" and zero VAT numbers.
- Tests: `tests/facets.test.mjs` (21 cases), `tests/review-ledger.test.mjs` (16 cases, including 200
  random step sequences that never exceed the caps).

## 3.5.1

- Metals: new section "Metals need something to reflect" in `knowledge/topics/3d/lighting-and-rendering.md`
  (strip lights, emissive cards hidden from camera, roughness range) and a `metalEnvironment()` snippet in
  `skills/model-3d/references/integration.md`. Brass rendered against a black world looked dull.
- Setup: ffmpeg, Pillow and KTX-Software with install and check commands per OS.

## 3.5.0 (2026-12-05)

Goal: results at the level of a senior designer and engineer, not a competent first draft. The A/B test
of 3.4.0 showed the hook amplifies what the notes contain: the vase page lost because no note asked for
shipping, VAT and returns, and placeholders survived in both arms.

### 11 new knowledge notes (108 notes, 23 areas)
- `operations/launch-readiness`: no placeholders, real content inventory, legal identity (VAT number on
  the home page, DPR 633/1972 art. 35; D.Lgs. 70/2003 art. 7), privacy and Garante 2021 cookie rules,
  EU ODR link removed (platform closed 20 July 2025), working basics.
- `patterns/ecommerce-product-page`: the buyer's questions in order; EU rules (prices with VAT,
  delivery costs before the order, 14-day withdrawal, 30-day prior price for discounts, review
  verification, personalised prices, EAA).
- `ux/specific-content-and-proof`: facts before adjectives, sourced proof, ask instead of inventing.
- `visual-foundations/concept-driven-design`: a direction derived from the subject, one signature
  element that answers a visitor question, one constraint.
- `site-types/`: landing page, portfolio, local business, e-commerce store, each with its expert move.
- `expert/`: senior design judgment (hierarchy budget, typographic craft, optical alignment, motion
  choreography), senior UX judgment (designing the decision, information at the moment of doubt),
  senior engineering judgment (platform first, progressive enhancement, reversible decisions,
  unhappy paths first).

### prompt-boost composes like a senior
Up to 5 notes, by rule as well as by search: the suggested skill's entry note, the site type's note,
the best topic hit, one senior-judgment note (design, UX or engineering, by the request), the launch
note when a page is built or published (verb + page word, or "pubblica"), then more topic hits.
Instruction in the brief: work at senior level and never fill gaps with invented facts.

### Tests
69 pass. Relevance eval: terms, plain and Italian unchanged; held-out MRR 0.78 → 0.73 because the new
`site-types/landing-page` now ranks first for "landing page structure" (expected answer:
`patterns/page-templates`, now 5th). The held-out set was not edited to hide this.

## 3.4.0 (2026-12-05)

### New hook: prompt-boost (`UserPromptSubmit`)
The knowledge notes only help when someone searches them; now the search runs on every request.
- Before Claude reads a request about a website, `hooks/scripts/prompt-boost.mjs` searches
  `knowledge/topics` (BM25, about 0.1 s) and adds a short brief: the 2-3 best notes with the sections
  that matched, their checklist and numbers, the file to cite, the suggested skill, and the project
  state from `docs/state.md` when it exists. Cap about 1,500 tokens; whole books are never injected.
- Searches the topic, not the delivery words: "in questa cartella", "pronta da pubblicare",
  "senza framework", file names are removed first (they pulled in the deploy and stack notes). When a
  skill is suggested, its entry note comes first (for `model-3d`, when-to-use-3d).
- Silent on short replies ("ok", "prova"), on requests that are not about websites outside a plugin
  project, and when nothing scores high enough. Off with `CWB_HOOK=off`, `CWB_BOOST=off` or
  `.cwb/hook.json` `{"promptBoost": false}`. Each injection is logged to `.cwb/boost-log.jsonl`.
- Tests: `tests/prompt-boost.test.mjs` with `tests/fixtures/boost-cases.json` (right note injected,
  silence on off-topic and short prompts, size cap, opt-out, CLI output, broken input).

### A/B harness: `tests/ab/`
Three briefs built twice with the boost on and off, blind copies, design-critic judgement, report.
The hook earns its place only if it wins on most briefs and Lighthouse/axe agree.

## 3.3.0 (2026-12-05)

### New skill: `model-3d`
Photoreal 3D models for websites, from the question "is 3D worth it here?" to a model on the page.
- Eight phases: 3D brief, lane per asset, model, UV and PBR textures, light and poster, export and
  variants, integration, verification and impact measurement. Template `docs/3d.md`.
- Three lanes with pros and cons: Blender scripted (`bpy`, also through the Blender MCP), AI
  generation plus Blender clean-up (Meshy, Higgsfield), licensed assets (Poly Haven, ambientCG, Sketchfab).
- "Ultra-realistic 4K" means 4K source textures and poster; the web gets 2K desktop and 1K phone
  variants within numeric budgets, and the trade-off is shown, not hidden.
- Scripts:
  - `blender-model.py`: procedural ceramic vase at real scale, Smart UV, procedural material baked
    to Base Color, Roughness and Normal, glTF-clean material, GLB, Cycles poster (AgX, 85 mm).
    Tested with Blender 5.3 (`pip install bpy`).
  - `optimize-model.mjs`: per-tier variants with glTF-Transform 4.5: resize, WebP/AVIF/KTX2 (normal
    maps near-lossless), simplification to the triangle budget by bisection, quantize/Meshopt/Draco.
  - `check-3d-budget.mjs`: zero-dependency GLB measurement (triangles, draw calls, textures, GPU
    memory) against phone, desktop and hero budgets; flags WebAssembly decoders for the CSP.
  - `allocate-3d-budget.mjs`: exact multiple-choice knapsack (dynamic programming) to split one
    page budget among several models.
- `example/`: three r187 page with tiered GLBs (phone 0.27 MB / 23.7k triangles, desktop 0.68 MB),
  poster as LCP and fallback, render on demand, adaptive pixel ratio, reduced motion, keyboard.
  Checked headless at desktop, phone, reduced motion and without WebGL (CLS 0).
- References: lanes, web pipeline (budgets, codecs, CSP, measured sizes), integration recipes
  (plain HTML, React like the portfolio, Next.js with React Three Fiber, Astro, model-viewer).

### New agent: `3d-artist`
Clean-context review of scale, topology, UVs, materials, light, poster hand-off, budgets, GPU
memory, runtime and fallback, with measured numbers and file and line.

### Knowledge: 3D area and seven reading guides
- `knowledge/topics/3d/` (10 notes): when to use 3D (with CSS 3D patterns adapted from
  web-designer-plugin, MIT), modelling and topology, PBR materials and baking, lighting and
  rendering, the glTF web pipeline, three.js integration, the maths of 3D, optimisation as a
  decision problem, measuring impact with experiments, sourcing models.
- Reading guides for Freeman (Blender), Tazetdinov (Three.js and Next.js), Straccia (Three.js and
  A-Frame), Kochenderfer and Wheeler (Algorithms for Optimization), Chen and Moser (Applied
  Mathematics Toolkit), Taddy et al. (Modern Business Analytics), Edward et al. (Enterprise GenAI).
  Notes cite chapters; no book text is reproduced.
- English and Italian aliases for 3D searches. Relevance on the 100-question set is unchanged
  (terms 98%, plain 45%, Italian 100%, held-out 85% in the top 3); golden snapshot updated.

### Wiring
- `start` routes 3D requests to `model-3d` (routing table rows 31–32, cases 51–53).
- `build`, `build-site`, `assets`, `scroll-film` hand 3D work to `model-3d`; `verify` gains a 3D
  check (budgets, FPS, fallback, CSP); `qa-tester` tests the viewer; `design-critic` judges 3D realism.

## 3.2.0 (2026-12-03)

### Knowledge search: finds the right note more often
Measured on 100 questions in `tests/fixtures/kb-relevance.json` (`node tests/kb-eval.mjs`), share
with the right note in the top 3, public notes:

| Questions | 3.1.0 | 3.2.0 |
|---|---|---|
| Expert keywords, English (40) | 95% | 98% |
| Plain words, English (20), one wording | 20% | 45% |
| Plain words, English, three wordings fused (simulated) | – | 85% |
| Italian (20) | 30% | 100% |
| Held out: written before tuning, never used to choose aliases (20) | 70% | 85% |

The plain and Italian sets were used while writing the aliases, so their gains are optimistic;
the held-out set is the fair one.

- Light English stemming: plurals and verb forms meet ("fonts"/"font", "loading"/"loaded").
- Italian queries: Italian function words are ignored, and the aliases in `knowledge/INDEX.md`
  map about 190 common Italian words and everyday English words ("slow", "hacked", "crowded")
  to the terms the notes use. Every topic note also lists Italian keywords and plain phrases.
- A match through an alias or a word completion now counts as covering the word typed.
- Several wordings in one search, fused by reciprocal rank:
  `node knowledge/kb.mjs search "sito lento | page speed lcp | slow loading"`. The `knowledge`
  skill now searches with three wordings by default.
- The private tier (your own books) weighs 0.8 and back matter (references, index, contents) is
  skipped, so long chapters push the topic notes down less. Override with `CWB_KB_PRIVATE_WEIGHT`.
- New relevance tests in CI with floors per group; `node tests/kb-eval.mjs --update-golden`
  rewrites the exact-ranking snapshot after an intended ranking change.

### Skills
- `audit-site`: severity cut-offs per area (Core Web Vitals, accessibility, security, privacy,
  SEO, design), so two audits of the same site agree.
- `maintain-site`: what to do with each finding and how fast, by severity.
- Skill versions follow the plugin version; `validate-plugin` checks it, and checks
  `marketplace.json` too.

### Routing acceptance run
- `tests/routing-eval.mjs` sends 50 requests (`fixtures/routing-cases.json`: the 30 rows of the
  routing table and 20 new wordings, mostly Italian) to Claude Code with the plugin loaded and a
  scratch project in the right state, and checks the lane `start` chooses. `--natural` checks
  that the skills trigger without a hint. Runs on your computer; CI checks the cases are valid.

## 3.1.0 (2026-12-03)

### Changed
- Knowledge search uses an inverted index cached on disk (rebuilt only when a note changes), binary search
  over the sorted vocabulary for partial words, and a min-heap for the top results. Same ranking as
  before (golden test); a command-line search drops from 0.6–0.9 s to about 0.1 s.
- New command: `node knowledge/kb.mjs index`.

### Fixed
- Windows: notes checked out with CRLF line endings lost their front matter and aliases, so scores
  differed from Linux. Line endings are normalised on read, files are read in sorted order on every
  system, and `.gitattributes` keeps LF in the repository.
- The golden search test uses only the public notes, so it passes without the owner's private library.

## 3.0.0 (2026-12-03)

A rewrite around one entry point and the whole life of a site. See [docs/MIGRATION-v3.md](docs/MIGRATION-v3.md).

### Added
- `start` router: reads `docs/state.md` and routes any request to a lane or phase (30-case routing table).
- Lifecycle lanes: `build-site` (guided and studio modes), `change-site`, `redesign-site`,
  `audit-site`, `secure-site`, `maintain-site`.
- `security-reviewer` agent and `secure-site`: threat model, OWASP Top 10:2025, ASVS 5.0 levels,
  headers and CSP, forms, auth and data.
- Cinematic UI 2.11.0 merged as `skills/cinematic-ui/` (creative engine, motion kit, screening,
  App Mode), with `scripts/sync-upstream.mjs`.
- Knowledge base: 87 original topic notes in 20 areas, web.dev Learn (CC BY 3.0), OWASP Cheat
  Sheets and ASVS 5.0 (CC BY-SA 4.0), reading guides, and `knowledge/kb.mjs` BM25 search.
- `knowledge` skill: answers with citations.
- `web-app` site type.
- Private library builder: `scripts/build-private-library.mjs` (local only, gitignored).
- Bilingual README (English and Italian), cover and device showcases rendered from CSS
  (`tools/render/`).
- CI on Ubuntu and Windows: `tests/validate-plugin.mjs` and Node unit tests.
- MIT licence and NOTICE.

### Changed
- All skills, agents, references, scripts and messages are in English; replies follow the user's language.
- Skill and agent names are English (`crea-sito` → `build-site`, `design-sito` → `design`, …).
- Hooks rewritten in Node only (Windows support) and split into small modules (`css-checks.mjs`, `session.mjs`)
  that pass the plugin's own code thresholds; the Impeccable design pass runs only when UI files changed.
- Script flags are English; v2 Italian flags still work as aliases.

### Removed
- `crea-sito` and `sito-professionale`, replaced by `start` and `build-site` (guided and studio modes).
- The `sh` hook launcher.

### Fixed
- `generate-film.py`: keyframe generation looked up the image module under its v2 name, and clip
  generation passed the clip list instead of the clip; both broke real runs. Covered by
  `tests/scroll-film.test.mjs`.

### Compatibility
- v2 projects keep working: `docs/stato.md`, `sito/`, `asset/`, `[DA FORNIRE]` markers and Italian CLI flags are recognised.

## 2.0.0
- Professional path (`sito-professionale`), specialist agents, quality gates and hooks.

## 1.0.0
- First release: the guided path from idea to a live site, in Italian.
