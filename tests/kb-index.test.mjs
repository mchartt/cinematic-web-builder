import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createKb, prefixRange } from '../knowledge/kb.mjs';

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

// The public notes only: BM25 scores depend on every indexed section, and private/library exists
// only on the owner's computer. After an intended ranking change (stemming, aliases, new notes),
// rewrite the golden file with `node tests/kb-eval.mjs --update-golden` and review the diff.
const knowledge = path.join(here, '..', 'knowledge');
const publicKb = createKb({
  tiers: { topics: path.join(knowledge, 'topics'), open: path.join(knowledge, 'open'), library: path.join(knowledge, 'library') },
  cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'kb-public-')),
});

test('search returns the reviewed ranking and scores (golden file)', () => {
  for (const { q, tier, hits } of golden) {
    const got = publicKb.search(q, { top: 8, tier }).map((h) => ({ file: h.file, line: h.line, score: +h.score.toFixed(6) }));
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

test('notes with Windows line endings (CRLF) are indexed exactly like LF notes', () => {
  const note = '---\ntitle: Responsiveness\naliases: [interaction-to-next-paint]\n---\n# Responsiveness\nKeep input delay low.\n## Measure\nUse field data.\n';
  const lf = tempKb({ 'a.md': note }).kb.search('interaction next paint input delay');
  const crlf = tempKb({ 'a.md': note.replace(/\n/g, '\r\n') }).kb.search('interaction next paint input delay');
  assert.ok(lf.length > 0);
  assert.deepEqual(crlf.map(({ file, line, score }) => [file, line, score]), lf.map(({ file, line, score }) => [file, line, score]));
});

test('the walk order is the same on every file system (sorted)', () => {
  const { kb } = tempKb({ 'b.md': '# Twin\nsame words\n', 'a.md': '# Twin\nsame words\n' });
  assert.deepEqual(kb.search('twin').map((h) => h.file), ['topics/a.md', 'topics/b.md']);
});
