#!/usr/bin/env node
// Code quality metrics for a site: makes software-engineering principles (cohesion, coupling,
// complexity) measurable instead of opinions. Used by engineering-reviewer and the verify skill.
//
// Usage:   node code-metrics.mjs <source folder> [--json report.json]
// Example: node code-metrics.mjs site/src --json docs/metrics.json
//
// For each file (.astro .tsx .jsx .ts .js .mjs .vue .svelte) it measures:
//   lines                  non-empty code lines
//   complexity             cyclomatic complexity of the file (1 + decision points), informative
//   maxFunctionComplexity  complexity of the most complex function (McCabe threshold: 10)
//   longestFunction        lines of the longest function (brace-based estimate)
//   props                  properties declared in the Props interface (components)
//   fanOut                 local modules imported (outgoing coupling, CBO)
//   fanIn                  files importing this one (influence: what breaks if you change it)
// and reports what exceeds the thresholds of shared/code-standards.md.
//
// Exit codes: 0 no threshold exceeded, 2 findings to evaluate (not errors: a person or the
// reviewer judges them), 1 usage error.

import fs from 'node:fs';
import path from 'node:path';

const EXTENSIONS = new Set(['.astro', '.tsx', '.jsx', '.ts', '.js', '.mjs', '.vue', '.svelte']);
const IGNORED_DIRECTORIES = new Set(['node_modules', 'dist', '.astro', '.next', 'public', '.git']);
// Thresholds: lines and functions from code-standards.md §3; complexity 10 is McCabe's classic
// threshold; 7 props as a reader's memory limit; fan-out 7 beyond which a module depends on too much.
const THRESHOLDS = { lines: 300, maxFunctionComplexity: 10, longestFunction: 40, props: 7, fanOut: 7 };
const DECISION_POINTS = /\b(if|for|while|case|catch)\b|&&|\|\||\?\?|\?(?!\.)/g;

const [sourceDirectory, ...rest] = process.argv.slice(2);
if (!sourceDirectory || !fs.existsSync(sourceDirectory)) {
  console.error('Usage: node code-metrics.mjs <source folder> [--json report.json]');
  process.exit(1);
}
const jsonIndex = rest.indexOf('--json');
const jsonOutput = jsonIndex >= 0 ? rest[jsonIndex + 1] : null;

const files = listFiles(path.resolve(sourceDirectory));
const metrics = files.map((file) => measure(file));
computeFanIn(metrics);

const findings = [];
for (const metric of metrics) {
  for (const [key, limit] of Object.entries(THRESHOLDS)) {
    if (metric[key] > limit) findings.push({ file: metric.file, metric: key, value: metric[key], threshold: limit });
  }
}

printTable(metrics, findings);
if (jsonOutput) {
  fs.writeFileSync(jsonOutput, JSON.stringify({ date: new Date().toISOString(), thresholds: THRESHOLDS, files: metrics, findings }, null, 2));
  console.log(`\nReport written to ${jsonOutput}`);
}
process.exit(findings.length ? 2 : 0);

function listFiles(directory) {
  const result = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (IGNORED_DIRECTORIES.has(entry.name)) continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) result.push(...listFiles(fullPath));
    else if (EXTENSIONS.has(path.extname(entry.name))) result.push(fullPath);
  }
  return result;
}

function measure(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const code = stripCommentsAndStrings(scriptPart(raw, file));
  const lines = raw.split('\n').filter((line) => line.trim()).length;
  return {
    file: path.relative(process.cwd(), file),
    absolute: file,
    lines: lines,
    complexity: 1 + (code.match(DECISION_POINTS) ?? []).length,
    ...functionMetrics(code),
    props: countProps(code),
    imports: localImports(raw, file),
    fanOut: 0,
    fanIn: 0,
  };
}

// In .astro/.vue/.svelte components only the logic part counts, not the markup.
function scriptPart(text, file) {
  const extension = path.extname(file);
  if (extension === '.astro') return (text.match(/^---\n([\s\S]*?)\n---/) ?? [, ''])[1] + scriptBlocks(text);
  if (extension === '.vue' || extension === '.svelte') return scriptBlocks(text);
  return text;
}

function scriptBlocks(text) {
  return [...text.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map((match) => match[1]).join('\n');
}

function stripCommentsAndStrings(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
    .replace(/`(?:\\.|[^`\\])*`/g, '``')
    .replace(/'(?:\\.|[^'\\\n])*'/g, "''")
    .replace(/"(?:\\.|[^"\\\n])*"/g, '""');
}

// Finds every function (by braces) and returns the longest and the most complex.
// Nested functions also count inside their container: a conservative estimate.
function functionMetrics(code) {
  const lines = code.split('\n');
  const starts = /\bfunction\b|=>\s*\{|^\s*(async\s+)?(?!if\b|for\b|while\b|switch\b|catch\b)[a-zA-Z_$][\w$]*\s*\([^)]*\)\s*\{/;
  let longestFunction = 0;
  let maxFunctionComplexity = 0;
  for (let index = 0; index < lines.length; index += 1) {
    if (!starts.test(lines[index])) continue;
    let depth = 0;
    let opened = false;
    for (let end = index; end < lines.length; end += 1) {
      for (const character of lines[end]) {
        if (character === '{') { depth += 1; opened = true; }
        if (character === '}') depth -= 1;
      }
      if (opened && depth <= 0) {
        const body = lines.slice(index, end + 1).join('\n');
        longestFunction = Math.max(longestFunction, end - index + 1);
        maxFunctionComplexity = Math.max(maxFunctionComplexity, 1 + (body.match(DECISION_POINTS) ?? []).length);
        break;
      }
    }
  }
  return { longestFunction, maxFunctionComplexity };
}

function countProps(code) {
  const block = code.match(/(?:interface|type)\s+Props\s*=?\s*\{([\s\S]*?)\n\}/);
  if (!block) return 0;
  return block[1].split('\n').filter((line) => /^\s*[\w$]+\??\s*:/.test(line)).length;
}

function localImports(text, file) {
  const targets = [];
  for (const match of text.matchAll(/\bimport\s[^'"]*['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)/g)) {
    const specifier = match[1] ?? match[2];
    if (specifier.startsWith('.')) targets.push(path.resolve(path.dirname(file), specifier));
    else if (/^[@~]\//.test(specifier)) targets.push(specifier.slice(2)); // src alias: compare by name
  }
  return targets;
}

function computeFanIn(allMetrics) {
  for (const metric of allMetrics) {
    metric.fanOut = metric.imports.length;
    for (const target of metric.imports) {
      const imported = allMetrics.find((candidate) => {
        const withoutExtension = candidate.absolute.replace(/\.[^.]+$/, '');
        return candidate.absolute === target || withoutExtension === target || withoutExtension === `${target}/index` || withoutExtension.endsWith(`/${target}`);
      });
      if (imported) imported.fanIn += 1;
    }
  }
  for (const metric of allMetrics) { delete metric.imports; delete metric.absolute; }
}

function printTable(allMetrics, allFindings) {
  const header = ['file', 'lines', 'compl.', 'maxFnCompl.', 'longestFn', 'props', 'fanOut', 'fanIn'];
  console.log(header.join('\t'));
  for (const metric of [...allMetrics].sort((a, b) => b.maxFunctionComplexity - a.maxFunctionComplexity)) {
    console.log([metric.file, metric.lines, metric.complexity, metric.maxFunctionComplexity, metric.longestFunction, metric.props, metric.fanOut, metric.fanIn].join('\t'));
  }
  console.log(`\n${allMetrics.length} files measured, ${allFindings.length} findings.`);
  for (const finding of allFindings) {
    console.log(`- ${finding.file}: ${finding.metric} ${finding.value} (threshold ${finding.threshold})`);
  }
}
