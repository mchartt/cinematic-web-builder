import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buildContext, isTrivial, suggestSkill, MAX_CHARS, MAX_NOTES } from '../hooks/scripts/prompt-boost.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const cases = JSON.parse(fs.readFileSync(path.join(here, 'fixtures', 'boost-cases.json'), 'utf8'));
const hook = path.join(here, '..', 'hooks', 'scripts', 'prompt-boost.mjs');
const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'cwb-boost-'));

for (const c of cases.inject) {
  test(`injects the right note for: ${c.prompt}`, () => {
    const r = buildContext(c.prompt, { cwd: outside });
    assert.ok(r, 'expected a brief');
    for (const n of c.notes) assert.ok(r.notes.includes(n), `${n} not in ${r.notes.join(', ')}`);
    assert.ok(r.notes.length <= MAX_NOTES);
    assert.ok(r.text.length <= MAX_CHARS, `brief is ${r.text.length} chars`);
    for (const n of c.absent ?? []) assert.ok(!r.notes.includes(n), `${n} should not be injected (delivery words, not topic)`);
    if (c.skill) assert.equal(r.skill, c.skill);
  });
}

for (const prompt of cases.silent) {
  test(`stays silent for: ${prompt}`, () => assert.equal(buildContext(prompt, { cwd: outside }), null));
}

test('short replies are trivial', () => {
  assert.ok(isTrivial('ok'));
  assert.ok(isTrivial('prova'));
  assert.ok(!isTrivial('aggiungi una sezione prezzi alla home'));
});

test('skill suggestion covers 3D and scroll film', () => {
  assert.equal(suggestSkill('integra il modello glb nella pagina'), 'model-3d');
  assert.equal(suggestSkill('fammi un sito film con scrollytelling'), 'scroll-film');
  assert.equal(suggestSkill('che tempo fa domani'), null);
});

test('inside a project it adds the state and respects promptBoost:false', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cwb-boost-proj-'));
  fs.mkdirSync(path.join(root, 'docs'));
  fs.writeFileSync(path.join(root, 'docs', 'state.md'), '# State\nPhase: build\nDecision: Astro, no framework JS');
  const r = buildContext('aggiungi una sezione prezzi alla home', { cwd: root });
  assert.ok(r && r.text.includes('Phase: build'));
  fs.mkdirSync(path.join(root, '.cwb'));
  fs.writeFileSync(path.join(root, '.cwb', 'hook.json'), '{"promptBoost": false}');
  assert.equal(buildContext('aggiungi una sezione prezzi alla home', { cwd: root }), null);
});

test('CLI prints hook JSON, logs, and is silent with CWB_HOOK=off', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cwb-boost-cli-'));
  fs.mkdirSync(path.join(root, 'docs'));
  fs.writeFileSync(path.join(root, 'docs', 'state.md'), '# State');
  const input = JSON.stringify({ prompt: 'il sito è lento su telefono, sistemalo', cwd: root });
  const run = (env) => spawnSync(process.execPath, [hook], { input, encoding: 'utf8', env: { ...process.env, ...env } });
  const on = run({});
  assert.equal(on.status, 0);
  const out = JSON.parse(on.stdout);
  assert.equal(out.hookSpecificOutput.hookEventName, 'UserPromptSubmit');
  assert.match(out.hookSpecificOutput.additionalContext, /core-web-vitals/);
  assert.ok(fs.existsSync(path.join(root, '.cwb', 'boost-log.jsonl')));
  const off = run({ CWB_HOOK: 'off' });
  assert.equal(off.status, 0);
  assert.equal(off.stdout, '');
});

test('a broken input never fails the hook', () => {
  const r = spawnSync(process.execPath, [hook], { input: '{not json', encoding: 'utf8' });
  assert.equal(r.status, 0);
});

test('delivery words are not the topic', async () => {
  const { topicOf } = await import('../hooks/scripts/prompt-boost.mjs');
  const t = topicOf('Crea in questa cartella una landing (index.html, CSS e JS senza framework) per un bar. Testi in italiano, pronta da pubblicare.');
  assert.doesNotMatch(t, /cartella|framework|pubblicare|index\.html|italiano/i);
  assert.match(t, /landing/);
});

test('every brief carries one senior-judgment note', () => {
  for (const c of cases.inject) {
    const r = buildContext(c.prompt, { cwd: outside });
    assert.equal(r.notes.filter((n) => n.includes('/expert/')).length, 1, c.prompt);
  }
});

test('expert note follows the kind of request', async () => {
  const { expertNote } = await import('../hooks/scripts/prompt-boost.mjs');
  assert.match(expertNote('scegli lo stack e il framework'), /engineering/);
  assert.match(expertNote('migliora il checkout e il carrello'), /ux/);
  assert.match(expertNote('rendi la hero più elegante'), /design/);
});

test('a bullet that wraps onto indented lines is quoted whole', async () => {
  const { noteSections } = await import('../hooks/scripts/prompt-boost.mjs');
  const s = noteSections('# T\n## Do\n- first part of a rule that\n  continues here.\n- second\n');
  assert.deepEqual(s.get('Do'), ['- first part of a rule that continues here.', '- second']);
});
