// facets.mjs: splits a request into facets (3D, motion, e-commerce, legal, content, performance...) with
// plain rules, no model call, so the hook can fetch one note per facet instead of letting the loudest
// words take every slot. Used by prompt-boost.mjs; pure functions, tested in tests/facets.test.mjs.

/** Each facet: words that reveal it (Italian and English), the knowledge areas that answer it, and a
 *  default note used when the search finds nothing in those areas. Order here is only a tie-break:
 *  facets are ranked by where the request first mentions them. */
export const FACETS = [
  { id: '3d', re: /\b(3d|three\.?js|webgl|blender|glb|gltf|r3f|modell[oi] 3d|shader)\b/gi,
    areas: ['topics/3d/'], note: 'topics/3d/when-to-use-3d.md' },
  { id: 'motion', re: /\b(animazion[ei]|animat[oaie]\w*|animation\w*|motion|scroll\w*|gsap|parallax|intro|transizion[ei]|transitions?)\b/gi,
    areas: ['topics/motion/', 'topics/typography/expressive'], note: 'topics/motion/motion-principles.md' },
  { id: 'ecommerce', re: /\b(e-?commerce|shop|negozio online|carrello|cart|checkout|prodott[oi]|products?|prezz[oi]|pric(e|es|ing)|spedizion[ei]|shipping)\b/gi,
    areas: ['topics/patterns/ecommerce', 'topics/site-types/ecommerce'], note: 'topics/patterns/ecommerce-product-page.md' },
  { id: 'legal', always: true, re: /\b(privacy|cookies?|gdpr|p\.? ?iva|partita iva|vat|termini|terms|resi|returns|recesso|note legali|legal\w*|impressum)\b/gi,
    areas: ['topics/security/privacy', 'topics/accessibility/eu-'], note: 'topics/security/privacy-gdpr-cookies.md' },
  { id: 'content', re: /\b(copy|copywriting|contenut[oi]|content|microcopy|tono di voce|tone of voice|recension[ei]|reviews?|testimonian\w*|storytelling)\b/gi,
    areas: ['topics/ux/specific', 'topics/ux/microcopy', 'topics/seo-content/content'], note: 'topics/ux/specific-content-and-proof.md' },
  { id: 'performance', re: /\b(performance|prestazion[ei]|lent[oa]|slow|veloc[ei]|velocizza\w*|fast(er)?|speed( up)?|lcp|cls|inp|core web vitals|peso|pesante|heavy|lighthouse|caricamento|loading)\b/gi,
    areas: ['topics/performance/', 'topics/imagery/image-delivery'], note: 'topics/performance/core-web-vitals.md' },
  { id: 'accessibility', always: true, re: /\b(accessibil\w*|accessible|a11y|wcag|screen ?reader|contrast[oi]?|contrast|tastiera|keyboard|daltonic\w*)\b/gi,
    areas: ['topics/accessibility/'], note: 'topics/accessibility/wcag-2-2-essentials.md' },
  { id: 'visual', re: /\b(palette|colou?rs?|colou?r[ei]|font|tipografi\w*|typograph\w*|stile|style|layout|griglia|grid|brand|logo|dark mode|tema scuro|look)\b/gi,
    areas: ['topics/color/', 'topics/typography/', 'topics/visual-foundations/', 'topics/design-systems/'], note: 'topics/visual-foundations/concept-driven-design.md' },
  { id: 'seo', re: /\b(seo|posizionament\w*|ranking|keywords?|parole chiave|meta tags?|sitemap)\b/gi,
    areas: ['topics/seo-content/'], note: 'topics/seo-content/seo-fundamentals.md' },
  { id: 'deploy', re: /\b(deploy\w*|hosting|dominio|domain|dns|vercel|netlify|cloudflare|(metti|mettere|mettilo|andare|go) online|go live)\b/gi,
    areas: ['topics/operations/hosting'], note: 'topics/operations/hosting-domains-deploy.md' },
  { id: 'security', re: /\b(sicurezza|security|login|password|autenticazion\w*|auth\w*|csp|xss|spam|attacc\w*)\b/gi,
    areas: ['topics/security/', 'topics/backend-data/auth'], note: 'topics/security/security-headers-and-csp.md' },
  { id: 'forms', re: /\b(form|modul[oi] (di )?contatt\w*|prenotazion[ei]|booking|newsletter|iscrizion[ei]|sign-?up)\b/gi,
    areas: ['topics/ux/forms', 'topics/security/forms'], note: 'topics/ux/forms-design.md' },
];

export const MAX_FACETS = 5;
const MAX_TEXT = 2000; // characters of prose looked at; the rest of a long paste adds noise, not facets

/** Prose only: drops fenced code, code-looking lines, data URIs and long unbroken tokens (base64,
 *  hashes, minified code), then keeps the first MAX_TEXT characters. A pasted component full of
 *  `motion` and `scroll` identifiers must not read as a motion request. */
export function cleanPrompt(prompt) {
  if (!prompt) return '';
  let t = String(prompt).replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  t = t.replace(/```[\s\S]*?(```|$)/g, ' ').replace(/~~~[\s\S]*?(~~~|$)/g, ' ');
  t = t.replace(/data:[\w/+.-]+;base64,[A-Za-z0-9+/=]+/g, ' ');
  const CODE = /^\s*(import |export |const |let |var |function |class |return |if \(|for \(|<\/?[a-zA-Z][\w-]*[\s>/]|[{}()[\];]|\/\/|\/\*|#include|def |@media|\.[\w-]+\s*\{|[\w-]+:\s*[^\s].*;\s*$)/;
  t = t.split('\n').filter((line) => !CODE.test(line)).join('\n');
  t = t.replace(/\S{60,}/g, ' ');
  return t.replace(/[ \t]+/g, ' ').trim().slice(0, MAX_TEXT);
}

/** True when the words just before a match negate it: "senza 3D", "no animations", "non voglio lo scroll". */
const NEGATION = /\b(senza|no|niente|nessun[ao]?|non (voglio|serve|servono|mettere|usare)|evita(re)?|togli|elimina|without|avoid|don'?t (want|use|need|add)|remove|drop)\b[^.,;:!?\n]{0,24}$/i;
function negated(text, index) { return NEGATION.test(text.slice(Math.max(0, index - 40), index)); }

/** The facets of a request, first mentioned first, at most MAX_FACETS (legal and accessibility always kept). A facet only negated is in
 *  `excluded`; one both asked for and negated ("senza 3D... ma con three.js") is in `conflicts`,
 *  so the brief can tell Claude to ask instead of guessing. */
export function detectFacets(prompt) {
  const text = cleanPrompt(prompt);
  const found = [];
  const excluded = [];
  const conflicts = [];
  for (const facet of FACETS) {
    let first = -1, yes = 0, no = 0, clause = '';
    for (const m of text.matchAll(facet.re)) {
      if (negated(text, m.index)) { no++; continue; }
      yes++;
      if (first < 0) { first = m.index; clause = clauseAround(text, m.index); }
    }
    if (yes && no) conflicts.push(facet.id);
    if (yes) found.push({ ...facet, index: first, clause });
    else if (no) excluded.push(facet.id);
  }
  found.sort((a, b) => a.index - b.index);
  // Legal and accessibility are never cut by the cap: forgetting them costs fines, not taste.
  const must = found.filter((f) => f.always);
  const rest = found.filter((f) => !f.always);
  const kept = new Set([...must, ...rest.slice(0, Math.max(0, MAX_FACETS - must.length))]);
  return { facets: found.filter((f) => kept.has(f)), dropped: found.filter((f) => !kept.has(f)).map((f) => f.id), excluded, conflicts, text };
}

/** The sentence around a mention: the search query for that facet, so "hero 3D in ottone" searches
 *  for brass in the 3D notes and not for the whole brief. */
function clauseAround(text, index) {
  const start = Math.max(text.lastIndexOf('.', index), text.lastIndexOf('\n', index), text.lastIndexOf(';', index)) + 1;
  const ends = ['.', '\n', ';'].map((c) => text.indexOf(c, index)).filter((i) => i >= 0);
  const end = ends.length ? Math.min(...ends) : text.length;
  return text.slice(start, end).trim().slice(0, 300);
}

/** Best note for a facet: the highest search hit inside the facet's areas that is not taken yet,
 *  else the facet's default note when it is not taken either. */
export function noteForFacet(facet, searchFn, taken) {
  const hits = searchFn(`${facet.clause} ${facet.id}`, { top: 20, tier: 'topics' });
  const inArea = hits.find((h) => facet.areas.some((a) => h.file.startsWith(a)) && !taken.has(h.file));
  if (inArea) return { file: inArea.file, headings: hits.filter((h) => h.file === inArea.file && h.line > 1).map((h) => h.heading) };
  return taken.has(facet.note) ? null : { file: facet.note, headings: [] };
}

/** Characters per note so the whole brief fits: the budget split evenly, never under `min`
 *  (a digest shorter than that is useless) and never over `max`. Notes that do not fit at `min`
 *  are dropped from the end, which holds the lowest-priority ones. */
export function sliceBudget(count, available, { min = 320, max = 950 } = {}) {
  if (count <= 0 || available <= 0) return { per: 0, keep: 0 };
  const keep = Math.min(count, Math.max(1, Math.floor(available / min)));
  return { per: Math.max(min, Math.min(max, Math.floor(available / keep))), keep };
}
