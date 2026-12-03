# Migrating from v2 to v3

v3 renames everything to English and adds an automatic entry point. Existing v2 projects keep working.

## What still works without changes
- Projects with `docs/stato.md` and code in `sito/`: hooks, router and lanes find them.
- Placeholders `[DA FORNIRE: …]` are still caught.
- `.cwb/hook.json` key `fineTurno` is still honoured (v3 name: `endOfTurn`).

## Renamed skills

| v2 | v3 |
|---|---|
| crea-sito, sito-professionale | `build-site` (modes guided, studio) — usually reached via `start` |
| setup-iniziale | `setup` |
| intervista-idea | `interview` |
| obiettivi-sito | `goals` |
| tipologia-sito | `site-type` |
| architettura-sito | `architecture` |
| design-sito | `design` |
| crea-asset | `assets` |
| costruisci-sito | `build` |
| verifica-sito | `verify` |
| deploy-sito | `deploy` |
| libreria-ricette | `recipes` |
| sito-film | `scroll-film` |
| (new) | `start`, `change-site`, `redesign-site`, `audit-site`, `maintain-site`, `secure-site`, `knowledge`, `cinematic-ui` |

## Renamed agents
critico-design → `design-critic`; architetto-design-system → `design-system-architect`;
esperto-ux → `ux-expert`; revisore-ingegneria → `engineering-reviewer`; tester-qa → `qa-tester`;
new: `security-reviewer`.

## Renamed project files (new projects)
`docs/stato.md` → `docs/state.md`; `strumenti.md` → `tools.md`; `obiettivi.md` → `goals.md`;
`tipologia.md` → `site-type.md`; `architettura.md` → `architecture.md`; `decisioni.md` → `decisions.md`;
`verifica.md` → `verify.md`; `manuale-proprietario.md` → `owner-manual.md`; `revisioni/` → `reviews/`;
`asset/` → `assets/` (`originali` → `originals`, `ottimizzati` → `optimised`); `sito/` → `site/`.
To migrate an old project fully, ask `start`: "migrate this project to v3 names".

## Renamed scripts
verifica-pagina.mjs → `check-page.mjs`; controllo-testi.mjs → `check-copy.mjs`;
metriche-codice.mjs → `code-metrics.mjs`; ottimizza-immagini.py → `optimise-images.py`;
genera-immagine.py → `generate-image.py`; stima-traffico.py → `estimate-traffic.py`;
indice-ricette.py → `recipe-index.py`; chiave-presente.sh → `key-present.sh`.
