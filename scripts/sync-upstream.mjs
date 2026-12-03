#!/usr/bin/env node
// Re-imports a vendored upstream skill into skills/<name>/ at a given ref.
// Usage: node scripts/sync-upstream.mjs cinematic-ui v2.12.0
// Keeps local files UPSTREAM.md; you must re-apply the "Inside cinematic-web-builder" section.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const SOURCES = {
  'cinematic-ui': {
    url: 'https://github.com/akseolabs-seo/cinematic-ui.git',
    include: ['SKILL.md', 'LICENSE', 'CHANGELOG.md', 'references', 'kit', 'scripts'],
  },
};

const [name, ref] = process.argv.slice(2);
const source = SOURCES[name];
if (!source || !ref) {
  console.error(`usage: node scripts/sync-upstream.mjs <${Object.keys(SOURCES).join('|')}> <tag-or-commit>`);
  process.exit(2);
}
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cwb-sync-'));
execFileSync('git', ['clone', '--quiet', source.url, tmp], { stdio: 'inherit' });
execFileSync('git', ['-C', tmp, 'checkout', '--quiet', ref], { stdio: 'inherit' });
const target = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..', 'skills', name);
for (const item of source.include) {
  fs.rmSync(path.join(target, item), { recursive: true, force: true });
  fs.cpSync(path.join(tmp, item), path.join(target, item), { recursive: true });
}
const sha = execFileSync('git', ['-C', tmp, 'rev-parse', 'HEAD']).toString().trim();
console.log(`Imported ${name} at ${ref} (${sha}). Next: git diff skills/${name}, re-apply local section, update UPSTREAM.md.`);
