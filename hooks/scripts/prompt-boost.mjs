#!/usr/bin/env node
// prompt-boost.mjs: UserPromptSubmit hook. Before Claude reads a request about a website, it adds a
// short, cited brief: the 2-3 most relevant knowledge notes (their checklist and numbers, not whole
// books), the project's current state from docs/state.md, and the skill that fits the request.
//
// Why: the notes only help when someone searches them. This makes the search happen every time,
// cheaply (BM25 over knowledge/topics, ~0.2 s), so decisions follow the notes instead of defaults.
//
// Stays silent when: CWB_HOOK=off or CWB_BOOST=off; .cwb/hook.json has {"promptBoost": false};
// the prompt is short ("ok", "prova", "sì vai"); nothing in the notes is relevant enough.
// Query decomposition: the request is split into facets (3D, motion, e-commerce, legal, content,
// performance...) by facets.mjs, and each facet gets its own note and an equal slice of the budget, so a
// brief about "a 3D shop with fast pages and GDPR" covers all four instead of four 3D notes.
// Size cap: MAX_CHARS (~1,500 tokens). Each injection is logged to .cwb/boost-log.jsonl in the
// project (or in the working folder when CWB_BOOST=on), so the person can see what was added. Exit code: always 0.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { search } from '../../knowledge/kb.mjs';
import { FACETS, cleanPrompt, detectFacets, noteForFacet, sliceBudget } from './facets.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const KNOWLEDGE = path.join(here, '..', '..', 'knowledge');

export const MAX_CHARS = 6000;
export const MAX_NOTES = 8; // rule notes + up to MAX_FACETS facet notes; the budget decides how many survive
export const TOPIC_NOTES = 2; // notes found by search; the rest are chosen by rule (see composeNotes)
export const MIN_WORDS = 4;
const MIN_SCORE = 10; // BM25 score below which a note is noise (measured on tests/fixtures/boost-cases.json)
const RELATIVE = 0.4; // keep notes scoring at least 40% of the best one

/** Skill suggestions, first match wins. Patterns cover Italian and English wordings. */
export const SKILL_RULES = [
  [/\b(3d|three\.?js|webgl|blender|gltf|glb|modell[oi] 3d|r3f|model-viewer)\b/i, 'model-3d'],
  [/\b(scroll[- ]?film|scrollytelling|sito (film|cinematografico)|ripresa continua)\b/i, 'scroll-film'],
  [/\b(deploy|pubblica|metti online|hosting|dominio|dns|vercel|netlify|cloudflare)\b/i, 'deploy'],
  [/\b(palette|colori|font|tipografi|design system|token|mockup|wireframe|direzione artistica)\b/i, 'design'],
  [/\b(verifica|controlla|test|è pronto|accessibilit|lighthouse|axe)\b/i, 'verify'],
  [/\b(sicurezza|security|csp|header|vulnerabil)\b/i, 'secure-site'],
  [/\b(immagin[ei]|foto|logo|favicon|icone|asset)\b/i, 'assets'],
  [/\b(rifai|redesign|ridisegna)\b/i, 'redesign-site'],
  [/\b(aggiungi|cambia|modifica|sistema|correggi)\b.*\b(pagina|sezione|sito|componente)\b/i, 'change-site'],
  [/\b(creami un sito|nuovo sito|crea(re)? (un )?sito|build me a website)\b/i, 'start'],
];

export function suggestSkill(prompt) {
  for (const [pattern, skill] of SKILL_RULES) if (pattern.test(prompt)) return skill;
  return null;
}

/** Too short to say what is wanted. Judged on the prose only, so a pasted blob with "fix this" stays silent. */
export function isTrivial(prompt) {
  return cleanPrompt(prompt).split(/\s+/).filter(Boolean).length < MIN_WORDS;
}

/** Facet that a skill belongs to: when the request refuses the facet ("senza 3D"), the skill is not suggested. */
const SKILL_FACET = { 'model-3d': '3d', 'scroll-film': 'motion', deploy: 'deploy', design: 'visual', 'secure-site': 'security' };

const BULLET = /^\s*([-*]|\d+\.|\|)\s/;

/** Lines worth quoting from each section of a note, keyed by heading: bullets and table rows, or,
 *  in a section written as prose, its first sentences. Title block, code and Sources left out. */
export function noteSections(text) {
  const out = new Map();
  const prose = new Map();
  let heading = null;
  let inCode = false;
  const body = text.replace(/^---\n[\s\S]*?\n---\n/, '');
  for (const line of body.split('\n')) {
    if (heading === null && /^# /.test(line)) { heading = 'Overview'; out.set(heading, []); prose.set(heading, []); continue; }
    if (/^```/.test(line)) { inCode = !inCode; continue; }
    const h = !inCode && line.match(/^## (.+)$/);
    if (h) { heading = h[1].trim(); out.set(heading, []); prose.set(heading, []); continue; }
    if (!heading || inCode || /^sources\b/i.test(heading)) continue;
    const items = out.get(heading);
    // A bullet that wraps continues on indented lines: join them, or the brief quotes half a rule.
    if (/^\s{2,}\S/.test(line) && !BULLET.test(line) && items.length) { items[items.length - 1] += ' ' + line.trim(); continue; }
    if (BULLET.test(line)) items.push(line.trimEnd());
    else if (line.trim() && !line.startsWith('#')) prose.get(heading).push(line.trim());
  }
  for (const [h, lines] of out) if (!lines.length && prose.get(h).length) lines.push(...prose.get(h).slice(0, 3));
  return out;
}

/** The parts of a note that turn into decisions: first the sections the search matched, then
 *  Checklist and Numbers, then whatever bullets the note has. */
export function digest(relativeFile, matchedHeadings = [], maxChars = 950) {
  const file = path.join(KNOWLEDGE, relativeFile);
  if (!fs.existsSync(file)) return null;
  const text = fs.readFileSync(file, 'utf8');
  const title = text.match(/^title:\s*(.+)$/m)?.[1]?.trim() ?? path.basename(file, '.md');
  const sections = noteSections(text);
  const order = [...matchedHeadings, ...[...sections.keys()].filter((h) => /^(checklist|numbers|rules)/i.test(h)), ...sections.keys()];
  // A note written as one block (no ## sections) is all "Overview".
  const lines = [];
  const used = new Set();
  for (const h of order) {
    if (used.has(h) || !sections.has(h)) continue;
    used.add(h);
    for (const l of sections.get(h).slice(0, 5)) lines.push(l);
    if (lines.join('\n').length > maxChars) break;
  }
  let body = lines.join('\n');
  if (body.length > maxChars) body = body.slice(0, maxChars).replace(/\n[^\n]*$/, '') + '\n…';
  return { title, file: `knowledge/${relativeFile}`, body };
}

/** Words that say how to deliver, not what the site is about. Left in, they outweigh the topic:
 *  "pronta da pubblicare" pulls in the deploy note, "senza framework" the stack note. */
export const FILLER = [
  /\b(crea|crei|creare|fai|fammi|costruisci|build|make|create)\b[^.,;]*?\b(in questa cartella|in this folder)\b/gi,
  /\bin questa cartella\b|\bin this folder\b/gi,
  /\b(pront[oa]|ready)\s+(da|per|to)\s+(pubblicare|publish|essere pubblicat[oa])\b/gi,
  /\(?\b(index\.html|styles?\.css|script\.js)\b[^)]*\)?/gi,
  /\b(html,?\s*)?css e js( senza framework)?\b|\bsenza framework\b|\bno framework\b|\bvanilla( js)?\b/gi,
  /\btest[io] in (italiano|inglese)\b|\bcopy in (italian|english)\b/gi,
];

export function topicOf(prompt) {
  let t = prompt;
  for (const re of FILLER) t = t.replace(re, ' ');
  return t.replace(/\s+/g, ' ').trim();
}

/** The entry note of the skill's subject, always included when that skill is suggested: it holds
 *  the decision rules ("is 3D worth it", "which host") that the rest of the area builds on. */
export const SKILL_ENTRY_NOTE = {
  'model-3d': 'topics/3d/when-to-use-3d.md',
  'scroll-film': 'topics/motion/scroll-storytelling.md',
  deploy: 'topics/operations/hosting-domains-deploy.md',
  verify: 'topics/accessibility/wcag-2-2-essentials.md',
  'secure-site': 'topics/security/security-headers-and-csp.md',
  design: 'topics/color/color-theory-and-palettes.md',
};

/** Site type named in the request → its note in topics/site-types. */
export const SITE_TYPE_RULES = [
  [/\b(e-?commerce|negozio online|shop online|online shop|pagina prodotto|scheda prodotto|carrello|product page)\b/i, 'topics/site-types/ecommerce-store.md'],
  [/\b(portfolio|fotograf[oa]|architett[oa] |illustrat|designer freelance|case stud)/i, 'topics/site-types/portfolio.md'],
  [/\b(landing|pagina singola|una sola pagina|one[- ]page|lancio|lista d'attesa|waiting list)\b/i, 'topics/site-types/landing-page.md'],
  [/\b(ristorante|bar|palestra|salone|parrucchier|studio (medico|legale|dentistico)|negozio|bottega|laboratorio|local business|restaurant|gym)\b/i, 'topics/site-types/local-business.md'],
];

/** Requests that build or ship a page get the launch note: completeness is what fast builds skip. */
export const BUILD_INTENT = /\b(crea|creami|costruisci|realizza|fai|fammi|build|create|make)\b[^.]{0,80}\b(sito|pagina|landing|portfolio|negozio|e-?commerce|shop|site|page|store|home)\b|\b(pubblica|pubblicare|publish|metti online|go live|pront[oa] da pubblicare)\b/i;

/** Which senior-judgment note fits the request; design is the default for page work. */
export function expertNote(prompt) {
  if (/\b(stack|framework|architettur|backend|database|api|performance|prestazion|lento|veloce|codice|code|deploy|sicurezza|security|astro|next\.?js|react)\b/i.test(prompt)) return 'topics/expert/senior-engineering-judgment.md';
  if (/\b(form|modulo|checkout|carrello|prenotazion|booking|conversion|conversioni|percorso|journey|navigazione|onboarding)\b/i.test(prompt)) return 'topics/expert/senior-ux-judgment.md';
  return 'topics/expert/senior-design-judgment.md';
}

/** Best notes for the prompt, one per file, in priority order:
 *   1. the suggested skill's entry note;  2. the site type's note;
 *   3. one note per facet, first mentioned first (each searched with its own clause, inside its areas,
 *      skipping notes already taken, so two facets never spend two slots on one note);
 *   4. with no facet, the best search hit instead;  5. one senior-judgment note;
 *   6. the launch note when the request builds or publishes;  7. more search hits up to TOPIC_NOTES.
 *  Search alone picks what the words match; the rules add what an expert would check anyway. */
export function relevantNotes(prompt, { top = MAX_NOTES, searchFn = search, skill = null, decomposition = detectFacets(prompt) } = {}) {
  const clean = decomposition.text ?? cleanPrompt(prompt);
  const topic = topicOf(clean);
  const hits = searchFn(topic, { top: 12, tier: 'topics' });
  const strong = hits.length > 0 && hits[0].score >= MIN_SCORE;
  const facets = decomposition.facets;
  if (!strong && !facets.length) return [];
  const byFile = new Map();
  const add = (file, headings = []) => {
    if (!file || byFile.size >= top || !fs.existsSync(path.join(KNOWLEDGE, file))) return;
    if (byFile.has(file)) byFile.get(file).push(...headings); else byFile.set(file, [...headings]);
  };
  add(SKILL_ENTRY_NOTE[skill]);
  for (const [re, file] of SITE_TYPE_RULES) if (re.test(topic)) { add(file); break; }
  for (const facet of facets) {
    const note = noteForFacet(facet, searchFn, new Set(byFile.keys()));
    if (note) add(note.file, note.headings);
  }
  const floor = Math.max(MIN_SCORE, (hits[0]?.score ?? 0) * RELATIVE);
  // A facet the request refuses ("senza 3D") must not come back through plain search either.
  const refused = FACETS.filter((f) => decomposition.excluded.includes(f.id)).flatMap((f) => f.areas);
  const topicHits = strong ? hits.filter((h) => h.score >= floor && !refused.some((a) => h.file.startsWith(a))).map((h) => h.file).filter((f, i, a) => a.indexOf(f) === i && !byFile.has(f)) : [];
  if (!facets.length) add(topicHits[0]);
  add(expertNote(topic));
  if (BUILD_INTENT.test(clean)) add('topics/operations/launch-readiness.md');
  for (const f of topicHits.slice(facets.length ? 0 : 1, TOPIC_NOTES)) add(f);
  // Matched sections of the chosen notes, best first, even when that section alone scored lower.
  for (const h of hits) if (byFile.has(h.file) && h.line > 1) byFile.get(h.file).push(h.heading);
  return [...byFile].map(([file, headings]) => ({ file, headings: [...new Set(headings)] }));
}

/** Outside a plugin project the hook speaks only when the request is about a website. */
/** "Sul sito di Repubblica dicono che..." mentions a site but is not about building one. */
export const NOT_ABOUT_A_SITE = /\b(sul|nel|dal|dallo|sullo) sito (di|del|della|dello|dei|delle|ufficiale)\b|\b(on|from) (the|their|his|her) (official )?(web)?site\b|\bweb of science\b|\bweb ?app di terze parti\b/i;

export const WEB_TOPIC = /\b(sit[oi]|pagin[ae]|web|landing|hero|homepage|portfolio|e-?commerce|frontend|css|html|astro|next\.?js|react|three\.?js|3d|webgl|design|ux|ui|seo|deploy|scroll|animazion[ei]|font|palette|layout|responsive|lighthouse|core web vitals)\b/i;

function findProjectRoot(start) {
  let dir = path.resolve(start || '.');
  for (;;) {
    if (fs.existsSync(path.join(dir, 'docs', 'state.md')) || fs.existsSync(path.join(dir, 'docs', 'stato.md'))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

function enabled(root) {
  if (process.env.CWB_HOOK === 'off' || process.env.CWB_BOOST === 'off') return false;
  if (!root) return true;
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(root, '.cwb', 'hook.json'), 'utf8'));
    return cfg.promptBoost !== false;
  } catch {
    return true;
  }
}

function projectState(root, maxChars = 900) {
  if (!root) return null;
  const file = ['state.md', 'stato.md'].map((f) => path.join(root, 'docs', f)).find((f) => fs.existsSync(f));
  if (!file) return null;
  const text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim();
  if (!text) return null;
  return text.length > maxChars ? text.slice(0, maxChars).replace(/\n[^\n]*$/, '') + '\n…' : text;
}

/** The context block for a prompt, or null when nothing should be added. */
export function buildContext(prompt, { cwd = process.cwd(), searchFn = search } = {}) {
  if (!prompt || typeof prompt !== 'string' || isTrivial(prompt)) return null;
  const root = findProjectRoot(cwd);
  if (!enabled(root)) return null;
  const decomposition = detectFacets(prompt);
  const clean = decomposition.text;
  if (!root && (!(WEB_TOPIC.test(clean) || BUILD_INTENT.test(clean)) || (NOT_ABOUT_A_SITE.test(clean) && !BUILD_INTENT.test(clean)))) return null;
  let skill = suggestSkill(clean);
  if (skill && decomposition.excluded.includes(SKILL_FACET[skill])) skill = null;
  const chosen = relevantNotes(prompt, { searchFn, skill, decomposition });
  const state = projectState(root);
  if (!chosen.length && !(state && skill)) return null;

  const parts = ['<cwb-brief source="cinematic-web-builder prompt-boost">',
    'Notes from the plugin knowledge base for this request: the matching topics, the site type, senior judgment and launch completeness. Work to the level of a senior designer and engineer: apply them where they fit, open the files for detail, cite them, and never fill gaps with invented facts.',
    'When the notes do not cover something, or a fact may have changed since they were written (laws, prices, deadlines, library versions, browser support), search the web: prefer official and primary sources, check the date, and cite the URL.'];
  const ids = decomposition.facets.map((f) => f.id);
  if (ids.length > 1) parts.push(`Facets of this request: ${ids.join(', ')}. Plan one sub-task per facet and open its note when you reach it.`);
  if (decomposition.dropped.length) parts.push(`Also mentioned, no note attached for lack of space: ${decomposition.dropped.join(', ')} (search: node knowledge/kb.mjs search "<topic>").`);
  if (decomposition.excluded.length) parts.push(`The request rules out: ${decomposition.excluded.join(', ')}. Do not add it.`);
  if (decomposition.conflicts.length) parts.push(`The request both asks for and refuses: ${decomposition.conflicts.join(', ')}. Ask which one holds before building it.`);
  if (skill) parts.push(`Suggested skill: ${skill}`);
  if (state) parts.push(`Project state (docs/state.md, respect decisions already taken):\n${state}`);

  // Budget: what is left after the fixed parts, split evenly across notes; low-priority notes drop first.
  const fixed = parts.join('\n\n').length + '\n</cwb-brief>'.length;
  const { per, keep } = sliceBudget(chosen.length, MAX_CHARS - fixed - chosen.length * 90);
  const notes = chosen.slice(0, keep).map((n) => digest(n.file, n.headings, per)).filter((n) => n && n.body);
  if (!notes.length && !(state && skill)) return null;
  for (const n of notes) parts.push(`### ${n.title} (${n.file})\n${n.body}`);
  parts.push('</cwb-brief>');
  let text = parts.join('\n\n');
  if (text.length > MAX_CHARS) text = text.slice(0, MAX_CHARS - 13) + '\n</cwb-brief>';
  return { text, notes: notes.map((n) => n.file), skill, root, facets: ids };
}

function log(root, prompt, result) {
  if (!root) return;
  try {
    const dir = path.join(root, '.cwb');
    fs.mkdirSync(dir, { recursive: true });
    fs.appendFileSync(path.join(dir, 'boost-log.jsonl'), JSON.stringify({
      at: new Date().toISOString(), prompt: prompt.slice(0, 200), facets: result.facets, notes: result.notes, skill: result.skill, chars: result.text.length,
    }) + '\n');
  } catch { /* logging must never block */ }
}

async function readStdin() {
  let data = '';
  for await (const chunk of process.stdin) data += chunk;
  return data;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  // Fail open: whatever happens, the prompt goes through. A hard stop well inside the 5 s hook timeout.
  setTimeout(() => process.exit(0), 3500).unref();
  (async () => {
    let input = {};
    try { input = JSON.parse((await readStdin()).replace(/^\uFEFF/, '') || '{}'); } catch { return; }
    const prompt = input.prompt ?? '';
    const result = buildContext(prompt, { cwd: input.cwd });
    if (!result) return;
    // Outside a project, log only when the boost was switched on explicitly (A/B runs).
    log(result.root ?? (process.env.CWB_BOOST === 'on' ? (input.cwd || process.cwd()) : null), prompt, result);
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: result.text } }));
  })().catch((error) => {
    process.stderr.write(`prompt-boost: internal error ignored (${error.message})\n`);
    process.exit(0);
  });
}
