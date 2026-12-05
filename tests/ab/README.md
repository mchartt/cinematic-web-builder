# A/B test of prompt-boost

Question: does the brief that `hooks/scripts/prompt-boost.mjs` adds before each request make better
sites, or is it noise? The arms differ only in `CWB_BOOST=on|off`.

1. `node tests/ab/run-ab.mjs build --out <folder outside the repo>` builds each brief in `briefs.json` twice.
2. `node tests/ab/run-ab.mjs blind --out …` copies the results to `blind/<id>/X|Y` (random) and writes `key.json`.
3. Objective checks on each blind folder, without looking at the key: Lighthouse (performance,
   accessibility, best practices), `@axe-core/cli` violations, page weight.
4. `node tests/ab/run-ab.mjs judge --out …`: the design-critic agent scores X and Y.
5. `node tests/ab/run-ab.mjs report --out …` unblinds.

Reading the result: three briefs show a direction, not a proof (Taddy, *Modern Business Analytics*,
ch. 5: small samples have wide uncertainty). Call it a win only if boost-on wins on most briefs **and**
the objective checks agree; otherwise keep the hook off by default and keep investing in the notes.
Never commit the `--out` folder.
