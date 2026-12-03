#!/usr/bin/env node
// Imports open-licensed documentation into knowledge/open/, with attribution on every file.
// Maintainer tool, not used at runtime.
//
// Usage:
//   node scripts/import-open.mjs webdev <path-to-web.dev-clone>      (CC BY 3.0 snapshot)
//   node scripts/import-open.mjs owasp  <path-to-CheatSheetSeries-clone> (CC BY-SA 4.0)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [source, clone] = process.argv.slice(2);
if (!['webdev', 'owasp'].includes(source) || !clone) {
  console.error('usage: node scripts/import-open.mjs <webdev|owasp> <clone-path>');
  process.exit(2);
}
const commit = execFileSync('git', ['-C', clone, 'rev-parse', 'HEAD']).toString().trim();

function stripFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { meta: {}, body: text };
  const meta = {};
  const title = m[1].match(/^title:\s*['"]?(.+?)['"]?\s*$/m);
  if (title) meta.title = title[1];
  const authors = m[1].match(/^authors:\s*\n((?:\s+-\s*.+\n?)+)/m);
  if (authors) meta.authors = authors[1].split('\n').map((l) => l.replace(/^\s*-\s*/, '').trim()).filter(Boolean);
  return { meta, body: text.slice(m[0].length) };
}

function arg(tag, name) {
  const m = tag.match(new RegExp(`${name}\\s*[:=]\\s*["']([^"']*)["']`));
  return m ? m[1] : '';
}

// web.dev Eleventy shortcodes to plain markdown.
export function convertWebdev(body) {
  return body
    .replace(/\{%\s*Img\s+([\s\S]*?)%\}/g, (_, tag) => {
      const src = arg(tag, 'src');
      return src ? `![${arg(tag, 'alt')}](https://web-dev.imgix.net/${src})` : '';
    })
    .replace(/\{%\s*Codepen\s+([\s\S]*?)%\}/g, (_, tag) => `[Live demo on CodePen](https://codepen.io/${arg(tag, 'user') || 'web-dot-dev'}/pen/${arg(tag, 'id')})`)
    .replace(/\{%\s*(Video|YouTube|Glitch)\s+([\s\S]*?)%\}/g, (_, kind, tag) => {
      const id = arg(tag, 'id') || (tag.match(/['"]([^'"]+)['"]/) ?? [])[1] || '';
      if (kind === 'YouTube') return id ? `[Video on YouTube](https://www.youtube.com/watch?v=${id})` : '';
      if (kind === 'Glitch') return id ? `[Demo on Glitch](https://glitch.com/edit/#!/${id})` : '';
      const src = arg(tag, 'src');
      return src ? `[Video](https://web-dev.imgix.net/${src})` : '';
    })
    .replace(/\{%\s*BrowserCompat\s+['"]([^'"]+)['"]\s*%\}/g, (_, key) => `*Browser support: see the MDN compatibility data for \`${key}\`.*`)
    .replace(/\{%\s*Aside\s*(?:['"](\w+)['"])?\s*%\}/g, (_, kind) => `> **${kind ? kind[0].toUpperCase() + kind.slice(1) : 'Note'}:**`)
    .replace(/\{%\s*Compare\s+['"](\w+)['"][^%]*%\}/g, (_, kind) => `**${kind === 'better' ? 'Do' : kind === 'worse' ? "Don't" : kind}:**`)
    .replace(/\{%\s*DetailsSummary\s*%\}/g, '**')
    .replace(/\{%\s*endDetailsSummary\s*%\}/g, '**')
    .replace(/\{%\s*Assessment\s+[\s\S]*?%\}/g, '')
    .replace(/\{%[\s\S]*?%\}/g, '')
    .replace(/\]\(\/learn\/([\w-]+)\/([\w-]+)\/?(#[^)]*)?\)/g, (_, course, module, hash = '') => `](../${course}/${module}.md${hash})`)
    .replace(/\]\(\/(?!\/)([^)]*)\)/g, (_, rest) => `](https://web.dev/${rest})`)
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function header({ title, sourceUrl, licence, licenceUrl, authors }) {
  return [
    `<!-- Source: ${sourceUrl} -->`,
    `<!-- Licence: ${licence} (${licenceUrl}). Changes: converted to plain Markdown; site shortcodes replaced or removed. -->`,
    '',
    `> Imported open material. ${title ? `"${title}" ` : ''}from ${sourceUrl}${authors?.length ? `, by ${authors.join(', ')}` : ''}. Licence: [${licence}](${licenceUrl}). Snapshot: ${commit.slice(0, 7)}.`,
    '',
  ].join('\n');
}

function importWebdev() {
  const base = path.join(clone, 'src', 'site', 'content', 'en', 'learn');
  const out = path.join(root, 'knowledge', 'open', 'webdev-learn');
  fs.rmSync(out, { recursive: true, force: true });
  let count = 0;
  for (const course of ['accessibility', 'css', 'design', 'forms', 'html', 'images', 'privacy']) {
    for (const entry of fs.readdirSync(path.join(base, course), { withFileTypes: true })) {
      const file = entry.isDirectory() ? path.join(base, course, entry.name, 'index.md') : null;
      if (!file || !fs.existsSync(file)) continue;
      const { meta, body } = stripFrontmatter(fs.readFileSync(file, 'utf8'));
      const sourceUrl = `https://web.dev/learn/${course}/${entry.name}`;
      const text = `${header({ title: meta.title, sourceUrl, licence: 'CC BY 3.0', licenceUrl: 'https://creativecommons.org/licenses/by/3.0/', authors: meta.authors })}\n# ${meta.title ?? entry.name}\n\n${convertWebdev(body)}\n`;
      fs.mkdirSync(path.join(out, course), { recursive: true });
      fs.writeFileSync(path.join(out, course, `${entry.name}.md`), text);
      count++;
    }
  }
  // Links to modules that were not imported point back to web.dev.
  for (const course of fs.readdirSync(out)) {
    for (const name of fs.readdirSync(path.join(out, course))) {
      const file = path.join(out, course, name);
      const text = fs.readFileSync(file, 'utf8').replace(/\]\(\.\.\/([\w-]+)\/([\w-]+)\.md(#[^)]*)?\)/g, (m, c, mod, hash = '') =>
        fs.existsSync(path.join(out, c, `${mod}.md`)) ? m : `](https://web.dev/learn/${c}/${mod}${hash})`);
      fs.writeFileSync(file, text);
    }
  }
  fs.writeFileSync(path.join(out, 'LICENSE-NOTE.md'), `# web.dev Learn courses (snapshot)

- Source: https://web.dev/learn (repository https://github.com/GoogleChrome/web.dev, commit ${commit})
- Licence: content under Creative Commons Attribution 3.0 (https://creativecommons.org/licenses/by/3.0/);
  code samples under Apache License 2.0. Authors are named at the top of each file.
- Courses imported: Accessibility, CSS, Design, Forms, HTML, Images, Privacy.
- Changes: front matter removed; Eleventy shortcodes converted to Markdown (images link to the
  original CDN, demos become links, quizzes removed). Text otherwise unchanged.
- Age: this is the archived 2023 snapshot of the repository. Newer platform features and current
  numbers are in knowledge/topics/, which cites current sources.
`);
  console.log(`web.dev: ${count} modules`);
}

function importOwasp() {
  const base = path.join(clone, 'cheatsheets');
  const out = path.join(root, 'knowledge', 'open', 'owasp-cheatsheets');
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  let count = 0;
  for (const name of fs.readdirSync(base).filter((f) => f.endsWith('.md'))) {
    const body = fs.readFileSync(path.join(base, name), 'utf8')
      .replace(/\]\(\.\.\/assets\//g, `](https://raw.githubusercontent.com/OWASP/CheatSheetSeries/${commit}/assets/`)
      .replace(/\]\((?!https?:|#)([^)]+?\.md)(#[^)]*)?\)/g, (m, target, hash = '') => `](${path.basename(target)}${hash})`);
    const sourceUrl = `https://cheatsheetseries.owasp.org/cheatsheets/${name.replace(/\.md$/, '.html')}`;
    fs.writeFileSync(path.join(out, name), `${header({ title: name.replace(/_/g, ' ').replace(/\.md$/, ''), sourceUrl, licence: 'CC BY-SA 4.0', licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/' })}\n${body}`);
    count++;
  }
  fs.writeFileSync(path.join(out, 'LICENSE-NOTE.md'), `# OWASP Cheat Sheet Series

- Source: https://cheatsheetseries.owasp.org (repository https://github.com/OWASP/CheatSheetSeries, commit ${commit})
- Licence: Creative Commons Attribution-ShareAlike 4.0 International
  (https://creativecommons.org/licenses/by-sa/4.0/). These files, and any adaptation of them,
  stay under CC BY-SA 4.0, not under the plugin's MIT licence.
- Authors: the OWASP Cheat Sheet Series contributors (https://cheatsheetseries.owasp.org).
- Changes: an attribution header added to each file; image paths point to the original
  repository; links between cheat sheets made local. Text otherwise unchanged.
`);
  console.log(`OWASP: ${count} cheat sheets`);
}

if (source === 'webdev') importWebdev();
else importOwasp();
