#!/usr/bin/env node
// review-ledger.mjs: the referee of the inspector and counter-inspector agents. It keeps, per gate, a
// small state file (.cwb/review/<gate>.json) and refuses any step that would let the review loop.
//
// Termination guarantees (each one has a test in tests/review-ledger.test.mjs):
//   1. Hierarchy, not symmetry: inspector → (fix) → counter-inspector → closed. The counter-inspector
//      reviews the inspector; the inspector never reviews the counter-inspector.
//   2. Hard caps: at most MAX_INSPECTIONS inspector passes (the second only to check fixes) and
//      MAX_COUNTER_ROUNDS counter-inspector round per gate. A third attempt is refused.
//   3. Only new findings: every finding has a fingerprint; one already in the log is rejected, so the
//      same complaint cannot come back reworded with different numbers.
//   4. Deterministic tie-break: when the counter-inspector disputes a finding, the side with objective
//      evidence that was actually checked (a test, a file, axe, a command and its result) wins. If both
//      or neither have it, the finding goes to the person: no third round between agents.
//   5. Budget: when the reported tokens or minutes pass the gate's budget, the gate closes as
//      "budget" and whatever is open goes to the person.
//
// Usage (agents call it through Bash; the hook reads the files):
//   node review-ledger.mjs open    <root> <gate> [--tokens 60000] [--minutes 20]
//   node review-ledger.mjs inspect <root> <gate> <findings.json> [--tokens N] [--minutes N]
//   node review-ledger.mjs fixed   <root> <gate> <id> [<id>...]
//   node review-ledger.mjs counter <root> <gate> <verdicts.json> [--tokens N] [--minutes N]
//   node review-ledger.mjs status  <root> <gate>
// findings.json (second pass may also hold { "reopen": "F2", "evidence": {...} }): [{ "file", "rule", "message", "severity": "blocker|major|minor", "evidence": { "kind": "test|file|axe|command|screenshot", "ref", "result" } }]
// verdicts.json: { "agree": [ids], "dispute": [{ "id", "reason", "evidence": {...} }], "new": [findings] }
// Exit code 0 on success, 2 when a step is refused (the message says why and what to do instead).

import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const MAX_INSPECTIONS = 2;
export const MAX_COUNTER_ROUNDS = 1;
export const DEFAULT_BUDGET = { tokens: 60000, minutes: 20 };
const EVIDENCE_KINDS = new Set(['test', 'file', 'axe', 'command', 'screenshot']);

export class Refused extends Error {}

const file = (root, gate) => path.join(root, '.cwb', 'review', `${String(gate).replace(/[^\w.-]/g, '_')}.json`);

export function load(root, gate) {
  try { return JSON.parse(fs.readFileSync(file(root, gate), 'utf8').replace(/^﻿/, '')); } catch { return null; }
}

function save(root, gate, state) {
  fs.mkdirSync(path.dirname(file(root, gate)), { recursive: true });
  fs.writeFileSync(file(root, gate), JSON.stringify(state, null, 2) + '\n');
  return state;
}

/** Same complaint, same fingerprint: file, rule and message with numbers, quotes and case removed. */
export function fingerprint(f) {
  const norm = (s) => String(s ?? '').toLowerCase().replace(/\\/g, '/').replace(/[\d.,]+\s*/g, '#').replace(/["'`]/g, '').replace(/\s+/g, ' ').trim();
  return createHash('sha1').update(`${norm(f.file)}|${norm(f.rule)}|${norm(f.message)}`).digest('hex').slice(0, 12);
}

/** Evidence counts only when it names something checkable and says what came out of checking it. */
export function hasEvidence(e) {
  return !!(e && EVIDENCE_KINDS.has(e.kind) && String(e.ref ?? '').trim() && String(e.result ?? '').trim());
}

export function open(root, gate, { tokens = DEFAULT_BUDGET.tokens, minutes = DEFAULT_BUDGET.minutes } = {}) {
  const prev = load(root, gate);
  if (prev && prev.status !== 'closed' && prev.status !== 'budget') return prev; // idempotent while running
  return save(root, gate, { gate, status: 'inspect', inspections: 0, counterRounds: 0, budget: { tokens, minutes },
    spent: { tokens: 0, minutes: 0 }, findings: [], seen: [], toPerson: [], history: [] });
}

function spend(state, { tokens = 0, minutes = 0 } = {}) {
  state.spent.tokens += Number(tokens) || 0;
  state.spent.minutes += Number(minutes) || 0;
  if (state.spent.tokens > state.budget.tokens || state.spent.minutes > state.budget.minutes) {
    for (const f of state.findings) if (f.state === 'open' && !state.toPerson.includes(f.id)) state.toPerson.push(f.id);
    state.status = 'budget';
    state.history.push('budget exceeded: review closed, open findings go to the person');
  }
}

function accept(state, list, by) {
  const added = [];
  const rejected = [];
  for (const f of Array.isArray(list) ? list : []) {
    const fp = fingerprint(f);
    if (state.seen.includes(fp)) { rejected.push({ message: f.message, why: 'duplicate of an earlier finding' }); continue; }
    state.seen.push(fp);
    const id = `F${state.findings.length + 1}`;
    state.findings.push({ id, by, fp, file: f.file ?? null, rule: f.rule ?? null, message: String(f.message ?? ''),
      severity: ['blocker', 'major', 'minor'].includes(f.severity) ? f.severity : 'major',
      evidence: f.evidence ?? null, proven: hasEvidence(f.evidence), state: 'open' });
    added.push(id);
  }
  return { added, rejected };
}

function guard(state, gate) {
  if (!state) throw new Refused(`No review open for gate ${gate}: run "open" first.`);
  if (state.status === 'closed' || state.status === 'budget' || state.status === 'person')
    throw new Refused(`Gate ${gate} review is ${state.status}: no more agent rounds. ${state.toPerson.length ? `Ask the person about ${state.toPerson.join(', ')}.` : ''}`.trim());
}

/** Inspector pass: first one finds, second one (after fixes) only re-checks. Never after the counter-inspector. */
export function inspect(root, gate, findings, cost = {}) {
  const state = load(root, gate);
  guard(state, gate);
  if (state.counterRounds > 0) throw new Refused('The counter-inspector has already reviewed this gate: the inspector does not review it back (hierarchy).');
  if (state.inspections >= MAX_INSPECTIONS) throw new Refused(`Inspector cap reached (${MAX_INSPECTIONS} passes): hand over to the counter-inspector.`);
  state.inspections += 1;
  // A fix that did not hold is reopened by id, with evidence; reworded copies would be rejected as duplicates.
  const list = Array.isArray(findings) ? findings : [];
  const reopened = [];
  for (const r of list.filter((f) => f && f.reopen)) {
    const f = state.findings.find((x) => x.id === r.reopen);
    if (f && f.state === 'fixed' && hasEvidence(r.evidence)) { f.state = 'open'; f.evidence = r.evidence; f.proven = true; reopened.push(f.id); }
  }
  const result = { ...accept(state, list.filter((f) => f && !f.reopen), 'inspector'), reopened };
  state.history.push(`inspection ${state.inspections}: ${result.added.length} new, ${result.rejected.length} duplicate`);
  state.status = state.findings.some((f) => f.state === 'open') ? 'fix' : 'counter';
  spend(state, cost);
  save(root, gate, state);
  return { ...result, status: state.status };
}

export function fixed(root, gate, ids) {
  const state = load(root, gate);
  guard(state, gate);
  for (const id of ids) { const f = state.findings.find((x) => x.id === id); if (f && f.state === 'open') f.state = 'fixed'; }
  if (!state.findings.some((f) => f.state === 'open')) state.status = state.inspections < MAX_INSPECTIONS ? 'inspect' : 'counter';
  return save(root, gate, state);
}

/** The single counter-inspector round: agree, dispute with evidence, or add findings the inspector missed.
 *  Disputes are settled here, by evidence, and the gate closes; nothing goes back to the inspector. */
export function counter(root, gate, verdicts = {}, cost = {}) {
  const state = load(root, gate);
  guard(state, gate);
  if (state.inspections === 0) throw new Refused('The inspector has not reviewed this gate yet: the counter-inspector reviews the inspector, not the work alone.');
  if (state.counterRounds >= MAX_COUNTER_ROUNDS) throw new Refused(`Counter-inspector cap reached (${MAX_COUNTER_ROUNDS} round).`);
  state.counterRounds += 1;
  const outcome = { upheld: [], dropped: [], toPerson: [] };
  for (const d of verdicts.dispute ?? []) {
    const f = state.findings.find((x) => x.id === d.id);
    if (!f) continue;
    const counterProof = hasEvidence(d.evidence);
    if (f.proven && !counterProof) { outcome.upheld.push(f.id); continue; }
    if (counterProof && !f.proven) { f.state = 'dropped'; f.dropReason = d.reason ?? ''; outcome.dropped.push(f.id); continue; }
    f.state = 'person'; outcome.toPerson.push(f.id);  // both or neither proven: the person decides
  }
  const added = accept(state, verdicts.new ?? [], 'counter-inspector');
  for (const id of added.added) { const f = state.findings.find((x) => x.id === id); if (!f.proven) { f.state = 'person'; outcome.toPerson.push(id); } }
  state.toPerson = [...new Set([...state.toPerson, ...outcome.toPerson])];
  state.status = state.toPerson.length ? 'person' : 'closed';
  state.history.push(`counter round: ${outcome.upheld.length} upheld, ${outcome.dropped.length} dropped, ${outcome.toPerson.length} to the person, ${added.added.length} new`);
  spend(state, cost);
  save(root, gate, state);
  return { ...outcome, added: added.added, rejected: added.rejected, status: state.status };
}

/** What may happen next. Every path ends in closed, person or budget in at most 4 steps. */
export function nextAction(state) {
  if (!state) return 'open';
  return { inspect: 'inspector', fix: 'fix the open findings, then mark them fixed', counter: 'counter-inspector',
    closed: 'done', person: 'ask the person', budget: 'ask the person' }[state.status] ?? 'ask the person';
}

/** Gates waiting for the person, for the end-of-turn hook. */
export function pendingForPerson(root) {
  const dir = path.join(root, '.cwb', 'review');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => {
    try { return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch { return null; }
  }).filter((s) => s && (s.status === 'person' || s.status === 'budget') && s.toPerson.length && !s.acknowledged)
    .map((s) => ({ gate: s.gate, ids: s.toPerson, findings: s.findings.filter((f) => s.toPerson.includes(f.id)).map((f) => f.message) }));
}

// ---------------------------------------------------------------------------------------------- CLI
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const [cmd, root, gate, ...rest] = process.argv.slice(2);
  const flag = (name) => { const i = rest.indexOf(name); return i >= 0 ? Number(rest[i + 1]) : undefined; };
  const cost = { tokens: flag('--tokens'), minutes: flag('--minutes') };
  const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^﻿/, ''));
  try {
    if (!cmd || !root || !gate) throw new Refused('usage: review-ledger.mjs open|inspect|fixed|counter|status <root> <gate> [...]');
    let out;
    if (cmd === 'open') out = open(root, gate, { tokens: cost.tokens ?? DEFAULT_BUDGET.tokens, minutes: cost.minutes ?? DEFAULT_BUDGET.minutes });
    else if (cmd === 'inspect') out = inspect(root, gate, readJson(rest[0]), cost);
    else if (cmd === 'fixed') out = fixed(root, gate, rest.filter((x) => /^F\d+$/.test(x)));
    else if (cmd === 'counter') out = counter(root, gate, readJson(rest[0]), cost);
    else if (cmd === 'status') { const s = load(root, gate); out = { status: s?.status ?? 'none', next: nextAction(s), toPerson: s?.toPerson ?? [] }; }
    else throw new Refused(`unknown command ${cmd}`);
    process.stdout.write(JSON.stringify(out, null, 2) + '\n');
  } catch (error) {
    process.stderr.write(`review-ledger: ${error.message}\n`);
    process.exit(error instanceof Refused ? 2 : 1);
  }
}
