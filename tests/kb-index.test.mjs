import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createKb, search, prefixRange } from '../knowledge/kb.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const golden = JSON.parse(fs.readFileSync(path.join(here, 'fixtures', 'kb-golden.json'), 'utf8'));

function tempKb(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-'));
  const tier = path.join(root, 'topics');
  for (const [name, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(tier, name)), { recursive: true });
    fs.writeFileSync(path.join(tier, name), text);
  }
  return { root, tier, kb: createKb({ tiers: { topics: tier }, cacheDir: path.join(root, 'cache') }) };
}

test('indexed search returns the same ranking and scores as the previous linear scan', () => {
  for (const { q, tier, hits } of golden) {
    const got = search(q, { top: 8, tier }).map((h) => ({ file: h.file, line: h.line, score: +h.score.toFixed(6) }));
    assert.deepEqual(got, hits, `query "${q}" in ${tier}`);
  }
});

test('prefixRange finds every vocabulary word that starts with a prefix (binary search)', () => {
  const vocabulary = ['access', 'accessibility', 'accessible', 'accordion', 'color', 'contrast'];
  assert.deepEqual(prefixRange(vocabulary, 'accessib'), ['accessibility', 'accessible']);
  assert.deepEqual(prefixRange(vocabulary, 'zzz'), []);
});

test('a partial word finds sections through prefix expansion', () => {
  const { kb } = tempKb({ 'a.md': '# Accessibility\nKeyboard focus and screen readers.\n', 'b.md': '# Colour\nPalettes.\n' });
  const hits = kb.search('accessib');
  assert.equal(hits[0]?.file, 'topics/a.md');
});

test('the index is saved to disk and reused by a new instance without re-reading the notes', () => {
  const { root, tier, kb } = tempKb({ 'a.md': '# Focus order\nTab order follows reading order.\n' });
  kb.search('focus');
  assert.equal(kb.stats().source, 'built');
  const again = createKb({ tiers: { topics: tier }, cacheDir: path.join(root, 'cache') });
  assert.equal(again.search('focus')[0].file, 'topics/a.md');
  assert.equal(again.stats().source, 'cache');
});

test('changing, adding or removing a note rebuilds the index', () => {
  const { root, tier, kb } = tempKb({ 'a.md': '# Focus order\nTab order.\n' });
  kb.search('focus');
  fs.writeFileSync(path.join(tier, 'b.md'), '# Skip links\nA skip link jumps to main content.\n');
  const fresh = createKb({ tiers: { topics: tier }, cacheDir: path.join(root, 'cache') });
  assert.equal(fresh.search('skip link')[0].file, 'topics/b.md');
  assert.equal(fresh.stats().source, 'built');
});

test('snippets come from the matching section', () => {
  const { kb } = tempKb({ 'a.md': '# Intro\nNothing here.\n## Contrast\nBody text needs 4.5:1 contrast.\n' });
  const [hit] = kb.search('contrast');
  assert.equal(hit.line, 3);
  assert.match(hit.snippet, /4\.5:1/);
});

test('rebuild works where files cannot be deleted (it overwrites the cache instead)', (t) => {
  const { kb } = tempKb({ 'a.md': '# Focus order\nTab order.\n' });
  kb.search('focus');
  t.mock.method(fs, 'rmSync', () => { throw Object.assign(new Error('EPERM: operation not permitted'), { code: 'EPERM' }); });
  t.mock.method(fs, 'unlinkSync', () => { throw Object.assign(new Error('EPERM: operation not permitted'), { code: 'EPERM' }); });
  const index = kb.rebuild();
  assert.equal(index.docs.length, 1);
  assert.equal(kb.stats().source, 'built');
});
