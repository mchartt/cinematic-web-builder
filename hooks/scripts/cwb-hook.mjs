#!/usr/bin/env node
// cinematic-web-builder hook: automatic checks on website projects.
// Claude Code calls it (hooks/hooks.json) at three moments:
//   post-edit  after Write/Edit/MultiEdit: design-token discipline, contrast, basic
//              accessibility, file size; records the files touched in the session.
//   post-bash  after a Bash command: if it is a verification command (test, check, lint,
//              build) it records the time, so the end-of-turn check knows tests were re-run.
//   stop       at end of turn: leftover placeholders, docs/state.md not updated, checks not
//              re-run after edits. Blocks the stop ONCE with the list.
//
// Acts only inside a plugin project (a folder with docs/state.md, or docs/stato.md from v2).
// Elsewhere it stays silent. Turn off with CWB_HOOK=off or with .cwb/hook.json in the project:
// {"postEdit": false} and/or {"endOfTurn": false} (v2 key "fineTurno" still honoured).
//
// Exit code: always 0. A broken hook must never stop the work: internal errors go to stderr.

import { pendingForPerson } from './review-ledger.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cleanOldSessions, loadSession, saveSession } from './session.mjs';
import { MAX_FINDINGS_PER_RULE, checkRuleContrast, checkTokenPairs, limit, parseColor, stripComments } from './css-checks.mjs';

export { parseColor };

// Thresholds (shared/code-standards.md §3 and WCAG 2.2 AA).
const MAX_FILE_LINES = 300;

export const UI_EXTENSIONS = new Set(['.css', '.scss', '.sass', '.less', '.html', '.astro', '.vue', '.svelte', '.jsx', '.tsx']);
const CODE_EXTENSIONS = new Set([...UI_EXTENSIONS, '.js', '.mjs', '.ts', '.mts']);
const STYLE_ONLY_EXTENSIONS = new Set(['.css', '.scss', '.sass', '.less']);
const VERIFY_COMMAND = /\b(npm|pnpm|yarn|bun)\s+(run\s+)?(test|check|lint|build|verify)\b|\b(vitest|playwright|jest|astro check|tsc|lighthouse)\b|check-page\.mjs|check-copy\.mjs|verifica-pagina\.mjs|controllo-testi\.mjs/;
// Properties whose colours are decorative and do not need a token per value.
const DECORATIVE_PROPERTIES = /^(box-shadow|text-shadow|filter|background-image|mask|mask-image|-webkit-mask-image)$/i;

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main().catch((error) => {
    process.stderr.write(`cwb-hook: internal error ignored (${error.message})\n`);
    process.exit(0);
  });
}

async function main() {
  const mode = process.argv[2];
  if (process.env.CWB_HOOK === 'off') return;
  const input = JSON.parse((await readStdin()) || '{}');
  cleanOldSessions();
  if (mode === 'post-edit') return handlePostEdit(input);
  if (mode === 'post-bash') return handlePostBash(input);
  if (mode === 'stop') return handleStop(input);
}

// ---------------------------------------------------------------------------
// After a file edit

function handlePostEdit(input) {
  const filePath = input.tool_input?.file_path;
  if (!filePath || !fs.existsSync(filePath)) return;
  const root = findProjectRoot(path.dirname(filePath)) ?? findProjectRoot(projectDir(input));
  if (!root || !isEnabled(root, 'postEdit')) return;

  const session = loadSession(input.session_id);
  session.edits[filePath] = { root, at: Date.now() };
  saveSession(input.session_id, session);

  const extension = path.extname(filePath).toLowerCase();
  if (!CODE_EXTENSIONS.has(extension)) return;
  const tokens = loadTokens(root);
  const { errors, warnings } = checkEditedFile(filePath, extension, tokens);
  const output = formatReport(path.relative(root, filePath), errors, warnings, tokens.file ? path.relative(root, tokens.file) : null);
  if (output) process.stdout.write(output);
}

function checkEditedFile(filePath, extension, tokens) {
  const text = fs.readFileSync(filePath, 'utf8');
  const errors = [];
  const warnings = [];
  if (tokens.file && path.resolve(tokens.file) === path.resolve(filePath)) {
    errors.push(...checkTokenPairs(tokens.values));
  } else if (UI_EXTENSIONS.has(extension)) {
    const styles = extractStyles(text, extension);
    warnings.push(...checkLiteralColors(styles), ...checkLiteralFonts(styles), ...checkFocusOutline(text, styles));
    errors.push(...checkRuleContrast(styles, tokens.values));
    if (!STYLE_ONLY_EXTENSIONS.has(extension)) errors.push(...checkImagesAlt(text));
  }
  warnings.push(...checkFileSize(text));
  return { errors, warnings };
}

export function formatReport(relativeFile, errors, warnings, tokensFile) {
  if (!errors.length && !warnings.length) return '';
  const lines = [`[cinematic-web-builder] Automatic check of ${relativeFile}:`];
  for (const finding of errors) lines.push(`- ERROR ${finding}`);
  for (const finding of warnings) lines.push(`- WARNING ${finding}`);
  lines.push(
    tokensFile
      ? `Rule: colours, fonts, spacing and durations come from ${tokensFile} via var(--…). Fix errors now; for warnings, fix or explain in one line why they are intended.`
      : 'The design-token file (tokens.css) is missing: create it with the design skill before writing styles.',
  );
  const message = lines.join('\n');
  return JSON.stringify(
    errors.length
      ? { decision: 'block', reason: message }
      : { hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: message } },
  );
}

// ---------------------------------------------------------------------------
// After a Bash command: record the time of the last verification

function handlePostBash(input) {
  const command = input.tool_input?.command ?? '';
  if (!VERIFY_COMMAND.test(command)) return;
  const session = loadSession(input.session_id);
  session.lastVerificationAt = Date.now();
  saveSession(input.session_id, session);
}

// ---------------------------------------------------------------------------
// End of turn

function handleStop(input) {
  if (input.stop_hook_active) return; // already blocked once in this loop: never loop
  const session = loadSession(input.session_id);
  const editedFiles = Object.entries(session.edits);
  if (!editedFiles.length) return;

  const byRoot = new Map();
  for (const [filePath, edit] of editedFiles) {
    if (!isEnabled(edit.root, 'endOfTurn') || !isEnabled(edit.root, 'fineTurno')) continue;
    if (!byRoot.has(edit.root)) byRoot.set(edit.root, []);
    byRoot.get(edit.root).push({ filePath, at: edit.at });
  }

  const items = [];
  for (const [root, files] of byRoot) items.push(...checkRootAtStop(root, files, session));

  // The turn has been examined: start over, so the same warning does not come back.
  saveSession(input.session_id, { edits: {}, lastVerificationAt: session.lastVerificationAt });
  if (!items.length) return;

  const reason = [
    '[cinematic-web-builder] Before ending the turn:',
    ...items.map((item) => `- ${item}`),
    'Fix what is needed now, or tell the person in one line why it stays as it is.',
  ].join('\n');
  process.stdout.write(JSON.stringify({ decision: 'block', reason }));
}

function checkRootAtStop(root, files, session) {
  const items = [];
  const site = siteDir(root);
  const siteFiles = files.filter((file) => isInside(file.filePath, site));
  const codeFiles = siteFiles.filter((file) => CODE_EXTENSIONS.has(path.extname(file.filePath).toLowerCase()));

  const placeholders = [];
  for (const { filePath } of siteFiles) {
    if (!fs.existsSync(filePath)) continue;
    const count = countPlaceholders(fs.readFileSync(filePath, 'utf8'));
    if (count) placeholders.push(`${path.relative(root, filePath)} (${count})`);
  }
  if (placeholders.length) {
    items.push(`Placeholders still present: ${placeholders.slice(0, MAX_FINDINGS_PER_RULE).join(', ')}. List them under "open questions" in the state file and ask the person.`);
  }

  const lastCodeEdit = Math.max(0, ...codeFiles.map((file) => file.at));
  if (codeFiles.length && lastCodeEdit > (session.lastVerificationAt ?? 0)) {
    items.push(`You changed ${codeFiles.length} code file(s) after the last verification: run at least npm run check and npm run lint (and the tests, if any) before saying it works.`);
  }

  const statePath = stateFile(root);
  const stateTouched = files.some((file) => path.resolve(file.filePath) === path.resolve(statePath));
  if (siteFiles.length && !stateTouched) {
    items.push(`${path.relative(root, statePath)} was not updated in this turn: write the next action and the open questions, so the work can be resumed anywhere.`);
  }
  items.push(...reviewItems(root));
  return items.map((item) => `${path.basename(root)}: ${item}`);
}

/** Gates whose inspector/counter-inspector review ended with questions for the person (review-ledger.mjs). */
function reviewItems(root) {
  return pendingForPerson(root).map((p) => `Review of gate ${p.gate} needs the person: ${p.findings.slice(0, 3).join('; ')}. Ask them; agents do not get another round.`);
}

export function countPlaceholders(text) {
  return (text.match(/\[TO PROVIDE/g) ?? []).length
    + (text.match(/\[DA FORNIRE/g) ?? []).length
    + (text.match(/lorem ipsum/gi) ?? []).length
    + (text.match(/\b(nome cognome|john doe|your name here|il tuo nome)\b/gi) ?? []).length
    + (text.match(/\b(p\.? ?iva|vat)\W{0,3}0{8,}\b/gi) ?? []).length;
}

// ---------------------------------------------------------------------------
// File checks

function extractStyles(text, extension) {
  if (STYLE_ONLY_EXTENSIONS.has(extension)) return text;
  const blocks = [];
  for (const match of text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) blocks.push(match[1]);
  for (const match of text.matchAll(/\bstyle\s*=\s*"([^"]*)"/gi)) blocks.push(`x{${match[1]}}`);
  for (const match of text.matchAll(/\b(?:bg|text|border|fill|stroke|from|to|via)-\[(#[0-9a-f]{3,8}|rgba?\([^\]]*\))\]/gi)) {
    blocks.push(`x{tailwind: ${match[1]}}`);
  }
  return blocks.join('\n');
}

export function checkLiteralColors(styles) {
  const hits = [];
  const declarations = stripComments(styles).matchAll(/([a-z-]+)\s*:\s*([^;{}]+)/gi);
  for (const [, property, value] of declarations) {
    if (property.startsWith('--') || DECORATIVE_PROPERTIES.test(property)) continue;
    if (/gradient\(/i.test(value)) continue;
    const withoutVars = value.replace(/var\([^)]*\)/g, '');
    const color = withoutVars.match(/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\([^)]*\)/i);
    if (color) hits.push(`${property}: ${color[0]}`);
  }
  return limit(hits, (list) => `hand-written colours instead of tokens: ${list}.`);
}

function checkLiteralFonts(styles) {
  const hits = [];
  for (const [, value] of stripComments(styles).matchAll(/font-family\s*:\s*([^;{}]+)/gi)) {
    if (!/^\s*(var\(|inherit|initial|unset)/i.test(value)) hits.push(value.trim());
  }
  return limit(hits, (list) => `hand-written fonts instead of var(--font-…): ${list}.`);
}

function checkFocusOutline(text, styles) {
  const removesOutline = /outline\s*:\s*(none|0)\b/i.test(styles);
  if (removesOutline && !/focus-visible/.test(text)) {
    return ['outline removed without a :focus-visible style: keyboard users cannot see where they are.'];
  }
  return [];
}

function checkImagesAlt(text) {
  const hits = [];
  for (const match of text.matchAll(/<(img|Image|Picture)\b(?![^>]*\balt\s*=)[^>]*>/g)) hits.push(match[0].slice(0, 60));
  return limit(hits, (list) => `images without an alt attribute (alt="" if decorative): ${list}.`);
}

function checkFileSize(text) {
  const lines = text.split('\n').length;
  if (lines <= MAX_FILE_LINES) return [];
  return [`the file has ${lines} lines (threshold ${MAX_FILE_LINES}): it probably holds several responsibilities; consider splitting it.`];
}

// ---------------------------------------------------------------------------
// Design tokens and colours

function loadTokens(root) {
  const candidates = [];
  for (const site of [path.join(root, 'site'), path.join(root, 'sito')]) {
    candidates.push(
      path.join(site, 'src', 'styles', 'tokens.css'),
      path.join(site, 'styles', 'tokens.css'),
      path.join(site, 'app', 'tokens.css'),
      path.join(site, 'tokens.css'),
    );
  }
  const file = candidates.find((candidate) => fs.existsSync(candidate));
  if (!file) return { file: null, values: {} };
  const values = {};
  for (const [, name, value] of stripComments(fs.readFileSync(file, 'utf8')).matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    values[name] = value.trim();
  }
  return { file, values };
}

// ---------------------------------------------------------------------------
// Project, session state, utilities

function projectDir(input) {
  return process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
}

export function findProjectRoot(startDirectory) {
  let current = path.resolve(startDirectory);
  for (;;) {
    if (fs.existsSync(path.join(current, 'docs', 'state.md')) || fs.existsSync(path.join(current, 'docs', 'stato.md'))) return current;
    const parent = path.dirname(current);
    if (parent === current) return null;
    current = parent;
  }
}

export function siteDir(root) {
  const v3 = path.join(root, 'site');
  const v2 = path.join(root, 'sito');
  if (fs.existsSync(v3)) return v3;
  if (fs.existsSync(v2)) return v2;
  return v3;
}

function stateFile(root) {
  const v2 = path.join(root, 'docs', 'stato.md');
  const v3 = path.join(root, 'docs', 'state.md');
  return fs.existsSync(v3) || !fs.existsSync(v2) ? v3 : v2;
}

function isEnabled(root, key) {
  const configPath = path.join(root, '.cwb', 'hook.json');
  if (!fs.existsSync(configPath)) return true;
  try {
    return JSON.parse(fs.readFileSync(configPath, 'utf8'))[key] !== false;
  } catch {
    return true;
  }
}

function isInside(filePath, directory) {
  const relative = path.relative(directory, filePath);
  return relative && !relative.startsWith('..') && !path.isAbsolute(relative);
}

function readStdin() {
  return new Promise((resolve) => {
    let data = '';
    if (process.stdin.isTTY) return resolve('');
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => (data += chunk));
    process.stdin.on('end', () => resolve(data));
  });
}
