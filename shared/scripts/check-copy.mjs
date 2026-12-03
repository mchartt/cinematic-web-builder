#!/usr/bin/env node
// check-copy.mjs: checks the copy of published HTML pages before going online.
// No model, no network, no cost.
//
// Usage:
//   node check-copy.mjs [--profile film] <file.html | folder> [more...]
//   node check-copy.mjs --profile film site/dist
//   (v2 option --profilo still works)
//
// What it checks:
//   - rules in rules/general.json (always) and rules/<profile>.json (if given), on the text
//     visitors really read: no code, no styles, no technical attributes (e.g. the "placeholder"
//     of an email field is legitimate);
//   - alternative texts (alt, aria-label, title) with the general rules only;
//   - a possibly hand-drawn logo where the real one should be (warning);
//   - (film profile) a film frame reused as a static image below the film.
//
// Adding a rule means adding a line to a JSON file: the code does not change (open/closed).
//
// Exit codes: 0 = clean, 1 = defects to fix, 2 = warnings to look at,
//             3 = wrong usage or unreadable file.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RULES_DIRECTORY = path.join(path.dirname(fileURLToPath(import.meta.url)), 'rules');
const ALWAYS_APPLIED_PROFILE = 'general';

// An <img> pointing to a file like frames/f_0123.jpg is a film frame.
const REUSED_FILM_FRAME = /<img[^>]+src="[^"]*(frames?|fotogrammi)\/f?_?\d{3,5}\.(jpe?g|png|webp|avif)"/i;

// An <svg> near words like "logo" or "brand" with very few simple shapes is probably a
// hand-drawn logo instead of the real one. A hint, not a certainty: warning.
const BRAND_CONTEXT = /logo|brand|marchio/i;
const BRAND_CONTEXT_CHARACTERS_BEFORE_SVG = 300;
const MAX_SHAPES_IN_HAND_DRAWN_LOGO = 2;
const MAX_PATH_DATA_LENGTH_IN_HAND_DRAWN_LOGO = 120;

function parseArguments(argv) {
  const options = { profile: null, inputs: [] };
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === '--profile' || argv[index] === '--profilo') options.profile = argv[++index];
    else options.inputs.push(argv[index]);
  }
  return options;
}

function loadRules(profileName) {
  const filePath = path.join(RULES_DIRECTORY, `${profileName}.json`);
  if (!fs.existsSync(filePath)) {
    const available = fs.readdirSync(RULES_DIRECTORY).map((name) => name.replace('.json', ''));
    throw new Error(`Unknown profile "${profileName}". Available: ${available.join(', ')}`);
  }
  const { rules } = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  return rules.map((rule) => ({ ...rule, profile: profileName, regex: new RegExp(rule.pattern, rule.flags) }));
}

function collectHtmlFiles(inputPath) {
  const stats = fs.statSync(inputPath);
  if (stats.isFile()) return inputPath.endsWith('.html') ? [inputPath] : [];
  return fs.readdirSync(inputPath, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) return [];
    return collectHtmlFiles(path.join(inputPath, entry.name));
  });
}

const HTML_ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&apos;': "'", '&nbsp;': ' ' };
function decodeEntities(text) {
  return text
    .replace(/&(amp|lt|gt|quot|#39|apos|nbsp);/g, (entity) => HTML_ENTITIES[entity])
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)));
}

/** The text visitors read: without scripts, styles, comments or any tag. */
function extractVisibleText(html) {
  const withoutCode = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<template[\s\S]*?<\/template>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  // Every tag becomes a newline, so reported lines stay close to the original.
  return decodeEntities(withoutCode.replace(/<[^>]+>/g, '\n')).replace(/[ \t]+/g, ' ');
}

/** Alternative texts read by screen readers or shown on hover. */
function extractAlternativeTexts(html) {
  const texts = [];
  for (const match of html.matchAll(/\b(alt|aria-label|title)\s*=\s*"([^"]*)"/gi)) {
    texts.push({ attribute: match[1].toLowerCase(), text: decodeEntities(match[2]) });
  }
  return texts;
}

function findRuleViolations(text, rules, locationLabel) {
  const violations = [];
  for (const rule of rules) {
    const match = rule.regex.exec(text);
    if (!match) continue;
    const excerpt = text.slice(Math.max(0, match.index - 50), match.index + match[0].length + 50)
      .replace(/\s+/g, ' ').trim();
    violations.push({ severity: rule.severity, ruleId: rule.id, reason: rule.reason, fix: rule.fix,
      where: locationLabel, excerpt });
  }
  return violations;
}

function findHandDrawnLogos(html) {
  const warnings = [];
  for (const match of html.matchAll(/<svg\b([^>]*)>([\s\S]*?)<\/svg>/gi)) {
    const contextBefore = html.slice(Math.max(0, match.index - BRAND_CONTEXT_CHARACTERS_BEFORE_SVG), match.index);
    const ownAttributes = match[1];
    const lastOpeningTagBefore = contextBefore.slice(contextBefore.lastIndexOf('<'));
    if (!BRAND_CONTEXT.test(ownAttributes) && !BRAND_CONTEXT.test(lastOpeningTagBefore)) continue;

    const body = match[2];
    const shapeCount = (body.match(/<(circle|rect|polygon|ellipse|line|path)\b/gi) ?? []).length;
    const pathDataLength = [...body.matchAll(/\bd="([^"]*)"/g)].reduce((total, pathMatch) => total + pathMatch[1].length, 0);
    const containsText = /<text\b/i.test(body);
    if (!containsText && shapeCount <= MAX_SHAPES_IN_HAND_DRAWN_LOGO && pathDataLength <= MAX_PATH_DATA_LENGTH_IN_HAND_DRAWN_LOGO) {
      warnings.push({ severity: 'warning', ruleId: 'hand-drawn-logo',
        reason: `SVG with ${shapeCount} simple shapes in a "logo/brand" context: it may replace the real logo`,
        fix: 'Use the logo file provided by the person; if the logo really is that simple, ignore the warning',
        where: 'page structure', excerpt: match[0].slice(0, 100) });
    }
  }
  return warnings;
}

function checkFile(filePath, pageRules, alternativeTextRules, profile) {
  const html = fs.readFileSync(filePath, 'utf8');
  const problems = [...findRuleViolations(extractVisibleText(html), pageRules, 'visible text')];

  for (const { attribute, text } of extractAlternativeTexts(html)) {
    problems.push(...findRuleViolations(text, alternativeTextRules, `attribute ${attribute}`));
  }
  problems.push(...findHandDrawnLogos(html));

  if (profile === 'film') {
    const reusedFrame = REUSED_FILM_FRAME.exec(html);
    if (reusedFrame) {
      problems.push({ severity: 'error', ruleId: 'reused-film-frame',
        reason: 'A film frame is reused as a static image: visitors see the same scene twice and the ending loses power',
        fix: 'Use a different asset for sections below the film', where: 'page structure',
        excerpt: reusedFrame[0].slice(0, 100) });
    }
  }
  return problems;
}

function main() {
  const options = parseArguments(process.argv.slice(2));
  if (options.inputs.length === 0) {
    console.error('Usage: node check-copy.mjs [--profile film] <file.html | folder> [more...]');
    process.exit(3);
  }

  let pageRules;
  let alternativeTextRules;
  try {
    alternativeTextRules = loadRules(ALWAYS_APPLIED_PROFILE);
    pageRules = options.profile ? [...alternativeTextRules, ...loadRules(options.profile)] : alternativeTextRules;
  } catch (error) {
    console.error(error.message);
    process.exit(3);
  }

  const files = [];
  for (const input of options.inputs) {
    if (!fs.existsSync(input)) { console.error(`Not found: ${input}`); process.exit(3); }
    files.push(...collectHtmlFiles(input));
  }
  if (files.length === 0) { console.error('No .html files to check.'); process.exit(3); }

  let errorCount = 0;
  let warningCount = 0;
  for (const filePath of files) {
    const problems = checkFile(filePath, pageRules, alternativeTextRules, options.profile);
    if (problems.length === 0) { console.log(`OK     ${filePath}`); continue; }
    console.log(`REVIEW  ${filePath}`);
    for (const problem of problems) {
      const label = problem.severity === 'error' ? 'ERROR' : 'WARNING';
      if (problem.severity === 'error') errorCount += 1; else warningCount += 1;
      console.log(`  ${label} [${problem.ruleId}] ${problem.where}: ${problem.reason}`);
      console.log(`         "...${problem.excerpt}..."`);
      console.log(`         How to fix: ${problem.fix}`);
    }
  }

  console.log(`\nResult: ${files.length} files, ${errorCount} errors, ${warningCount} warnings.`);
  if (errorCount > 0) {
    console.log('Fix the copy, not the rules: a wrong rule is reported and discussed.');
    process.exit(1);
  }
  process.exit(warningCount > 0 ? 2 : 0);
}

main();
