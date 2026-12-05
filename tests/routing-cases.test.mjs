import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { laneFromSkills, laneFromText, routing, scratchProject, skillsFromStream } from './routing-eval.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const skills = new Set(fs.readdirSync(path.join(root, 'skills')));

test('every routing case expects real skills (or "state") and a known project state', () => {
  const ids = new Set();
  for (const c of routing.cases) {
    assert.ok(!ids.has(c.id), `duplicate id ${c.id}`);
    ids.add(c.id);
    assert.ok(['none', 'phase3', 'phase7', 'phase8', 'online'].includes(c.state), `#${c.id} state ${c.state}`);
    for (const lane of c.expect) assert.ok(lane === 'state' || skills.has(lane), `#${c.id} unknown lane ${lane}`);
  }
});

test('the 32 rows of the routing table are all covered', () => {
  const table = fs.readFileSync(path.join(root, 'skills', 'start', 'references', 'routing-table.md'), 'utf8');
  const rows = table.split('\n').filter((l) => /^\| \d+ \|/.test(l)).length;
  assert.equal(rows, 32);
  for (let id = 1; id <= rows; id++) assert.ok(routing.cases.some((c) => c.id === id), `table row ${id} has no case`);
});

test('scratch projects carry the state the case needs', () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'routing-'));
  assert.equal(fs.existsSync(path.join(scratchProject('none', base), 'docs', 'state.md')), false);
  const online = fs.readFileSync(path.join(scratchProject('online', base), 'docs', 'state.md'), 'utf8');
  assert.match(online, /site online/);
  assert.match(online, /- \[x\] 9\. Online/);
  const phase3 = fs.readFileSync(path.join(scratchProject('phase3', base), 'docs', 'state.md'), 'utf8');
  assert.match(phase3, /- \[ \] 3\. Site type and UX/);
});

test('the lane is read from a LANE line or from the Skill calls', () => {
  assert.equal(laneFromText('I will use the change lane.\nLANE: `cinematic-web-builder:change-site`'), 'change-site');
  assert.equal(laneFromText('no lane here'), null);
  const stream = [
    JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Skill', input: { skill: 'cinematic-web-builder:start' } }] } }),
    JSON.stringify({ type: 'assistant', message: { content: [{ type: 'tool_use', name: 'Skill', input: { skill: 'cinematic-web-builder:deploy' } }] } }),
  ].join('\n');
  assert.deepEqual(skillsFromStream(stream), ['start', 'deploy']);
  assert.equal(laneFromSkills(['start', 'deploy']), 'deploy');
  assert.equal(laneFromSkills(['start']), 'state');
  assert.equal(laneFromSkills([]), null);
});
