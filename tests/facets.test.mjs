// Query decomposition: facets.mjs on its own, then the hook with facets, including the edge cases
// (pasted code, negation, contradictions, too many facets, follow-ups, non-site talk, encodings, failures).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { cleanPrompt, detectFacets, noteForFacet, sliceBudget, MAX_FACETS, FACETS } from '../hooks/scripts/facets.mjs';
import { buildContext, MAX_CHARS } from '../hooks/scripts/prompt-boost.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const hook = path.join(here, '..', 'hooks', 'scripts', 'prompt-boost.mjs');
const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'cwb-facets-'));
const ids = (p) => detectFacets(p).facets.map((f) => f.id);

test('finds each facet of a multi-part brief, first mentioned first', () => {
  assert.deepEqual(ids('negozio online di ceramiche con un vaso 3D, animazioni allo scroll e pagine veloci'),
    ['ecommerce', '3d', 'motion', 'performance']);
});

test('mixed Italian and English in one request', () => {
  assert.deepEqual(ids('una landing con hero 3D, palette calda e la privacy policy in English'), ['3d', 'visual', 'legal']);
});

test('zero facets: plain request, nothing detected', () => {
  assert.deepEqual(ids('scrivi la pagina chi siamo per una cooperativa agricola'), []);
});

test('negation excludes a facet ("senza 3D", "no animations")', () => {
  const d = detectFacets('voglio una landing senza 3D e no animations, solo tipografia forte');
  assert.ok(!d.facets.some((f) => ['3d', 'motion'].includes(f.id)));
  assert.deepEqual(d.excluded.sort(), ['3d', 'motion']);
});

test('contradiction: the same facet asked for and refused is reported, not guessed', () => {
  const d = detectFacets('fai la hero senza 3D, però con una scena three.js del prodotto');
  assert.ok(d.conflicts.includes('3d'));
  assert.ok(d.facets.some((f) => f.id === '3d'));
});

test('too many facets: keeps the first MAX_FACETS and lists the rest as dropped', () => {
  const d = detectFacets('shop faster, checkout form, SEO, privacy policy, deploy on Vercel, 3D and parallax');
  assert.equal(d.facets.length, MAX_FACETS);
  assert.ok(d.dropped.length >= 2, d.dropped.join(','));
});

test('pasted code, data URIs and long tokens do not create facets', () => {
  const p = 'sistema il colore del bottone\n```tsx\nimport { motion, useScroll } from "motion/react"\nconst three = new WebGLRenderer()\n```\n' +
    'const anim = gsap.to(".x", { scroll: true })\n' + 'data:image/webp;base64,' + 'A'.repeat(5000);
  const clean = cleanPrompt(p);
  assert.ok(!/motion|gsap|WebGL|AAAA/.test(clean), clean);
  assert.deepEqual(ids(p), ['visual']);
});

test('very long prompts are cut to the first 2000 characters of prose', () => {
  const long = 'parla della palette. ' + 'testo di riempimento senza parole chiave. '.repeat(400) + ' e aggiungi il 3D';
  assert.ok(cleanPrompt(long).length <= 2000);
  assert.deepEqual(ids(long), ['visual']);
});

test('BOM and Windows line endings are normalised', () => {
  assert.equal(cleanPrompt('﻿palette calda\r\ne font serif'), 'palette calda\ne font serif');
});

test('each facet note comes from its own area and two facets never share a note', () => {
  const fake = () => [{ file: 'topics/3d/when-to-use-3d.md', score: 30, line: 1, heading: '' }, { file: 'topics/3d/threejs-integration.md', score: 20, line: 5, heading: 'Setup' }];
  const facet = { ...FACETS.find((f) => f.id === '3d'), clause: 'hero 3D' };
  assert.equal(noteForFacet(facet, fake, new Set()).file, 'topics/3d/when-to-use-3d.md');
  assert.equal(noteForFacet(facet, fake, new Set(['topics/3d/when-to-use-3d.md'])).file, 'topics/3d/threejs-integration.md');
  const motion = { ...FACETS.find((f) => f.id === 'motion'), clause: 'scroll' };
  assert.equal(noteForFacet(motion, fake, new Set()).file, motion.note, 'falls back to the facet default, not a 3D note');
  assert.equal(noteForFacet(motion, fake, new Set([motion.note])), null);
});

test('budget slices: even split, floor and ceiling, drops from the end', () => {
  assert.deepEqual(sliceBudget(4, 4000), { per: 950, keep: 4 });
  assert.deepEqual(sliceBudget(7, 4200), { per: 600, keep: 7 });
  assert.deepEqual(sliceBudget(7, 1000), { per: 333, keep: 3 });
  assert.deepEqual(sliceBudget(0, 1000), { per: 0, keep: 0 });
  assert.deepEqual(sliceBudget(3, -5), { per: 0, keep: 0 });
});

test('hook: a four-facet brief gets one note per facet, unique, within the budget', () => {
  const r = buildContext('crea un negozio online di ceramiche con un vaso 3D che ruota allo scroll, pagine veloci e cookie banner conforme GDPR', { cwd: outside });
  assert.ok(r);
  assert.equal(new Set(r.notes).size, r.notes.length, 'duplicate note');
  for (const area of ['topics/3d/', 'topics/motion/', 'topics/performance/']) assert.ok(r.notes.some((n) => n.includes(area)), `${area} missing: ${r.notes}`);
  assert.ok(r.text.length <= MAX_CHARS);
  assert.match(r.text, /Facets of this request: /);
});

test('hook: refused facets are named and their notes and skill stay out', () => {
  const r = buildContext('voglio una landing senza animazioni e senza 3D, solo tipografia forte', { cwd: outside });
  assert.ok(r);
  assert.ok(!r.notes.some((n) => n.includes('/3d/') || n.includes('/motion/')), r.notes.join(', '));
  assert.notEqual(r.skill, 'model-3d');
  assert.match(r.text, /rules out: .*3d/);
});

test('hook: contradiction tells Claude to ask', () => {
  const r = buildContext('fai la hero senza 3D, però con una scena three.js del prodotto', { cwd: outside });
  assert.match(r.text, /both asks for and refuses: 3d/);
});

test('hook: dropped facets are listed so nothing silently disappears', () => {
  const r = buildContext('make the shop page faster, fix the checkout form, improve SEO, add a privacy policy, deploy on Vercel and add 3D and parallax', { cwd: outside });
  assert.match(r.text, /no note attached for lack of space: /);
});

test('hook: site words in non-site talk stay silent outside a project', () => {
  assert.equal(buildContext('sul sito di Repubblica dicono che il design italiano è in crisi, che ne pensi?', { cwd: outside }), null);
  assert.equal(buildContext('according to the official website of the museum the hours changed today', { cwd: outside }), null);
});

test('hook: short follow-ups ("rendilo più scuro") stay silent', () => {
  assert.equal(buildContext('rendilo più scuro', { cwd: outside }), null);
  assert.equal(buildContext('make it darker', { cwd: outside }), null);
});

test('hook: a pasted blob with a one-line ask stays silent', () => {
  assert.equal(buildContext('fix this\n```js\nconst a = 1; animate(scroll, three)\n```', { cwd: outside }), null);
});

test('hook: project without state.md, empty state.md, and state.md with BOM and CRLF', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cwb-facets-proj-'));
  fs.mkdirSync(path.join(root, 'docs'));
  fs.writeFileSync(path.join(root, 'docs', 'state.md'), '');
  const empty = buildContext('aggiungi una galleria 3D alla home', { cwd: root });
  assert.ok(!empty || !empty.text.includes('Project state'));
  fs.writeFileSync(path.join(root, 'docs', 'state.md'), '﻿# State\r\nPhase: build\r\n');
  const r = buildContext('aggiungi una galleria 3D alla home', { cwd: root });
  assert.ok(r.text.includes('Phase: build') && !r.text.includes('\r') && !r.text.includes('﻿'));
});

test('CLI fails open: broken JSON, BOM input, empty input, non-string prompt', () => {
  const run = (input) => spawnSync(process.execPath, [hook], { input, encoding: 'utf8', timeout: 6000 });
  for (const input of ['{not json', '', JSON.stringify({ prompt: 42 }), JSON.stringify({ prompt: null })]) {
    const r = run(input);
    assert.equal(r.status, 0, `exit ${r.status} for ${input}`);
    assert.equal(r.stdout, '');
  }
  const bom = run('﻿' + JSON.stringify({ prompt: 'voglio una hero 3D con palette calda per il mio portfolio', cwd: outside }));
  assert.equal(bom.status, 0);
  assert.ok(JSON.parse(bom.stdout).hookSpecificOutput.additionalContext.includes('<cwb-brief'));
});

test('stays fast: the hook builds a four-facet brief in well under a second', () => {
  const t = performance.now();
  for (let i = 0; i < 5; i++) buildContext('negozio online 3D con animazioni, pagine veloci e cookie GDPR', { cwd: outside });
  assert.ok((performance.now() - t) / 5 < 500, 'slower than 500 ms per prompt');
});

test('legal and accessibility are never cut by the facet cap', () => {
  const d = detectFacets('shop with 3D, parallax, fast pages, SEO, deploy on Vercel, a contact form and a GDPR cookie banner, accessible with keyboard');
  const kept = d.facets.map((f) => f.id);
  assert.ok(kept.includes('legal') && kept.includes('accessibility'), kept.join(','));
  assert.equal(kept.length, MAX_FACETS);
});

test('the brief tells Claude to search the web for facts that change', () => {
  const r = buildContext('crea un negozio online di ceramiche con cookie banner conforme GDPR', { cwd: outside });
  assert.match(r.text, /search the web/);
});
