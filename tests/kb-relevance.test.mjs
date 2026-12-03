import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createKb, fuse, stem, tokenize } from '../knowledge/kb.mjs';
import { evaluate, publicTiers, relevance } from './kb-eval.mjs';

const kb = createKb({ tiers: publicTiers(), cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'kb-rel-')) });

// Floors a little under the measured values (3.2.0: terms 98%, plain 45%, it 100%, heldout 85% in the
// top 3), so a change that makes answers worse fails CI. Raise them when the search improves.
const FLOORS = {
  terms: { hit3: 0.95, mrr: 0.85 },
  plain: { hit3: 0.40, mrr: 0.40 },
  it: { hit3: 0.90, mrr: 0.85 },
  heldout: { hit3: 0.80, mrr: 0.70 },
};

for (const [group, floor] of Object.entries(FLOORS)) {
  test(`relevance: ${group} queries find the right note`, () => {
    const m = evaluate(kb, relevance[group]);
    const misses = m.misses.map((x) => `${x.query} -> ${x.first}`).join('\n');
    assert.ok(m.hit3 >= floor.hit3, `hit@3 ${m.hit3.toFixed(2)} < ${floor.hit3}\n${misses}`);
    assert.ok(m.mrr >= floor.mrr, `MRR ${m.mrr.toFixed(2)} < ${floor.mrr}\n${misses}`);
  });
}

test('stem joins plurals and verb forms without cutting short words', () => {
  assert.equal(stem('fonts'), stem('font'));
  assert.equal(stem('loading'), stem('loaded'));
  assert.equal(stem('caching'), stem('cache'));
  assert.equal(stem('policies'), 'policy');
  assert.equal(stem('running'), 'run');
  for (const word of ['css', 'status', 'class', 'analysis', 'h264', 'wcag']) assert.equal(stem(word), word);
});

test('Italian function words are dropped', () => {
  assert.deepEqual(tokenize('come scegliere il colore della pagina'), tokenize('scegliere colore pagina'));
});

test('fuse puts first what several wordings agree on', () => {
  const a = [{ file: 'x.md', line: 1 }, { file: 'y.md', line: 1 }];
  const b = [{ file: 'z.md', line: 1 }, { file: 'y.md', line: 1 }];
  assert.equal(fuse([a, b])[0].file, 'y.md');
});

test('a question in Italian reaches the English note', () => {
  assert.equal(kb.search('tema scuro')[0].file, 'topics/color/dark-mode-and-theming.md');
});
