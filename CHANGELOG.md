# Changelog

## 3.1.0 (2026-12-03)

### Changed
- Knowledge search uses an inverted index cached on disk (rebuilt only when a note changes), binary search
  over the sorted vocabulary for partial words, and a min-heap for the top results. Same ranking as
  before (golden test); a command-line search drops from 0.6–0.9 s to about 0.1 s.
- New command: `node knowledge/kb.mjs index`.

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
