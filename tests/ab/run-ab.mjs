#!/usr/bin/env node
// A/B test of the prompt-boost hook: does the brief injected before each request make better sites?
//
//   node tests/ab/run-ab.mjs build  [--out ab-out] [--only id]   each brief built twice, boost on / off
//   node tests/ab/run-ab.mjs blind  [--out ab-out]                copies to blind/<id>/X|Y, key in key.json
//   node tests/ab/run-ab.mjs judge  [--out ab-out]                design-critic scores X and Y without the key
//   node tests/ab/run-ab.mjs report [--out ab-out]                unblinds and summarises
//
// The only difference between the arms is CWB_BOOST (the hook reads it); same plugin, model, brief
// and permissions. Runs the `claude` CLI headless, so it spends real usage: 3 briefs × 2 arms + 3 judgements.
// Objective checks (Lighthouse, axe) are run separately on the blind folders; see README.md.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const step = args[0];
const opt = (name, fallback) => { const i = args.indexOf(name); return i > 0 ? args[i + 1] : fallback; };
const out = path.resolve(opt('--out', 'ab-out'));
const only = opt('--only', null);
const briefs = JSON.parse(fs.readFileSync(path.join(here, 'briefs.json'), 'utf8')).filter((b) => !only || b.id === only);

function claude(prompt, cwd, env = {}) {
  // --allowedTools: some user hooks deny writes in headless mode even with acceptEdits.
  // The prompt goes through stdin: on Windows (shell: true) an argument with spaces would be split.
  const r = spawnSync('claude', ['-p', '--permission-mode', 'acceptEdits', '--allowedTools', 'Write Edit MultiEdit', '--output-format', 'json'],
    { input: prompt, cwd, env: { ...process.env, ...env }, encoding: 'utf8', shell: process.platform === 'win32', maxBuffer: 64 * 1024 * 1024, timeout: 30 * 60 * 1000 });
  if (r.status !== 0) throw new Error(`claude failed in ${cwd}: ${r.stderr?.slice(0, 500)}`);
  try { return JSON.parse(r.stdout); } catch { return { result: r.stdout }; }
}

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (e.name === '.cwb' || e.name === 'run.json') continue; // the boost log would unblind the judge
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    e.isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
  }
}

if (step === 'build') {
  for (const b of briefs) for (const arm of ['on', 'off']) {
    const dir = path.join(out, 'runs', b.id, arm);
    if (fs.existsSync(path.join(dir, 'run.json'))) { console.log(`skip ${b.id}/${arm} (done)`); continue; }
    fs.mkdirSync(dir, { recursive: true });
    const t0 = Date.now();
    const res = claude(b.brief, dir, { CWB_BOOST: arm });
    fs.writeFileSync(path.join(dir, 'run.json'), JSON.stringify({ arm, seconds: (Date.now() - t0) / 1000, cost: res.total_cost_usd, turns: res.num_turns }, null, 2));
    console.log(`${b.id}/${arm} done in ${Math.round((Date.now() - t0) / 1000)} s`);
  }
} else if (step === 'blind') {
  const key = {};
  for (const b of briefs) {
    const flip = Math.random() < 0.5;
    key[b.id] = { X: flip ? 'on' : 'off', Y: flip ? 'off' : 'on' };
    for (const label of ['X', 'Y']) copyDir(path.join(out, 'runs', b.id, key[b.id][label]), path.join(out, 'blind', b.id, label));
  }
  fs.writeFileSync(path.join(out, 'key.json'), JSON.stringify(key, null, 2));
  console.log(`blind copies in ${path.join(out, 'blind')}; do not open key.json before judging`);
} else if (step === 'judge') {
  for (const b of briefs) {
    const dir = path.join(out, 'blind', b.id);
    const prompt = `Use the design-critic agent. Two candidate sites for the same brief are in X/ and Y/ (open their index.html, read the code, take screenshots at 1440 and 390 px if you can).
Brief: ${b.brief}
Score each on 1-10 for: brief fit, visual design, copy, accessibility, performance and weight, code quality, correctness of any 3D or motion. Then pick a winner or a tie.
Answer ONLY with JSON: {"X":{"scores":{...},"total":n,"notes":"..."},"Y":{...},"winner":"X|Y|tie","why":"..."}`;
    const res = claude(prompt, dir, { CWB_BOOST: 'off' });
    const text = String(res.result ?? '');
    fs.writeFileSync(path.join(dir, 'judgement.json'), text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
    console.log(`${b.id} judged`);
  }
} else if (step === 'report') {
  const key = JSON.parse(fs.readFileSync(path.join(out, 'key.json'), 'utf8'));
  const rows = [];
  let wins = { on: 0, off: 0, tie: 0 };
  for (const b of briefs) {
    const j = JSON.parse(fs.readFileSync(path.join(out, 'blind', b.id, 'judgement.json'), 'utf8'));
    const arm = (l) => key[b.id][l];
    const winner = j.winner === 'tie' ? 'tie' : arm(j.winner);
    wins[winner]++;
    const run = (a) => JSON.parse(fs.readFileSync(path.join(out, 'runs', b.id, a, 'run.json'), 'utf8'));
    rows.push(`| ${b.id} | ${j[Object.keys(key[b.id]).find((l) => arm(l) === 'on')].total} | ${j[Object.keys(key[b.id]).find((l) => arm(l) === 'off')].total} | ${winner} | ${run('on').cost ?? '?'} / ${run('off').cost ?? '?'} |`);
  }
  const md = ['| brief | total boost on | total boost off | winner | cost on / off (USD) |', '|---|---|---|---|---|', ...rows, '', `Wins: boost on ${wins.on}, off ${wins.off}, tie ${wins.tie}.`].join('\n');
  fs.writeFileSync(path.join(out, 'report.md'), md + '\n');
  console.log(md);
} else {
  console.log('usage: node tests/ab/run-ab.mjs build|blind|judge|report [--out ab-out] [--only id]');
}
