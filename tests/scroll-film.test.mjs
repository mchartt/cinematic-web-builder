import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const python = process.platform === 'win32' ? 'python' : 'python3';
const has = (command) => spawnSync(command, ['-version'], { encoding: 'utf8' }).status === 0;
const ready = has('ffmpeg') && spawnSync(python, ['-c', 'import PIL'], { encoding: 'utf8' }).status === 0;

test('generate-film runs the whole local-test chain: keyframes, clips, checks', { skip: !ready && 'needs ffmpeg and Pillow' }, () => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'cwb-film-'));
  fs.mkdirSync(path.join(project, 'docs'));
  fs.writeFileSync(path.join(project, 'docs', 'state.md'), '# state\n');
  fs.mkdirSync(path.join(project, 'film'));
  const storyboard = {
    name: 'test', aspect: '16:9', resolution: '480p', style: 'warm light',
    vector: 'the camera only pushes deeper into the vault', vector_direction: 'in',
    keyframes: [{ id: 'kf1', prompt: 'a vault door' }, { id: 'kf2', prompt: 'a golden chamber inside the vault' }],
    clips: [{ id: 'c1', prompt: 'the camera pushes forward into the golden chamber', duration: 4 }],
  };
  const board = path.join(project, 'film', 'storyboard.json');
  fs.writeFileSync(board, JSON.stringify(storyboard));
  const run = spawnSync(python, [path.join(root, 'skills/scroll-film/scripts/generate-film.py'), board,
    '--engine', 'local-test', '--keyframe-provider', 'local-test', '--confirm'], { cwd: project, encoding: 'utf8', timeout: 180_000 });
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.ok(fs.existsSync(path.join(project, 'film', 'clips', 'c1.mp4')), run.stdout);
});
