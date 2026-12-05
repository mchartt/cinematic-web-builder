# Routing acceptance cases

`fixtures/routing-cases.json` holds 53 requests with the lane the `start` skill should choose:
the 30 phrases of `skills/start/references/routing-table.md` (rows 31–32, added in 3.3.0, are covered by cases 51–53) plus 20 new wordings, mostly Italian.
CI checks that the cases are well formed (`routing-cases.test.mjs`); the run itself needs Claude
Code signed in, so it happens on your computer:

```
node tests/routing-eval.mjs              # every case, with a hint to answer "LANE: <skill>"
node tests/routing-eval.mjs --natural    # no hint: do the skills trigger on their own?
node tests/routing-eval.mjs --only 6,14 --jobs 1 --model sonnet
```

Each case runs in a scratch project in the temp folder whose `docs/state.md` matches the case
(none, phase 3, phase 7, phase 8, online). The session may only read. Pass = every case, or every
miss fixed in the routing table, the `start` skill or a skill description. Record each run below
(the script prints the row).

| Run date | Model | Pass | Misses |
|---|---|---|---|
| pending: first run on the owner's computer | | | |
