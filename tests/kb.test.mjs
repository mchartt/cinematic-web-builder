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
