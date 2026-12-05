# Changelog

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
