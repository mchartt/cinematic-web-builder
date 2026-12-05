#!/usr/bin/env node
// allocate-3d-budget.mjs: chooses one variant per 3D asset so that the page stays within a byte budget
// and the visible quality is as high as possible. It is a multiple-choice knapsack solved exactly by
// dynamic programming (Kochenderfer and Wheeler, Algorithms for Optimization 2e, ch. 22.5 "Dynamic
// Programming", knapsack example). No dependencies.
//
//   node allocate-3d-budget.mjs plan.json [--budget-kb 2500] [--triangles 150000]
//
// plan.json:
// { "budgetKB": 2500, "maxTriangles": 150000,
//   "assets": [
//     { "id": "hero-vase", "weight": 5,            <- how much this asset matters on the page (1-5)
//       "variants": [ { "label": "2k", "kb": 1900, "triangles": 60000, "quality": 1.0 },
//                     { "label": "1k", "kb": 700,  "triangles": 20000, "quality": 0.8 },
//                     { "label": "poster", "kb": 90, "triangles": 0, "quality": 0.35 } ] } ] }
//
// quality is 0-1 on the same scale for every asset (for example SSIM of a render of the variant
// against the 4K source render, or a reviewer's score). Value = weight × quality.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Exact multiple-choice knapsack over a byte budget (in units of `step` KB), with an optional
 * triangle cap checked on the chosen set. best[c] = best value with capacity c.
 * Time O(assets × variants × capacity); capacity = budgetKB / step.
 */
export function allocate(assets, budgetKB, { step = 10, maxTriangles = Infinity } = {}) {
  const cap = Math.floor(budgetKB / step);
  const NONE = -Infinity;
  // best[c] = { value, picks[], triangles } using at most c units
  let best = Array.from({ length: cap + 1 }, () => ({ value: 0, picks: [], triangles: 0 }));
  for (const asset of assets) {
    const next = Array.from({ length: cap + 1 }, () => ({ value: NONE, picks: [], triangles: 0 }));
    for (let c = 0; c <= cap; c++) {
      for (const v of asset.variants) {
        const units = Math.ceil(v.kb / step);
        if (units > c) continue;
        const prev = best[c - units];
        if (prev.value === NONE) continue;
        const triangles = prev.triangles + (v.triangles ?? 0);
        if (triangles > maxTriangles) continue;
        const value = prev.value + (asset.weight ?? 1) * v.quality;
        if (value > next[c].value) next[c] = { value, picks: [...prev.picks, { id: asset.id, ...v }], triangles };
      }
      if (c > 0 && next[c - 1].value > next[c].value) next[c] = next[c - 1];
    }
    best = next;
  }
  const result = best[cap];
  if (result.value === NONE) return null;
  return { ...result, kb: result.picks.reduce((n, p) => n + p.kb, 0) };
}

function main(argv) {
  const file = argv.find((a) => !a.startsWith('--'));
  const opt = (name) => { const i = argv.indexOf(name); return i >= 0 ? Number(argv[i + 1]) : undefined; };
  if (!file || !fs.existsSync(file)) {
    console.error('usage: node allocate-3d-budget.mjs <plan.json> [--budget-kb N] [--triangles N]');
    return 2;
  }
  const plan = JSON.parse(fs.readFileSync(file, 'utf8'));
  const budgetKB = opt('--budget-kb') ?? plan.budgetKB;
  const maxTriangles = opt('--triangles') ?? plan.maxTriangles ?? Infinity;
  const result = allocate(plan.assets, budgetKB, { maxTriangles });
  if (!result) {
    console.log(`No combination fits ${budgetKB} KB${Number.isFinite(maxTriangles) ? ` and ${maxTriangles} triangles` : ''}: add a lighter variant (a poster image) or raise the budget.`);
    return 1;
  }
  console.log(`Best choice within ${budgetKB} KB${Number.isFinite(maxTriangles) ? ` and ${maxTriangles.toLocaleString('en')} triangles` : ''}:`);
  for (const p of result.picks) console.log(`  ${p.id.padEnd(20)} ${p.label.padEnd(10)} ${String(p.kb).padStart(6)} KB  ${String(p.triangles ?? 0).padStart(8)} tris  quality ${p.quality}`);
  console.log(`  total ${result.kb} KB, ${result.triangles.toLocaleString('en')} triangles, value ${result.value.toFixed(2)}`);
  return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) process.exitCode = main(process.argv.slice(2));
