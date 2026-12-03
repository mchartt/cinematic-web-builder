#!/usr/bin/env node
// Knowledge-base search for cinematic-web-builder. No dependencies, works offline.
//
//   node knowledge/kb.mjs search "<query>" [--top 8] [--tier open|topics|library|private]
//   node knowledge/kb.mjs list
//   node knowledge/kb.mjs show <path>[:line]     print a section (from that line to the next heading)
//
// Ranks heading-delimited sections with BM25. Heading words count double. Query words are
// expanded with the aliases in knowledge/INDEX.md ("## Aliases" section, "term: a, b, c").
// Tiers: topics/ (original), open/ (open-licensed imports), library/ (reading guides),
// private/ (the owner's local library in ../private/library, never committed).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (entry.name.endsWith('.md') && entry.name !== 'LICENSE-NOTE.md') out.push(p);
  }
  return out;
}

function sections(file, tier) {
  const raw = fs.readFileSync(file, 'utf8');
  const front = raw.match(/^---\n[\s\S]*?\n---\n/);
  const aliasLine = front ? (front[0].match(/aliases:\s*\[(.*)\]/) ?? [])[1] ?? '' : '';
  const lines = (front ? '\n'.repeat(front[0].split('\n').length - 1) + raw.slice(front[0].length) : raw).split('\n');
  const rel = `${tier}/${path.relative(TIERS[tier], file).split(path.sep).join('/')}`;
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

let cache = null;
function buildIndex() {
  if (cache) return cache;
  const docs = [];
  for (const [tier, dir] of Object.entries(TIERS)) {
    for (const file of walk(dir)) {
      for (const s of sections(file, tier)) {
        const text = s.body.join('\n');
        const terms = [...tokenize(s.heading), ...tokenize(s.heading), ...tokenize(`${s.file} ${text}`)];
        const tf = new Map();
        for (const t of terms) tf.set(t, (tf.get(t) ?? 0) + 1);
        docs.push({ ...s, tier, text, tf, len: terms.length });
      }
    }
  }
  const df = new Map();
  for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);
  const avg = docs.reduce((sum, d) => sum + d.len, 0) / Math.max(1, docs.length);
  cache = { docs, df, avg };
  return cache;
}

export function search(query, { top = 8, tier = null } = {}) {
  const { docs, df, avg } = buildIndex();
  const terms = expandQuery(tokenize(query), loadAliases());
  const original = new Set(tokenize(query));
  const n = docs.length;
  const scored = [];
  for (const d of docs) {
    if (tier && d.tier !== tier) continue;
    let score = 0;
    let matched = 0;
    for (const t of terms) {
      const f = d.tf.get(t);
      if (!f) continue;
      if (original.has(t)) matched++;
      const idf = Math.log(1 + (n - df.get(t) + 0.5) / (df.get(t) + 0.5));
      const weight = original.has(t) ? 1 : 0.5;
      score += weight * idf * ((f * (K1 + 1)) / (f + K1 * (1 - B + (B * d.len) / avg)));
    }
    if (d.tier === 'topics') score *= 1.25; // original, current syntheses first
    if (score > 0) scored.push({ file: d.file, line: d.line, heading: d.heading, score: score * (1 + matched / Math.max(1, original.size)), text: d.text });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, top).map(({ text, ...hit }) => ({ ...hit, snippet: snippet(text, original) }));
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
  } else if (command === 'list') {
    console.log(list());
  } else if (command === 'show' && args[0]) {
    console.log(show(args[0]));
  } else {
    console.log('usage: node knowledge/kb.mjs search "<query>" [--top N] [--tier open|topics|library|private] | list | show <tier/path>[:line]');
  }
}
