#!/usr/bin/env node
// Forwards a hook event to the bundled Impeccable design detector (skills/impeccable), but only:
//   - inside a plugin project (docs/state.md or docs/stato.md) or an Impeccable project (.impeccable/);
//   - on PostToolUse, when the edited file is a UI file;
//   - on Stop, when a UI file was edited in this session (otherwise the deep pass is skipped).
// Node-only so it runs on Windows without Git Bash: it starts impeccable.cmd on win32 and the
// POSIX launcher elsewhere. Turn off with CWB_HOOK=off or IMPECCABLE_HOOK_DISABLED=1.
// Exit code: Impeccable's (0 = no block); 0 when the project is not ours or anything fails.

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const UI_EXTENSIONS = new Set(['.css', '.scss', '.sass', '.less', '.html', '.astro', '.vue', '.svelte', '.jsx', '.tsx']);
const pluginRoot = process.env.CLAUDE_PLUGIN_ROOT || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

export function shouldRunDesignPass(editedFiles) {
  return editedFiles.some((file) => UI_EXTENSIONS.has(path.extname(file).toLowerCase()));
}

export function launcherCommand(platform, root) {
  const scripts = path.join(root, 'skills', 'impeccable', 'scripts');
  if (platform === 'win32') return { command: 'cmd.exe', args: ['/d', '/s', '/c', path.join(scripts, 'impeccable.cmd'), 'hook'] };
  return { command: 'sh', args: [path.join(scripts, 'impeccable'), 'hook'] };
}

const PROJECT_MARKERS = [['docs', 'state.md'], ['docs', 'stato.md'], ['.impeccable']];

function isOurProject(start) {
  let current = path.resolve(start);
  for (;;) {
    if (PROJECT_MARKERS.some((marker) => fs.existsSync(path.join(current, ...marker)))) return true;
    const parent = path.dirname(current);
    if (parent === current) return false;
    current = parent;
  }
}

function trackerFile(sessionId) {
  const directory = path.join(process.env.CLAUDE_PLUGIN_DATA || os.tmpdir(), 'cwb-hook');
  fs.mkdirSync(directory, { recursive: true });
  return path.join(directory, `${String(sessionId || 'no-session').replace(/[^\w-]/g, '_')}.impeccable.json`);
}

function readTracker(sessionId) {
  try {
    return JSON.parse(fs.readFileSync(trackerFile(sessionId), 'utf8')).files ?? [];
  } catch {
    return [];
  }
}

const hookDisabled = () => process.env.CWB_HOOK === 'off' || process.env.IMPECCABLE_HOOK_DISABLED === '1';

/** PostToolUse: remembers the edited UI file; the per-edit detector runs only on UI files. */
function onEdit(input) {
  const file = input.tool_input?.file_path;
  if (!file || !shouldRunDesignPass([file])) return false;
  const files = readTracker(input.session_id);
  if (!files.includes(file)) fs.writeFileSync(trackerFile(input.session_id), JSON.stringify({ files: [...files, file] }));
  return true;
}

/** Stop: the deep pass runs only if UI files changed in this session. */
function onStop(input) {
  if (input.stop_hook_active) return false;
  const files = readTracker(input.session_id);
  fs.rmSync(trackerFile(input.session_id), { force: true });
  return shouldRunDesignPass(files);
}

const EVENT_HANDLERS = { PostToolUse: onEdit, Stop: onStop, SessionStart: () => true };

function launchImpeccable(rawInput, event) {
  const { command, args } = launcherCommand(process.platform, pluginRoot);
  const launcher = args.find((arg) => arg.includes(`${path.sep}impeccable`));
  if (!launcher || !fs.existsSync(launcher)) return 0;
  const result = spawnSync(command, args, {
    input: rawInput,
    encoding: 'utf8',
    env: { ...process.env, IMPECCABLE_HOOK_QUIET: process.env.IMPECCABLE_HOOK_QUIET ?? '1' },
    timeout: event === 'Stop' ? 55_000 : 9_000,
    windowsHide: true,
  });
  if (result.error) {
    process.stderr.write(`impeccable-bridge: skipped (${result.error.message})\n`);
    return 0;
  }
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  return result.status ?? 0;
}

function run(rawInput) {
  if (hookDisabled()) return 0;
  const input = JSON.parse(rawInput || '{}');
  const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  if (!isOurProject(projectDir)) return 0;
  const handler = EVENT_HANDLERS[input.hook_event_name];
  if (!handler || !handler(input)) return 0;
  return launchImpeccable(rawInput, input.hook_event_name);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  let data = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => (data += chunk));
  process.stdin.on('end', () => {
    try {
      process.exitCode = run(data);
    } catch (error) {
      process.stderr.write(`impeccable-bridge: internal error ignored (${error.message})\n`);
      process.exitCode = 0;
    }
  });
}
