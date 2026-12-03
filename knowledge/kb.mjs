#!/usr/bin/env node
// Knowledge-base search for cinematic-web-builder. No dependencies, works offline.
//
//   node knowledge/kb.mjs search "<query>" [--top 8] [--tier open|topics|library|private]
//   node knowledge/kb.mjs index                  rebuild the cached index now
//   node knowledge/kb.mjs list
//   node knowledge/kb.mjs show <path>[:line]     print a section (from that line to the next heading)
//
// Ranks heading-delimited sections with BM25 over an inverted index cached on disk (rebuilt only
// when a note changes; `node knowledge/kb.mjs index` forces it). Heading words count double. Query
// words are expanded with the aliases in knowledge/INDEX.md ("## Aliases" section, "term: a, b, c"),
// and partial words are completed from the sorted vocabulary by binary search.
// Tiers: topics/ (original), open/ (open-licensed imports), library/ (reading guides),
// private/ (the owner's local library in ../private/library, never committed).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lowerBound, prefixRange, readCache, topK, writeCache } from './kb-index.mjs';

export { prefixRange };

const here = path.dirname(fileURLToPath(import.meta.url));
const TIERS = {
  topics: path.join(here, 'topics'),
  open: path.join(here, 'open'),
  library: path.join(here, 'library'),
  private: path.join(here, '..', 'private', 'library'),
};
const STOP = new Set('a an and are as at be by for from has have how i in is it its of on or that the this to was what when where which who why with you your can do does not no use using vs'.split(' '));
const K1 = 1.2;
const B = 0.75;

export function tokenize(text) {
  return (text.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9][a-z0-9-]*/g) ?? [])
    .flatMap((token) => (token.includes('-') ? [token, ...token.split('-')] : [token]))
    .filter((token) => token.length > 2 && !STOP.has(token));
}

export function loadAliases() {
  const index = path.join(here, 'INDEX.md');
  if (!fs.existsSync(index)) return {};
  const text = fs.readFileSync(index, 'utf8');
  const section = text.split(/^## Aliases\s*$/m)[1]?.split(/^## /m)[0] ?? '';
  const aliases = {};
  for (const line of section.split('\n')) {
    const m = line.match(/^[-*]?\s*`?([\w -]+?)`?\s*:\s*(.+)$/);
    if (!m) continue;
    const words = tokenize(m[2]);
    for (const key of tokenize(m[1])) aliases[key] = [...(aliases[key] ?? []), ...words];
  }
  return aliases;
}

export function expandQuery(tokens, aliases) {
  const out = new Set(tokens);
  for (const token of tokens) for (const alias of aliases[token] ?? []) out.add(alias);
  return [...out];
}

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((x, y) => (x.name < y.name ? -1 : x.name > y.name ? 1 : 0)); // same order on every file system
  for (const entry of entries) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (entry.name.endsWith('.md') && entry.name !== 'LICENSE-NOTE.md') out.push(p);
  }
  return out;
}

function sections(file, tier, root = TIERS[tier]) {
  const raw = fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n'); // Windows checkouts use CRLF
  const front = raw.match(/^---\n[\s\S]*?\n---\n/);
  const aliasLine = front ? (front[0].match(/aliases:\s*\[(.*)\]/) ?? [])[1] ?? '' : '';
  const lines = (front ? '\n'.repeat(front[0].split('\n').length - 1) + raw.slice(front[0].length) : raw).split('\n');
  const rel = `${tier}/${path.relative(root, file).split(path.sep).join('/')}`;
  const out = [];
  let current = { file: rel, line: 1, heading: path.basename(file, '.md'), body: [aliasLine] };
  let inCode = false;
  lines.forEach((line, i) => {
    if (line.startsWith('```')) inCode = !inCode;
    const h = !inCode && line.match(/^#{1,3}\s+(.+)/);
    if (h) {
      if (current.body.join('').trim()) out.push(current);
      current = { file: rel, line: i + 1, heading: h[1].trim(), body: [] };
    } else {
      current.body.push(line);
    }
  });
  if (current.body.join('').trim()) out.push(current);
  return out;
}

// ---------------------------------------------------------------------------------------------
// Index
//
// Inverted index: for every term, the sections that contain it and how often (postings).
// A query only visits the postings of its own terms instead of scanning every section.
// The index is saved to disk with a signature of every note (path, size, mtime); a new process
// loads it with one JSON.parse and rebuilds it only when a note was added, changed or removed.
// The vocabulary is kept sorted, so exact lookups and prefix lookups ("accessib" -> accessibility,
// accessible) are binary searches: an implicit balanced search tree over the terms.

const INDEX_VERSION = 2;
const MAX_PREFIX_EXPANSIONS = 12;

function signatureOf(tiers) {
  const entries = [];
  for (const [tier, dir] of Object.entries(tiers)) {
    for (const file of walk(dir)) {
      const st = fs.statSync(file);
      entries.push(`${tier}|${file}|${st.size}|${Math.round(st.mtimeMs)}`);
    }
  }
  return `${INDEX_VERSION}\n${entries.sort().join('\n')}`;
}

function buildFromNotes(tiers) {
  const docs = [];
  const postings = new Map();
  for (const [tier, dir] of Object.entries(tiers)) {
    for (const file of walk(dir)) {
      for (const s of sections(file, tier, dir)) {
        const terms = [...tokenize(s.heading), ...tokenize(s.heading), ...tokenize(`${s.file} ${s.body.join('\n')}`)];
        const tf = new Map();
        for (const t of terms) tf.set(t, (tf.get(t) ?? 0) + 1);
        const id = docs.length;
        docs.push([s.file, s.line, s.heading, tier, terms.length, file]);
        for (const [t, f] of tf) {
          if (!postings.has(t)) postings.set(t, []);
          postings.get(t).push(id, f);
        }
      }
    }
  }
  const vocab = [...postings.keys()].sort();
  const avg = docs.reduce((sum, d) => sum + d[4], 0) / Math.max(1, docs.length);
  return { docs, vocab, postings: vocab.map((t) => postings.get(t)), avg };
}

export function createKb({ tiers = TIERS, cacheDir = process.env.CWB_KB_CACHE || path.join(here, '.cache') } = {}) {
  let index = null;
  let source = null;

  function load() {
    if (index) return index;
    const signature = signatureOf(tiers);
    const cached = readCache(cacheDir, signature);
    if (cached) {
      index = cached;
      source = 'cache';
    } else {
      rebuild(signature);
    }
    return index;
  }

  /** Builds the index from the notes and overwrites the saved copy (never deletes: works on read-only installs). */
  function rebuild(signature = signatureOf(tiers)) {
    index = { signature, ...buildFromNotes(tiers) };
    writeCache(cacheDir, index);
    source = 'built';
    return index;
  }

  function lookup(term) {
    const i = lowerBound(index.vocab, term);
    return index.vocab[i] === term ? i : -1;
  }

  /** Query terms with their weight: words as typed (1), aliases (0.5), completions of partial words (0.5). */
  function queryTerms(query) {
    const original = tokenize(query);
    const weighted = new Map();
    for (const t of expandQuery(original, loadAliases())) weighted.set(t, original.includes(t) ? 1 : 0.5);
    for (const t of original) {
      if (lookup(t) >= 0 || t.length < 3) continue;
      const completions = prefixRange(index.vocab, t)
        .map((w) => [w, index.postings[lookup(w)].length])
        .sort((a, b) => b[1] - a[1])
        .slice(0, MAX_PREFIX_EXPANSIONS);
      for (const [w] of completions) if (!weighted.has(w)) weighted.set(w, 0.5);
    }
    return { original: new Set(original), weighted };
  }

  function search(query, { top = 8, tier = null } = {}) {
    const { docs, postings, avg } = load();
    const { original, weighted } = queryTerms(query);
    const n = docs.length;
    const acc = new Map();
    for (const [t, weight] of weighted) {
      const i = lookup(t);
      if (i < 0) continue;
      const list = postings[i];
      const df = list.length / 2;
      const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
      for (let k = 0; k < list.length; k += 2) {
        const id = list[k];
        const d = docs[id];
        if (tier && d[3] !== tier) continue;
        const f = list[k + 1];
        const entry = acc.get(id) ?? { score: 0, matched: 0 };
        entry.score += weight * idf * ((f * (K1 + 1)) / (f + K1 * (1 - B + (B * d[4]) / avg)));
        if (original.has(t)) entry.matched++;
        acc.set(id, entry);
      }
    }
    const candidates = [];
    for (const [id, { score, matched }] of acc) {
      const boosted = docs[id][3] === 'topics' ? score * 1.25 : score; // original, current syntheses first
      if (boosted > 0) candidates.push({ id, score: boosted * (1 + matched / Math.max(1, original.size)) });
    }
    const words = original.size ? original : new Set(weighted.keys());
    return topK(candidates, top).map(({ id, score }) => {
      const [file, line, heading, docTier, , absolute] = docs[id];
      const section = sections(absolute, docTier, tiers[docTier]).find((s) => s.line === line);
      return { file, line, heading, score, snippet: snippet(section ? section.body.join('\n') : '', words) };
    });
  }

  return { search, stats: () => ({ source, sections: index?.docs.length ?? 0, terms: index?.vocab.length ?? 0 }), rebuild };
}

const defaultKb = createKb();
export function search(query, options) {
  return defaultKb.search(query, options);
}

function snippet(text, words) {
  const clean = text.replace(/```[\s\S]*?```/g, ' ').replace(/[#>*_`|]/g, ' ').replace(/\s+/g, ' ').trim();
  const lower = clean.toLowerCase();
  const at = Math.max(0, Math.min(...[...words].map((w) => { const i = lower.indexOf(w); return i < 0 ? Infinity : i; })) - 60);
  const start = Number.isFinite(at) ? at : 0;
  return (start > 0 ? '…' : '') + clean.slice(start, start + 180) + (clean.length > start + 180 ? '…' : '');
}

function list() {
  const lines = [];
  for (const [tier, dir] of Object.entries(TIERS)) {
    if (!fs.existsSync(dir)) continue;
    const files = walk(dir);
    lines.push(`${tier}/ (${files.length} files)`);
    const groups = new Map();
    for (const f of files) {
      const area = path.relative(dir, f).split(path.sep)[0].replace(/\.md$/, '');
      groups.set(area, (groups.get(area) ?? 0) + 1);
    }
    for (const [area, count] of groups) lines.push(`  ${area} (${count})`);
  }
  return lines.join('\n');
}

function show(target) {
  const [rel, lineText] = target.split(':');
  const [tier, ...rest] = rel.split('/');
  const file = path.join(TIERS[tier] ?? here, ...rest);
  if (!fs.existsSync(file)) return `not found: ${target}`;
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const start = Math.max(0, Number(lineText || 1) - 1);
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) if (/^#{1,3}\s/.test(lines[i])) { end = i; break; }
  return lines.slice(start, end).join('\n');
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const [command, ...args] = process.argv.slice(2);
  const option = (name, fallback) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args.splice(i, 2)[1] : fallback; };
  if (command === 'search') {
    const top = Number(option('top', 8));
    const tier = option('tier', null);
    const hits = search(args.join(' '), { top, tier });
    console.log(hits.length ? hits.map((h) => `${h.file}:${h.line}  ${h.heading}\n    ${h.snippet}`).join('\n') : 'no results');
  } else if (command === 'index') {
    const t = performance.now();
    const index = defaultKb.rebuild();
    console.log(`index rebuilt: ${index.docs.length} sections, ${index.vocab.length} terms, ${(performance.now() - t).toFixed(0)} ms`);
  } else if (command === 'list') {
    console.log(list());
  } else if (command === 'show' && args[0]) {
    console.log(show(args[0]));
  } else {
    console.log('usage: node knowledge/kb.mjs search "<query>" [--top N] [--tier open|topics|library|private] | index | list | show <tier/path>[:line]');
  }
}
