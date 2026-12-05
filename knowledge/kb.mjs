#!/usr/bin/env node
// Knowledge-base search for cinematic-web-builder. No dependencies, works offline.
//
//   node knowledge/kb.mjs search "<query>" [--top 8] [--tier open|topics|library|private]
//   node knowledge/kb.mjs search "<wording 1> | <wording 2> | <wording 3>"   several wordings, fused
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
const STOP = new Set(('a an and are as at be by for from has have how i in is it its of on or that the this to was what when where which who why with you your can do does not no use using vs'
  // Italian function words: queries in Italian are matched through the Italian aliases in INDEX.md.
  + ' il lo la le gli del dello della delle dei degli che per come una uno con non nel nella nei sul sulla alla alle dal dalla sono quale quali dove cosa mio mia miei mie tuo tua suo sua troppo molto piu'
  ).split(' '));
// Original, current syntheses first; whole books (private) a little behind, because their long
// chapters match many words without being the most direct answer. Measured with tests/kb-eval.mjs --all.
const TIER_WEIGHT = { topics: 1.25, private: Number(process.env.CWB_KB_PRIVATE_WEIGHT ?? 0.8) };
// Back matter matches everything and answers nothing.
const BACK_MATTER = /^(\d+[.\s-]*)?(references|bibliography|index|contents|table of contents|acknowledg(e)?ments|about the authors?|further reading)\b/i;
const K1 = 1.2;
const B = 0.75;

const VOWEL = /[aeiouy]/;

/** Light English stemmer: plural, -ing, -ed and a final -e, so "fonts"/"font" and "loading"/"load" meet.
 *  Conservative on purpose: it never cuts a stem below 3 letters and leaves words with digits alone.
 *  The same function runs on notes and queries, so a stem only has to be consistent, not a real word. */
export function stem(word) {
  if (word.length <= 3 || /\d/.test(word)) return word;
  let w = word;
  if (w.endsWith('ies') && w.length > 4) w = `${w.slice(0, -3)}y`;
  else if (/(ss|us|is)$/.test(w)) { /* class, status, analysis: not plurals */ }
  else if (/(ches|shes|xes|zes|sses)$/.test(w)) w = w.slice(0, -2);
  else if (w.endsWith('s')) w = w.slice(0, -1);
  for (const suffix of ['ing', 'ed']) {
    const base = w.slice(0, -suffix.length);
    if (w.endsWith(suffix) && base.length >= 3 && VOWEL.test(base)) {
      w = /([^aeiouslz])\1$/.test(base) ? base.slice(0, -1) : base; // running -> run, but install -> install
      break;
    }
  }
  if (w.length > 4 && w.endsWith('e') && !w.endsWith('ee')) w = w.slice(0, -1);
  return w;
}

export function tokenize(text) {
  return (text.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9][a-z0-9-]*/g) ?? [])
    .flatMap((token) => (token.includes('-') ? [token, ...token.split('-')] : [token]))
    .filter((token) => token.length > 2 && !STOP.has(token))
    .map(stem);
}

export function loadAliases() {
  const index = path.join(here, 'INDEX.md');
  if (!fs.existsSync(index)) return {};
  const text = fs.readFileSync(index, 'utf8');
  const section = text.split(/^## Aliases\s*$/m)[1]?.split(/^## /m)[0] ?? '';
  const aliases = {};
  for (const line of section.split('\n')) {
    const m = line.match(/^[-*]\s*`?([^:`]+?)`?\s*:\s*(.+)$/);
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
  return out.filter((s) => !BACK_MATTER.test(s.heading));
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

const INDEX_VERSION = 4;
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

  /** Query terms with their weight: words as typed (1), aliases (0.5), completions of partial words (0.5).
   *  `origin` maps each term to the typed words it stands for, so a match through an alias or a
   *  completion still counts as covering that word. */
  function queryTerms(query) {
    const original = tokenize(query);
    const aliases = loadAliases();
    const weighted = new Map();
    const origin = new Map();
    const add = (term, weight, from) => {
      if (!weighted.has(term) || weighted.get(term) < weight) weighted.set(term, weight);
      if (!origin.has(term)) origin.set(term, new Set());
      origin.get(term).add(from);
    };
    for (const t of original) {
      add(t, 1, t);
      for (const alias of aliases[t] ?? []) add(alias, 0.5, t);
    }
    for (const t of original) {
      if (lookup(t) >= 0 || t.length < 3) continue;
      const completions = prefixRange(index.vocab, t)
        .map((w) => [w, index.postings[lookup(w)].length])
        .sort((a, b) => b[1] - a[1])
        .slice(0, MAX_PREFIX_EXPANSIONS);
      for (const [w] of completions) add(w, 0.5, t);
    }
    return { original: new Set(original), weighted, origin };
  }

  function search(query, { top = 8, tier = null } = {}) {
    const { docs, postings, avg } = load();
    const { original, weighted, origin } = queryTerms(query);
    // With a tier filter, document frequencies count only that tier: otherwise adding books to
    // another tier (the private library) would change the ranking of the notes.
    const inTier = (id) => !tier || docs[id][3] === tier;
    let n = docs.length;
    let avgLen = avg;
    if (tier) {
      let len = 0;
      n = 0;
      for (const d of docs) if (d[3] === tier) { n++; len += d[4]; }
      avgLen = n ? len / n : avg;
    }
    const acc = new Map();
    for (const [t, weight] of weighted) {
      const i = lookup(t);
      if (i < 0) continue;
      const list = postings[i];
      let df = 0;
      for (let k = 0; k < list.length; k += 2) if (inTier(list[k])) df++;
      if (!df) continue;
      const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
      for (let k = 0; k < list.length; k += 2) {
        const id = list[k];
        const d = docs[id];
        if (tier && d[3] !== tier) continue;
        const f = list[k + 1];
        const entry = acc.get(id) ?? { score: 0, covered: new Set() };
        entry.score += weight * idf * ((f * (K1 + 1)) / (f + K1 * (1 - B + (B * d[4]) / avgLen)));
        for (const word of origin.get(t)) entry.covered.add(word);
        acc.set(id, entry);
      }
    }
    const candidates = [];
    for (const [id, { score, covered }] of acc) {
      const matched = covered.size;
      const boosted = score * (TIER_WEIGHT[docs[id][3]] ?? 1);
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

/** Several wordings of one question, fused by reciprocal rank (k = 60): a section that ranks well for
 *  more than one wording comes first. Each wording is searched on its own, so one bad wording cannot
 *  drown the others. Scores are fused ranks, not BM25 scores. */
export function fuse(resultLists, top = 8) {
  const K = 60;
  const fused = new Map();
  for (const hits of resultLists) {
    hits.forEach((hit, rank) => {
      const key = `${hit.file}:${hit.line}`;
      const entry = fused.get(key) ?? { ...hit, score: 0 };
      entry.score += 1 / (K + rank + 1);
      fused.set(key, entry);
    });
  }
  return [...fused.values()].sort((a, b) => b.score - a.score).slice(0, top);
}

const defaultKb = createKb();
export function search(query, options) {
  return defaultKb.search(query, options);
}

/** `query` may hold several wordings separated by "|": "sito lento | page speed | core web vitals lcp". */
export function searchAny(query, { top = 8, tier = null } = {}, kb = defaultKb) {
  const wordings = query.split('|').map((q) => q.trim()).filter(Boolean);
  if (wordings.length <= 1) return kb.search(query, { top, tier });
  return fuse(wordings.map((q) => kb.search(q, { top: Math.max(top, 20), tier })), top);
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
    const hits = searchAny(args.join(' '), { top, tier });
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
    console.log('usage: node knowledge/kb.mjs search "<query>[ | <other wording>...]" [--top N] [--tier open|topics|library|private] | index | list | show <tier/path>[:line]');
  }
}
