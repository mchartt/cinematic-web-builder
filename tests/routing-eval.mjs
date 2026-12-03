#!/usr/bin/env node
// Routing acceptance run: sends each case of fixtures/routing-cases.json to Claude Code (headless),
// with this plugin loaded and a scratch project in the right state, and checks the lane chosen.
// It needs Claude Code installed and signed in, so it runs on your computer, not in CI.
//
//   node tests/routing-eval.mjs                 every case, 3 at a time
//   node tests/routing-eval.mjs --only 6,14,27  some cases
//   node tests/routing-eval.mjs --natural       no hint: checks that the skills trigger on their own
//                                               (reads the Skill calls instead of a LANE line)
//   node tests/routing-eval.mjs --jobs 1 --model sonnet
//
// Nothing is written to the plugin: scratch projects live in the temp folder, and the session may
// only read (Read, Glob, Grep, Skill). Each case costs one short Claude Code session.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
export const routing = JSON.parse(fs.readFileSync(path.join(here, 'fixtures', 'routing-cases.json'), 'utf8'));

const PHASES = {
  phase3: { phase: '3. Site type and UX', done: 3, next: 'Write docs/ux.md with the site map and the main flows.', lane: 'build' },
  phase7: { phase: '7. Build', done: 7, next: 'Build the booking page, then the contact form.', lane: 'build' },
  phase8: { phase: '8. Verify', done: 8, next: 'Run the verify chain before deploy.', lane: 'build' },
  online: { phase: '10. Handover done, site online at https://example.com', done: 11, next: 'None: the site is live. Monthly maintenance from docs/maintenance.md.', lane: 'maintain' },
};
const STEPS = ['0. Tools set up', '1. Idea clarified', '2. Goals and NFRs', '3. Site type and UX', '4. Architecture',
  '5. Design and design system', '6. Assets', '7. Build', '7S. Security gate', '8. Verify', '9. Online', '10. Handover'];

/** A scratch project folder whose docs/state.md says the given state ("none" = empty folder). */
export function scratchProject(state, base) {
  const dir = path.join(base, state);
  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
  const s = PHASES[state];
  if (!s) return dir;
  const map = STEPS.map((step, i) => `- [${i < s.done ? 'x' : ' '}] ${step}`).join('\n');
  fs.writeFileSync(path.join(dir, 'docs', 'state.md'), `# Project state: Palestra Forma

- **Lane**: ${s.lane}
- **Mode**: guided · **Speed**: normal
- **Where we work**: computer (folder: this one)

## Phase map
${map}

## Current phase
${s.phase}

## Next action
${s.next}

## Open questions
- none
`);
  return dir;
}

const HINT = '\n\n(Routing test. Use the cinematic-web-builder start skill to choose the lane for this request. '
  + 'Then reply with exactly one line, `LANE: <skill name>`, or `LANE: state` if you would only answer from '
  + 'docs/state.md, and stop. Do not create or change any file.)';

/** The lane in a reply: the LANE line, without the plugin prefix. */
export function laneFromText(text) {
  const m = text.match(/LANE:\s*`?(?:cinematic-web-builder:)?([a-z-]+)/i);
  return m ? m[1].toLowerCase() : null;
}

/** Plugin skills called in a stream-json transcript, in order, without the plugin prefix. */
export function skillsFromStream(stream) {
  const skills = [];
  for (const line of stream.split('\n')) {
    if (!line.trim().startsWith('{')) continue;
    try {
      const event = JSON.parse(line);
      for (const part of event.message?.content ?? []) {
        if (part.type === 'tool_use' && part.name === 'Skill') skills.push(String(part.input?.skill ?? '').replace(/^cinematic-web-builder:/, ''));
      }
    } catch { /* not a JSON event */ }
  }
  return skills;
}

/** The lane in natural mode: the first skill called after start, or start's own answer from state. */
export function laneFromSkills(skills) {
  const afterStart = skills.filter((s) => s !== 'start');
  if (afterStart.length) return afterStart[0];
  return skills.includes('start') ? 'state' : null;
}

function runClaude(prompt, cwd, { natural, model }) {
  const args = ['-p', '--plugin-dir', root, '--allowedTools', 'Read', 'Glob', 'Grep', 'Skill',
    '--disallowedTools', 'Write', 'Edit', 'MultiEdit', 'NotebookEdit', 'Bash'];
  if (natural) args.push('--output-format', 'stream-json', '--verbose');
  if (model) args.push('--model', model);
  return new Promise((resolve) => {
    // The prompt goes through stdin, so no request text is ever parsed by a shell (needed on Windows).
    // On Windows claude may be a .cmd shim, which needs a shell: quote the paths that hold spaces.
    const windows = process.platform === 'win32';
    const argv = windows ? args.map((a) => (/\s/.test(a) ? `"${a}"` : a)) : args;
    const child = spawn('claude', argv, { cwd, shell: windows });
    let out = '';
    let err = '';
    const timer = setTimeout(() => child.kill(), 240_000);
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { err += d; });
    child.on('error', (e) => { clearTimeout(timer); resolve({ out, err: String(e) }); });
    child.on('close', () => { clearTimeout(timer); resolve({ out, err }); });
    child.stdin.end(prompt);
  });
}

async function main() {
  const option = (name) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1] : null; };
  const natural = process.argv.includes('--natural');
  const jobs = Number(option('jobs') ?? 3);
  const model = option('model');
  const only = option('only')?.split(',').map(Number);
  const cases = routing.cases.filter((c) => !only || only.includes(c.id));
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'cwb-routing-'));
  const results = [];
  let next = 0;
  async function worker() {
    while (next < cases.length) {
      const c = cases[next++];
      const cwd = scratchProject(c.state, base);
      const { out, err } = await runClaude(natural ? c.request : c.request + HINT, cwd, { natural, model });
      const lane = natural ? laneFromSkills(skillsFromStream(out)) : laneFromText(out);
      const pass = c.expect.includes(lane);
      results.push({ ...c, lane, pass, error: lane ? undefined : (err || out).trim().slice(0, 200) });
      console.log(`${pass ? 'pass' : 'MISS'}  #${String(c.id).padEnd(3)} [${c.state}] ${c.request}  ->  ${lane ?? 'no lane'}${pass ? '' : `  (expected ${c.expect.join(' or ')})`}`);
    }
  }
  await Promise.all(Array.from({ length: Math.max(1, jobs) }, worker));
  results.sort((a, b) => a.id - b.id);
  const passed = results.filter((r) => r.pass).length;
  const misses = results.filter((r) => !r.pass).map((r) => `#${r.id} ${r.lane ?? 'none'}`).join(', ') || 'none';
  const report = path.join(base, 'routing-results.json');
  fs.writeFileSync(report, JSON.stringify({ date: new Date().toISOString(), natural, model, results }, null, 2));
  console.log(`\n${passed}/${results.length} passed. Details: ${report}`);
  console.log(`Row for tests/routing.md:\n| ${new Date().toISOString().slice(0, 10)} | ${model ?? 'default'}${natural ? ', natural' : ''} | ${passed}/${results.length} | ${misses} |`);
  process.exitCode = passed === results.length ? 0 : 1;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) main();
