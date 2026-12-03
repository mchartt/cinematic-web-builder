import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

test('hook scripts stay within the plugin code thresholds (code-metrics exits 0)', () => {
  const run = spawnSync(process.execPath, ['shared/scripts/code-metrics.mjs', 'hooks/scripts'], { cwd: root, encoding: 'utf8' });
  assert.equal(run.status, 0, run.stdout + run.stderr);
});
