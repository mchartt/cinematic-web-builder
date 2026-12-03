import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitBook } from '../scripts/build-private-library.mjs';

const book = ['# My Book', 'intro words here', '## One', 'a b c', '## Two', 'd e f', '## Three', 'g h i'].join('\n');

test('splitBook makes one part per chapter when chapters are large enough', () => {
  const parts = splitBook(book, { minWords: 1, maxWords: 100 });
  assert.deepEqual(parts.map((p) => p.title), ['My Book', 'One', 'Two', 'Three']);
  assert.match(parts[1].body, /^## One\na b c/);
});

test('splitBook merges consecutive small chapters up to maxWords', () => {
  const parts = splitBook(book, { minWords: 12, maxWords: 11 });
  assert.deepEqual(parts.map((p) => p.title), ['My Book – One', 'Two – Three']);
  assert.match(parts[1].body, /## Two[\s\S]*## Three/);
});

test('splitBook keeps every word of the source', () => {
  const words = (s) => s.split(/\s+/).filter(Boolean).length;
  const parts = splitBook(book, { minWords: 3, maxWords: 6 });
  assert.equal(parts.reduce((n, p) => n + words(p.body), 0), words(book));
});
