#!/usr/bin/env node
// Relevance check for the knowledge search: for each query in fixtures/kb-relevance.json, where does
// the first accepted topic file appear? Prints hit@1, hit@3, hit@8 and MRR per group.
//
//   node tests/kb-eval.mjs            public notes only (what CI measures)
//   node tests/kb-eval.mjs --all      every tier, including private/library when it exists
//   node tests/kb-eval.mjs --misses   also list the queries that miss the top 3
//   node tests/kb-eval.mjs --update-golden   rewrite fixtures/kb-golden.json after an intended ranking change
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createKb } from '../knowledge/kb.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const knowledge = path.join(here, '..', 'knowledge');

export const relevance = JSON.parse(fs.readFileSync(path.join(here, 'fixtures', 'kb-relevance.json'), 'utf8'));

export function publicTiers() {
  return { topics: path.join(knowledge, 'topics'), open: path.join(knowledge, 'open'), library: path.join(knowledge, 'library') };
}

export function allTiers() {
  return { ...publicTiers(), private: path.join(here, '..', 'private', 'library') };
}

/** Rank (0-based) of the first hit whose file is one of the accepted answers, or -1.
 *  Names starting with open/ or library/ are files of that tier; any other name is a topics/ file. */
export function rankOf(hits, accepted) {
  const files = accepted.map((name) => (/^(open|library)\//.test(name) ? `${name}.md` : `topics/${name}.md`));
  return hits.findIndex((hit) => files.includes(hit.file));
}

/** Metrics for one group of [query, accepted[]] pairs. */
export function evaluate(kb, queries, { top = 8 } = {}) {
  let hit1 = 0;
  let hit3 = 0;
  let hit8 = 0;
  let mrr = 0;
  const misses = [];
  for (const [query, accepted] of queries) {
    const hits = kb.search(query, { top });
    const rank = rankOf(hits, accepted);
    if (rank === 0) hit1++;
    if (rank >= 0 && rank < 3) hit3++;
    if (rank >= 0) {
      hit8++;
      mrr += 1 / (rank + 1);
    }
    if (rank < 0 || rank >= 3) misses.push({ query, rank, first: hits[0]?.file ?? 'none' });
  }
  const n = queries.length;
  return { n, hit1: hit1 / n, hit3: hit3 / n, hit8: hit8 / n, mrr: mrr / n, misses };
}

/** Exact rankings and scores for a few queries: kb-index.test.mjs fails on any unintended change. */
export function goldenSnapshot(kb, queries) {
  return queries.map(({ q, tier }) => ({
    q,
    tier,
    hits: kb.search(q, { top: 8, tier }).map((h) => ({ file: h.file, line: h.line, score: +h.score.toFixed(6) })),
  }));
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain && process.argv.includes('--update-golden')) {
  const file = path.join(here, 'fixtures', 'kb-golden.json');
  const kb = createKb({ tiers: publicTiers(), cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'kb-golden-')) });
  const queries = JSON.parse(fs.readFileSync(file, 'utf8')).map(({ q, tier }) => ({ q, tier }));
  fs.writeFileSync(file, `${JSON.stringify(goldenSnapshot(kb, queries), null, 1)}\n`);
  console.log(`rewrote ${path.relative(process.cwd(), file)} (${queries.length} queries)`);
} else if (isMain) {
  const tiers = process.argv.includes('--all') ? allTiers() : publicTiers();
  const kb = createKb({ tiers, cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'kb-eval-')) });
  const pct = (x) => `${Math.round(x * 100)}%`.padStart(4);
  console.log(`tiers: ${Object.keys(tiers).filter((t) => fs.existsSync(tiers[t])).join(', ')}`);
  for (const [group, queries] of Object.entries(relevance)) {
    if (group.startsWith('_')) continue;
    const m = evaluate(kb, queries);
    console.log(`${group.padEnd(8)} n=${String(m.n).padStart(2)}  hit@1 ${pct(m.hit1)}  hit@3 ${pct(m.hit3)}  hit@8 ${pct(m.hit8)}  MRR ${m.mrr.toFixed(2)}`);
    if (process.argv.includes('--misses')) {
      for (const miss of m.misses) console.log(`    ${miss.rank < 0 ? 'miss' : `#${miss.rank + 1}`.padEnd(4)} ${miss.query}  ->  ${miss.first}`);
    }
  }
}
