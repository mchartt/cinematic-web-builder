#!/usr/bin/env node
// build-private-library.mjs: turns your own books (Markdown or plain text) into chapter files in
// private/library/<book>/, which `node knowledge/kb.mjs search "..." --tier private` can search.
//
// Usage:
//   node scripts/build-private-library.mjs <folder with .md/.txt files> [--min-words 1500] [--max-words 6000]
//
// private/library/ is in .gitignore: it is for your own copies on your own computer. Do not commit
// it or push it to any repository, public or private: full books are copyrighted.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT = path.join(here, '..', 'private', 'library');

const countWords = (text) => text.split(/\s+/).filter(Boolean).length;

/** Splits a book on "## " headings; the text before the first one is the opening part.
 *  Consecutive chapters shorter than minWords are merged until a part reaches maxWords. */
export function splitBook(text, { minWords = 1500, maxWords = 6000 } = {}) {
  const lines = text.split(/\r?\n/);
  const chapters = [];
  let current = { title: (lines.find((l) => l.startsWith('# ')) ?? '# Opening').slice(2).trim(), lines: [] };
  for (const line of lines) {
    if (line.startsWith('## ')) {
      chapters.push(current);
      current = { title: line.slice(3).trim(), lines: [] };
    }
    current.lines.push(line);
  }
  chapters.push(current);

  const parts = [];
  let group = [];
  const flush = () => {
    if (!group.length) return;
    const title = group.length === 1 ? group[0].title : `${group[0].title} – ${group.at(-1).title}`;
    parts.push({ title, body: group.map((c) => c.lines.join('\n')).join('\n') });
    group = [];
  };
  for (const chapter of chapters.filter((c) => c.lines.join('').trim())) {
    const words = countWords(chapter.lines.join('\n'));
    const groupWords = group.reduce((n, c) => n + countWords(c.lines.join('\n')), 0);
    if (group.length && (words >= minWords || groupWords + words > maxWords)) flush();
    group.push(chapter);
    if (words >= minWords) flush();
  }
  flush();
  return parts;
}

const slug = (s) => s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').slice(0, 60) || 'part';

function main(argv) {
  const input = argv.find((a) => !a.startsWith('--'));
  const option = (name, fallback) => { const i = argv.indexOf(name); return i >= 0 ? Number(argv[i + 1]) : fallback; };
  if (!input || !fs.existsSync(input)) {
    console.error('usage: node scripts/build-private-library.mjs <folder with .md/.txt files> [--min-words N] [--max-words N]');
    return 1;
  }
  const settings = { minWords: option('--min-words', 1500), maxWords: option('--max-words', 6000) };
  const books = fs.readdirSync(input).filter((f) => /\.(md|txt)$/i.test(f));
  for (const file of books) {
    const name = slug(path.parse(file).name);
    const folder = path.join(OUTPUT, name);
    fs.rmSync(folder, { recursive: true, force: true });
    fs.mkdirSync(folder, { recursive: true });
    const parts = splitBook(fs.readFileSync(path.join(input, file), 'utf8'), settings);
    parts.forEach((part, i) => {
      const number = String(i + 1).padStart(2, '0');
      const header = `---\ntitle: "${part.title.replace(/"/g, "'")}"\nbook: ${name}\npart: ${i + 1}/${parts.length}\ntier: private\n---\n\n`;
      fs.writeFileSync(path.join(folder, `${number}-${slug(part.title)}.md`), header + part.body.trim() + '\n');
    });
    console.log(`${name}: ${parts.length} files`);
  }
  console.log(`done: ${books.length} books in ${path.relative(process.cwd(), OUTPUT)} (local only, gitignored)`);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)));
