import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  parseColor,
  checkLiteralColors,
  findProjectRoot,
  siteDir,
  countPlaceholders,
  formatReport,
} from '../hooks/scripts/cwb-hook.mjs';
import { shouldRunDesignPass, launcherCommand } from '../hooks/scripts/impeccable-bridge.mjs';

function tempProject(stateFile) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cwb-test-'));
  fs.mkdirSync(path.join(root, 'docs'));
  fs.writeFileSync(path.join(root, 'docs', stateFile), '# state');
  fs.mkdirSync(path.join(root, 'nested', 'deep'), { recursive: true });
  return root;
}

test('parseColor converts oklch red to sRGB within 2 per channel', () => {
  const rgb = parseColor('oklch(0.628 0.2577 29.23)');
  assert.ok(rgb, 'oklch must parse');
  [255, 0, 0].forEach((expected, i) => assert.ok(Math.abs(rgb[i] - expected) <= 2, `channel ${i}: ${rgb[i]}`));
});

test('parseColor converts oklch white with percent lightness', () => {
  assert.deepEqual(parseColor('oklch(100% 0 0)'), [255, 255, 255]);
});

test('checkLiteralColors ignores colours inside box-shadow and gradients', () => {
  const css = 'a{box-shadow:0 1px 2px rgba(0,0,0,.2)} b{background-image:linear-gradient(#000,#fff)}';
  assert.deepEqual(checkLiteralColors(css), []);
});

test('checkLiteralColors still flags a literal text colour', () => {
  assert.equal(checkLiteralColors('p{color:#333}').length, 1);
});

test('findProjectRoot finds a v3 project (docs/state.md)', () => {
  const root = tempProject('state.md');
  assert.equal(findProjectRoot(path.join(root, 'nested', 'deep')), root);
});

test('findProjectRoot finds a v2 project (docs/stato.md)', () => {
  const root = tempProject('stato.md');
  assert.equal(findProjectRoot(path.join(root, 'nested', 'deep')), root);
});

test('siteDir prefers site/ and falls back to sito/', () => {
  const root = tempProject('state.md');
  assert.equal(siteDir(root), path.join(root, 'site'));
  fs.mkdirSync(path.join(root, 'sito'));
  assert.equal(siteDir(root), path.join(root, 'sito'));
  fs.mkdirSync(path.join(root, 'site'));
  assert.equal(siteDir(root), path.join(root, 'site'));
});

test('countPlaceholders catches v3, v2 and lorem ipsum placeholders', () => {
  assert.equal(countPlaceholders('[TO PROVIDE: phone] [DA FORNIRE: orari] Lorem ipsum'), 3);
});

test('formatReport speaks English and blocks only on errors', () => {
  const blocking = JSON.parse(formatReport('site/a.css', ['bad contrast'], [], 'site/src/styles/tokens.css'));
  assert.equal(blocking.decision, 'block');
  assert.match(blocking.reason, /Automatic check/);
  const advisory = JSON.parse(formatReport('site/a.css', [], ['literal colour'], null));
  assert.equal(advisory.decision, undefined);
  assert.match(advisory.hookSpecificOutput.additionalContext, /tokens\.css/);
});

test('design pass skipped when only markdown changed', () => {
  assert.equal(shouldRunDesignPass(['/p/docs/state.md', '/p/docs/brief.md']), false);
});

test('design pass runs when a UI file changed', () => {
  assert.equal(shouldRunDesignPass(['/p/docs/state.md', '/p/site/src/styles/base.css']), true);
});

test('launcher uses cmd on Windows and sh elsewhere, never bare sh on win32', () => {
  const win = launcherCommand('win32', 'C:\\plug');
  assert.equal(win.command, 'cmd.exe');
  assert.ok(win.args.join(' ').includes('impeccable.cmd'));
  const unix = launcherCommand('linux', '/plug');
  assert.equal(unix.command, 'sh');
});
