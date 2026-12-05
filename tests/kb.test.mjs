import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { tokenize, expandQuery, search } from '../knowledge/kb.mjs';

const kb = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'knowledge', 'kb.mjs');
const run = (...args) => execFileSync(process.execPath, [kb, ...args], { encoding: 'utf8' });

test('tokenize lowercases, drops stop words and short tokens', () => {
  assert.deepEqual(tokenize('The Contrast ratio of BODY text'), ['contrast', 'ratio', 'body', 'text']);
});

test('expandQuery adds aliases from the index', () => {
  const expanded = expandQuery(['cwv'], { cwv: ['core', 'web', 'vitals'] });
  assert.ok(expanded.includes('vitals'));
});

test('contrast query returns an accessibility topic in the top 3', () => {
  const hits = search('contrast ratio body text', { top: 3, tier: 'topics' });
  assert.ok(hits.some((hit) => hit.file.includes('topics/accessibility/')), JSON.stringify(hits.map((h) => h.file)));
});

test('tier filter returns only that tier', () => {
  const hits = search('content security policy', { top: 5, tier: 'open' });
  assert.ok(hits.length > 0);
  assert.ok(hits.every((hit) => hit.file.startsWith('open/')));
});

test('no hits prints "no results" and exits 0', () => {
  assert.match(run('search', 'xyzzyqqq'), /no results/);
});

test('list prints the topic areas', () => {
  const out = run('list');
  assert.match(out, /security/);
  assert.match(out, /typography/);
});

test('several wordings separated by | are searched and fused', () => {
  const out = run('search', 'sito lento | page speed lcp | slow loading', '--top', '3');
  assert.match(out, /topics\/performance\//);
});

test('tier-filtered ranking does not move when another tier grows (private books)', async () => {
  const fs = await import('node:fs');
  const os = await import('node:os');
  const path = await import('node:path');
  const { createKb } = await import('../knowledge/kb.mjs');
  const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
  const topics = path.join(here, '..', 'knowledge', 'topics');
  const books = fs.mkdtempSync(path.join(os.tmpdir(), 'cwb-books-'));
  for (let i = 0; i < 40; i++) fs.writeFileSync(path.join(books, `b${i}.md`), `# Book ${i}\n\n## Chapter\n\n${'portfolio gallery projects mobile phone fast '.repeat(200)}\n`);
  const cache = (n) => fs.mkdtempSync(path.join(os.tmpdir(), `cwb-cache-${n}-`));
  const q = 'portfolio galleria progetti veloce sul telefono';
  const alone = createKb({ tiers: { topics }, cacheDir: cache('a') }).search(q, { top: 5, tier: 'topics' }).map((h) => h.file);
  const withBooks = createKb({ tiers: { topics, private: books }, cacheDir: cache('b') }).search(q, { top: 5, tier: 'topics' }).map((h) => h.file);
  assert.deepEqual(withBooks, alone);
});
