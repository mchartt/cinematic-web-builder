// Termination guarantees of the inspector / counter-inspector review (hooks/scripts/review-ledger.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { open, inspect, fixed, counter, load, fingerprint, hasEvidence, nextAction, pendingForPerson, Refused, MAX_INSPECTIONS } from '../hooks/scripts/review-ledger.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const cli = path.join(here, '..', 'hooks', 'scripts', 'review-ledger.mjs');
const root = () => fs.mkdtempSync(path.join(os.tmpdir(), 'cwb-review-'));
const proof = (ref = 'tests/e2e/checkout.spec.ts') => ({ kind: 'test', ref, result: 'failed: 1 of 12' });
const finding = (message, evidence) => ({ file: 'src/pages/index.astro', rule: 'placeholder', message, severity: 'major', evidence });

test('happy path ends closed in four steps: inspect, fix, re-inspect, counter', () => {
  const r = root();
  open(r, 'g8');
  assert.equal(inspect(r, 'g8', [finding('Lorem ipsum in hero', proof())]).status, 'fix');
  fixed(r, 'g8', ['F1']);
  assert.equal(load(r, 'g8').status, 'inspect');
  assert.equal(inspect(r, 'g8', []).status, 'counter');
  assert.equal(counter(r, 'g8', { agree: ['F1'] }).status, 'closed');
  assert.equal(nextAction(load(r, 'g8')), 'done');
});

test('hierarchy: the inspector can never review after the counter-inspector', () => {
  const r = root();
  open(r, 'g5'); inspect(r, 'g5', []); counter(r, 'g5', {});
  assert.throws(() => inspect(r, 'g5', []), Refused);
});

test('cap: a third inspector pass is refused', () => {
  const r = root();
  open(r, 'g7');
  for (let i = 0; i < MAX_INSPECTIONS; i++) inspect(r, 'g7', [finding(`issue ${String.fromCharCode(97 + i)} here`, proof())]);
  assert.throws(() => inspect(r, 'g7', []), /cap reached/);
});

test('cap: a second counter-inspector round is refused, even when it disagrees', () => {
  const r = root();
  open(r, 'g4'); inspect(r, 'g4', [finding('Missing ADR', null)]);
  counter(r, 'g4', { dispute: [{ id: 'F1', reason: 'ADR exists', evidence: { kind: 'file', ref: 'docs/adr/001.md', result: 'present' } }] });
  assert.throws(() => counter(r, 'g4', { dispute: [] }), Refused);
});

test('the counter-inspector cannot start before the inspector', () => {
  const r = root();
  open(r, 'g2');
  assert.throws(() => counter(r, 'g2', {}), /has not reviewed/);
});

test('dedup: a reworded copy with different numbers is rejected', () => {
  const r = root();
  open(r, 'g9');
  inspect(r, 'g9', [finding('Contrast 3.1:1 on "body text"', proof())]);
  const again = inspect(r, 'g9', [finding('contrast 2.9:1 on body text', proof())]);
  assert.equal(again.added.length, 0);
  assert.equal(again.rejected.length, 1);
  assert.equal(fingerprint({ file: 'A\\b.css', rule: 'x', message: 'Size 12px' }), fingerprint({ file: 'a/b.css', rule: 'X', message: 'size 14 px' }));
});

test('dedup also blocks the counter-inspector from re-adding an inspector finding', () => {
  const r = root();
  open(r, 'g3'); inspect(r, 'g3', [finding('No alt text on hero image', proof())]);
  const out = counter(r, 'g3', { new: [finding('no alt text on hero image', proof())] });
  assert.equal(out.added.length, 0);
});

test('tie-break by evidence: proven inspector finding beats an unproven dispute', () => {
  const r = root();
  open(r, 'g6'); inspect(r, 'g6', [finding('Checkout fails on phone', proof())]);
  const out = counter(r, 'g6', { dispute: [{ id: 'F1', reason: 'works for me' }] });
  assert.deepEqual(out.upheld, ['F1']);
});

test('tie-break by evidence: proven dispute drops an unproven finding', () => {
  const r = root();
  open(r, 'g6b'); inspect(r, 'g6b', [finding('Probably slow', null)]);
  const out = counter(r, 'g6b', { dispute: [{ id: 'F1', reason: 'LCP is 1.4 s', evidence: { kind: 'command', ref: 'node measure.mjs', result: 'LCP 1400 ms' } }] });
  assert.deepEqual(out.dropped, ['F1']);
  assert.equal(out.status, 'closed');
});

test('tie: both or neither proven goes to the person, not to another round', () => {
  const r = root();
  open(r, 'g1'); inspect(r, 'g1', [finding('Hero copy is generic', null), finding('Form has no error state', proof())]);
  const out = counter(r, 'g1', { dispute: [{ id: 'F1', reason: 'it is specific' }, { id: 'F2', reason: 'state exists', evidence: { kind: 'screenshot', ref: 'docs/foto/form-error.png', result: 'error message visible' } }] });
  assert.deepEqual(out.toPerson.sort(), ['F1', 'F2']);
  assert.equal(out.status, 'person');
  assert.throws(() => inspect(r, 'g1', []), Refused);
  assert.equal(pendingForPerson(r)[0].gate, 'g1');
});

test('new unproven findings from the counter-inspector go to the person', () => {
  const r = root();
  open(r, 'g10'); inspect(r, 'g10', []);
  const out = counter(r, 'g10', { new: [finding('Tone feels off', null)] });
  assert.equal(out.status, 'person');
});

test('budget: passing the token budget closes the gate and hands open findings to the person', () => {
  const r = root();
  open(r, 'g11', { tokens: 1000, minutes: 60 });
  const out = inspect(r, 'g11', [finding('Broken link to /contatti', proof())], { tokens: 1500 });
  assert.equal(out.status, 'budget');
  const s = load(r, 'g11');
  assert.equal(s.status, 'budget');
  assert.deepEqual(s.toPerson, ['F1']);
  assert.throws(() => counter(r, 'g11', {}), /budget/);
});

test('evidence must name something checked and its result', () => {
  assert.ok(hasEvidence(proof()));
  assert.ok(!hasEvidence({ kind: 'test', ref: 'x' }));
  assert.ok(!hasEvidence({ kind: 'feeling', ref: 'x', result: 'bad' }));
  assert.ok(!hasEvidence(null));
});

test('a failed fix is reopened by id with evidence, never re-added as new', () => {
  const r = root();
  open(r, 'g12'); inspect(r, 'g12', [finding('Missing cookie banner', proof())]); fixed(r, 'g12', ['F1']);
  const out = inspect(r, 'g12', [{ reopen: 'F1', evidence: { kind: 'axe', ref: 'axe index.html', result: 'banner absent' } }]);
  assert.deepEqual(out.reopened, ['F1']);
  assert.equal(out.status, 'fix');
});

test('every path terminates: random sequences never exceed 1 counter round or 2 inspections', () => {
  const steps = ['inspect', 'fixed', 'counter'];
  for (let seed = 1; seed <= 200; seed++) {
    const r = root();
    open(r, 'rand');
    let x = seed;
    for (let i = 0; i < 12; i++) {
      x = (x * 1103515245 + 12345) % 2147483648;
      const step = steps[x % 3];
      try {
        if (step === 'inspect') inspect(r, 'rand', [finding(`issue ${x % 5}`, x % 2 ? proof() : null)], { tokens: 3000 });
        else if (step === 'fixed') fixed(r, 'rand', ['F1', 'F2', 'F3']);
        else counter(r, 'rand', { dispute: [{ id: 'F1', reason: 'no' }] }, { tokens: 3000 });
      } catch (e) { if (!(e instanceof Refused)) throw e; }
    }
    const s = load(r, 'rand');
    assert.ok(s.inspections <= 2 && s.counterRounds <= 1, JSON.stringify(s));
    fs.rmSync(r, { recursive: true, force: true });
  }
});

test('CLI refuses with exit 2 and a reason, and reads BOM files', () => {
  const r = root();
  const f = path.join(r, 'f.json');
  fs.writeFileSync(f, '﻿[]');
  const run = (...a) => spawnSync(process.execPath, [cli, ...a], { encoding: 'utf8' });
  assert.equal(run('open', r, 'g8').status, 0);
  assert.equal(run('counter', r, 'g8', f).status, 2);
  assert.equal(run('inspect', r, 'g8', f).status, 0);
  const status = JSON.parse(run('status', r, 'g8').stdout);
  assert.equal(status.next, 'counter-inspector');
});
