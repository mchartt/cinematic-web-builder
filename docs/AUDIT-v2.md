# Audit of cinematic-web-builder v2.0.0 (pre-release)

Date: 2026-12-03. Scope: 14 skills, 10 agents, 2 hooks, 14 shared scripts, 14 templates.
Method: line review of hooks and orchestrators; trigger-overlap check of every skill description;
phase-by-phase walk of the lifecycle (new site, change, redesign, operate); syntax check of every
`.mjs`, `.js` and `.py` file (all pass).

Verdict: the build pipeline (idea, then online) is strong: gates, ADRs, independent reviewers,
hooks. The gaps are at the edges of the lifecycle: entry routing, life after launch, security,
web apps, and packaging for public release.

## Findings (one line each: location, problem, fix)

### Packaging and release
- `/`: 🔴 bug: no LICENSE file at repository root. Add MIT LICENSE; keep Apache-2.0 for the bundled Impeccable folder.
- `.claude-plugin/plugin.json`: 🔴 bug: no `repository`, `homepage`, `license`; no `marketplace.json`. Users cannot `/plugin marketplace add owner/repo`. Add both.
- `skills/*`: 🟡 risk: Italian-only names (`crea-sito`, `verifica-sito`) block non-Italian users and search. Rename to English; reply in the user's language.
- `skills/sito-film` vs user-level `sito-film`: 🟡 risk: two skills with the same name and triggers compete. Rename the plugin one to `scroll-film`.
- `/`: 🟡 risk: the plugin has no tests of its own. Add `tests/` with hook unit tests and a frontmatter validator in CI.

### Entry and routing
- `skills/crea-sito` + `skills/sito-professionale`: 🟡 risk: both are orchestrators with overlapping triggers ("sito su misura", "rifai il sito"); Passo 0 is duplicated. Add one router skill (`start`) that classifies intent and project state, then hands off. Keep two orchestration *modes* (guided, studio) in one director.
- `/`: 🔴 bug: no route for "I already have a site; change one thing". Requests like "add a page", "change the prices", "the menu breaks on mobile" fall into a full 10-phase pipeline. Add a `change-site` lane with impact analysis and a regression check.
- `/`: 🟡 risk: redesign is a paragraph inside `sito-professionale` §3. Promote it to a `redesign-site` lane: audit, content inventory, URL map and 301 redirects, SEO parity, side-by-side screening.
- `/`: 🟡 risk: no lane for life after launch: dependency updates, uptime, backups, analytics review, content calendar. Add `maintain-site`.

### Coverage gaps
- `/`: 🔴 bug: no security discipline beyond "security headers" at gate 9. Missing: threat model, CSP, form abuse (spam, injection), secrets, dependency audit, auth and session rules, Supabase RLS, OWASP Top 10:2025 mapping. Add `secure-site` skill, `security-reviewer` agent, gate 7S.
- `/`: 🟡 risk: no web-app or dashboard site type: the screenshots users ship (dashboards) have no profile. Merge Cinematic UI App Mode as type `web-app`.
- `/`: 🟡 risk: performance only appears as a Lighthouse number. Add a performance budget (LCP, INP, CLS, JS kB) to NFR templates and the verify chain.
- `/`: 🟡 risk: no i18n guidance (hreflang, locale routing, translated alt). Add to architecture refs and the type profiles.
- `/`: 🟡 risk: no CI template. Sites ship without automatic lint, test or Lighthouse on pull requests. Add `.github/workflows/ci.yml` to the build skill.
- `/`: 🟡 risk: theory lives in 5 short summaries; no retrievable knowledge. Add `knowledge/` with topic files, an index and a search script.

### Hooks
- `hooks/hooks.json` L8, L31, L56: 🔴 bug: runs `sh`. On Windows without Git Bash on PATH, every edit errors. Port the Impeccable bridge to Node (`impeccable-bridge.mjs`).
- `hooks/hooks.json` Stop: 🟡 risk: a full Impeccable pass (60 s timeout) on every turn end, even after a docs-only edit. Run it only when UI files changed in the turn.
- `cwb-hook.mjs` `checkLiteralColors`: 🔵 nit: flags `rgba()` inside `box-shadow` and `transparent` gradients as token violations. Skip shadow and gradient properties.
- `cwb-hook.mjs` `sessionFile`: 🔵 nit: session files in tmp are never removed. Delete files older than 7 days on start.
- `cwb-hook.mjs` `parseColor`: 🔵 nit: `oklch()` returns null, so token contrast is unchecked for OKLCH palettes, which are the modern default. Add OKLCH-to-sRGB conversion.
- `cwb-hook.mjs` `checkRootAtStop`: 🟡 risk: hardcoded Italian folder names (`sito`, `docs/stato.md`, `[DA FORNIRE`). Move to English (`site/`, `docs/state.md`, `[TO PROVIDE`) and accept the old names for migration.

### Reviewers and gates
- `agents/*`: 🟡 risk: no reviewer owns security or content/SEO. Add `security-reviewer`; give SEO to `qa-tester` with explicit checks.
- `shared/cancelli-qualita.md`: 🔵 nit: gate 9 checks headers but no gate checks a backup and rollback path. Add "rollback tested" to gate 9.

## What already works and is kept
Gates with evidence; clean-context reviewers; ADRs; tokens in three tiers; contrast checks in a
hook; the recipe library; cost transparency; the scroll-film engine; the bundled Impeccable flow.
