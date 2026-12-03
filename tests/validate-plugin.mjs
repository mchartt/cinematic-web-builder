#!/usr/bin/env node
// Validates the plugin structure. Exit 1 on any error.
// Checks: plugin.json, every SKILL.md frontmatter (name = folder, description <= 1024 chars,
// body <= 500 lines), every agent frontmatter, relative markdown links, Node-only hooks.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const err = (file, msg) => errors.push(`${path.relative(root, file)}: ${msg}`);

export function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return null;
  const data = {};
  let key = null;
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (kv) {
      key = kv[1];
      data[key] = kv[2].replace(/^["']|["']$/g, '');
    } else if (key && /^\s+\S/.test(line) && data[key] !== undefined && !/^\s+[\w-]+:/.test(line)) {
      data[key] += ' ' + line.trim(); // folded description (>- style)
    }
  }
  if (data.description === '>-' || data.description === '>') data.description = '';
  return { data, body: m[2] };
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['.git', 'node_modules', '.superpowers'].includes(entry.name)) continue;
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

function checkPluginJson() {
  const file = path.join(root, '.claude-plugin', 'plugin.json');
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const key of ['name', 'version', 'description', 'license', 'repository']) {
    if (!json[key]) err(file, `missing "${key}"`);
  }
  const market = path.join(root, '.claude-plugin', 'marketplace.json');
  if (!fs.existsSync(market)) err(market, 'missing marketplace.json');
  else {
    for (const m of fs.readFileSync(market, 'utf8').matchAll(/"version":\s*"([^"]+)"/g)) {
      if (m[1] !== json.version) err(market, `version ${m[1]} differs from plugin.json ${json.version}`);
    }
  }
  if (!fs.existsSync(path.join(root, 'LICENSE'))) err(path.join(root, 'LICENSE'), 'missing LICENSE');
}

function checkSkills() {
  const skillsDir = path.join(root, 'skills');
  for (const name of fs.readdirSync(skillsDir)) {
    const file = path.join(skillsDir, name, 'SKILL.md');
    if (!fs.existsSync(file)) { err(file, 'missing SKILL.md'); continue; }
    const fm = parseFrontmatter(fs.readFileSync(file, 'utf8'));
    if (!fm) { err(file, 'no frontmatter'); continue; }
    if (fm.data.name !== name) err(file, `name "${fm.data.name}" differs from folder "${name}"`);
    const description = fm.data.description ?? '';
    if (!description) err(file, 'empty description');
    if (description.length > 1024) err(file, `description ${description.length} chars (max 1024)`);
    const lines = fm.body.split('\n').length;
    if (lines > 500) err(file, `body ${lines} lines (max 500)`);
    // Our own skills carry the plugin version; vendored ones (UPSTREAM.md or NOTICE) keep theirs.
    const vendored = ['UPSTREAM.md', 'NOTICE'].some((f) => fs.existsSync(path.join(skillsDir, name, f)));
    const version = fs.readFileSync(file, 'utf8').match(/^\s+version:\s*["']?([^"'\s]+)/m)?.[1];
    if (!vendored && version !== pluginVersion()) err(file, `metadata.version ${version} differs from plugin.json ${pluginVersion()}`);
  }
}

function pluginVersion() {
  return JSON.parse(fs.readFileSync(path.join(root, '.claude-plugin', 'plugin.json'), 'utf8')).version;
}

function checkAgents() {
  const dir = path.join(root, 'agents');
  for (const name of fs.readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const file = path.join(dir, name);
    const fm = parseFrontmatter(fs.readFileSync(file, 'utf8'));
    if (!fm) { err(file, 'no frontmatter'); continue; }
    if (fm.data.name !== name.replace(/\.md$/, '')) err(file, `name "${fm.data.name}" differs from file`);
    if (!fm.data.description) err(file, 'empty description');
  }
}

function checkHooks() {
  const file = path.join(root, 'hooks', 'hooks.json');
  const text = fs.readFileSync(file, 'utf8');
  JSON.parse(text);
  if (/"(sh|bash)\s/.test(text)) err(file, 'hook command uses sh/bash: use node for Windows support');
}

function checkLinks() {
  const skip = /^(https?:|mailto:|#|data:)/;
  for (const file of walk(root).filter((f) => f.endsWith('.md'))) {
    if (file.includes(`${path.sep}knowledge${path.sep}open${path.sep}`)) continue; // imported sources
    if (path.relative(root, file).startsWith(`private${path.sep}`)) continue; // owner's local library, gitignored
    const text = fs.readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '');
    for (const [, target] of text.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
      if (skip.test(target)) continue;
      const clean = decodeURIComponent(target.split('#')[0]);
      if (!clean) continue;
      if (!fs.existsSync(path.resolve(path.dirname(file), clean))) err(file, `broken link ${target}`);
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const check of [checkPluginJson, checkSkills, checkAgents, checkHooks, checkLinks]) {
    try { check(); } catch (e) { errors.push(`${check.name}: ${e.message}`); }
  }
  if (errors.length) {
    console.error(`validate-plugin: ${errors.length} error(s)\n` + errors.map((e) => `- ${e}`).join('\n'));
    process.exit(1);
  }
  console.log('validate-plugin: OK');
}
