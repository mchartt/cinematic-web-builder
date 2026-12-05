#!/usr/bin/env node
// optimize-model.mjs: turns one source GLB (4K textures, full mesh) into web variants, one per device
// tier, each checked against its budget. Run `npm install` once in this folder.
//
//   node optimize-model.mjs source.glb --out public/models/vase [--tiers phone,desktop]
//        [--codec quantize|meshopt|draco] [--textures webp|avif|ktx2] [--quality 82] [--max-triangles N]
//
// Per tier: weld → dedup → prune → textures resized to the tier's max size and re-encoded → mesh
// simplified until it fits the tier's triangle budget (bisection on the simplify ratio, Kochenderfer
// and Wheeler ch. 3.7; the error metric of meshoptimizer keeps silhouettes) → geometry codec.
//
// Codec choice (references/web-pipeline.md, "Compression"):
//   quantize (default)  KHR_mesh_quantization: about 2× smaller geometry, no decoder, no WebAssembly,
//                       so the CSP stays strict. Usually enough for one or two hero objects.
//   meshopt             EXT_meshopt_compression: much smaller, fast WebAssembly decoder (MeshoptDecoder).
//   draco               KHR_draco_mesh_compression: smallest static meshes, slower WebAssembly decoder.
// Textures: webp/avif shrink the download; ktx2 (needs KTX-Software's `ktx` on PATH) shrinks GPU memory
// about 4× and uploads faster. On phones GPU memory is the scarcer resource.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTTextureWebP, EXTTextureAVIF } from '@gltf-transform/extensions';
import { dedup, prune, weld, quantize, simplify, meshopt, draco, textureCompress } from '@gltf-transform/functions';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';
import draco3d from 'draco3dgltf';
import sharp from 'sharp';
import { DEFAULT_BUDGETS, measure, check } from './check-3d-budget.mjs';

const argv = process.argv.slice(2);
const opt = (name, fallback) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : fallback; };
const source = argv.find((a) => a.endsWith('.glb') || a.endsWith('.gltf'));
if (!source || !fs.existsSync(source)) {
  console.error('usage: node optimize-model.mjs <source.glb> --out <folder/name> [--tiers phone,desktop] [--codec quantize|meshopt|draco] [--textures webp|avif|ktx2]');
  process.exit(2);
}
const outBase = opt('--out', path.join(path.dirname(source), path.basename(source, path.extname(source))));
const tiers = opt('--tiers', 'phone,desktop').split(',');
const codec = opt('--codec', 'quantize');
const textures = opt('--textures', 'webp');
const quality = Number(opt('--quality', '82'));
// --max-triangles caps this one object below the tier budget (the tier budget is for the whole page).
const maxTriangles = opt('--max-triangles') ? Number(opt('--max-triangles')) : Infinity;
const budgets = opt('--budgets') ? { ...DEFAULT_BUDGETS, ...JSON.parse(fs.readFileSync(opt('--budgets'), 'utf8')) } : DEFAULT_BUDGETS;

if (textures === 'ktx2') {
  try { execFileSync('ktx', ['--version'], { stdio: 'ignore' }); } catch {
    console.error('KTX2 needs KTX-Software (the `ktx` command) on PATH: https://github.com/KhronosGroup/KTX-Software/releases. Use --textures webp meanwhile.');
    process.exit(2);
  }
}

await MeshoptSimplifier.ready;
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.encoder': MeshoptEncoder,
  'draco3d.encoder': await draco3d.createEncoderModule(),
  'draco3d.decoder': await draco3d.createDecoderModule(),
});

/** Triangles drawn by a glTF-Transform document (triangle lists only, which is what exporters write). */
function triangles(doc) {
  let tris = 0;
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const idx = prim.getIndices();
      const count = idx ? idx.getCount() : prim.getAttribute('POSITION')?.getCount() ?? 0;
      if (prim.getMode() === 4) tris += Math.floor(count / 3);
    }
  }
  return tris;
}

async function encodeTextures(doc, maxSize) {
  if (textures === 'ktx2') {
    // glTF-Transform's CLI drives the `ktx` tool; colour maps get ETC1S (small), data maps UASTC (accurate).
    return 'ktx2';
  }
  // Colour and data maps: lossy at --quality. Normal maps: near-lossless, because block artefacts in a
  // normal map become visible bumps under a moving light (Straccia, ch. 4: never JPEG a normal map).
  await doc.transform(textureCompress({
    encoder: sharp, targetFormat: textures, resize: [maxSize, maxSize], quality,
    slots: /^(?!normalTexture).*$/,
  }));
  await doc.transform(textureCompress({
    encoder: sharp, targetFormat: textures, resize: [maxSize, maxSize],
    ...(textures === 'webp' ? { nearLossless: true, quality: 60 } : { quality: Math.max(quality, 90) }),
    slots: /^normalTexture$/,
  }));
  doc.createExtension(textures === 'avif' ? EXTTextureAVIF : EXTTextureWebP).setRequired(true);
  return textures;
}

/** Bisection on the simplify ratio: the largest ratio whose triangle count fits the budget. */
async function fitTriangles(sourceBuffer, limit) {
  const load = () => io.readBinary(sourceBuffer);
  const base = await load();
  if (triangles(base) <= limit) return { doc: base, ratio: 1 };
  let lo = 0.01;
  let hi = 1;
  let best = null;
  for (let i = 0; i < 8; i++) {           // 8 halvings: ratio known within 0.4%
    const mid = (lo + hi) / 2;
    const doc = await load();
    await doc.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: mid, error: 0.002, lockBorder: false }));
    const t = triangles(doc);
    if (t <= limit) { best = { doc, ratio: mid }; lo = mid; } else { hi = mid; }
  }
  if (!best) {
    const doc = await load();
    await doc.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: lo, error: 0.05 }));
    best = { doc, ratio: lo };
  }
  return best;
}

const sourceBuffer = fs.readFileSync(source);
const sourceReport = measure(sourceBuffer);
console.log(`source ${path.basename(source)}: ${(sourceReport.fileBytes / 1e6).toFixed(2)} MB, ${sourceReport.triangles.toLocaleString('en')} triangles, largest texture ${sourceReport.maxTexture}px`);
fs.mkdirSync(path.dirname(path.resolve(outBase)), { recursive: true });

let failures = 0;
const summary = [];
for (const tier of tiers) {
  const budget = budgets[tier];
  if (!budget) { console.error(`unknown tier ${tier}`); failures++; continue; }
  const { doc, ratio } = await fitTriangles(sourceBuffer, Math.min(budget.triangles, maxTriangles));
  await doc.transform(dedup(), prune({ keepAttributes: false }));
  const fmt = await encodeTextures(doc, budget.maxTexture);
  if (codec === 'quantize') await doc.transform(quantize());
  else if (codec === 'meshopt') await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'high' }));
  else if (codec === 'draco') await doc.transform(draco({ method: 'edgebreaker' }));
  const file = `${outBase}-${tier}.glb`;
  await io.write(file, doc);
  if (fmt === 'ktx2') {
    // Hand texture compression to the glTF-Transform CLI, which calls `ktx` per texture slot.
    execFileSync('npx', ['--yes', '@gltf-transform/cli', 'etc1s', file, file, '--slots', '{baseColorTexture,emissiveTexture}'], { stdio: 'inherit', shell: process.platform === 'win32' });
    execFileSync('npx', ['--yes', '@gltf-transform/cli', 'uastc', file, file, '--slots', '{normalTexture,metallicRoughnessTexture,occlusionTexture}', '--level', '2', '--zstd', '18'], { stdio: 'inherit', shell: process.platform === 'win32' });
    execFileSync('npx', ['--yes', '@gltf-transform/cli', 'resize', file, file, '--width', String(budget.maxTexture), '--height', String(budget.maxTexture)], { stdio: 'inherit', shell: process.platform === 'win32' });
  }
  const report = measure(fs.readFileSync(file));
  const rows = check(report, budget);
  const over = rows.filter((r) => !r.ok);
  failures += over.length ? 1 : 0;
  summary.push({ tier, file, ratio: Number(ratio.toFixed(3)), ...report, checks: rows });
  console.log(`${tier.padEnd(8)} ${path.basename(file)}: ${(report.fileBytes / 1e6).toFixed(2)} MB, ${report.triangles.toLocaleString('en')} tris (simplify ratio ${ratio.toFixed(3)}), textures ≤ ${report.maxTexture}px ${fmt}, GPU ≈ ${(report.gpuBytes / 1e6).toFixed(0)} MB ${over.length ? `OVER: ${over.map((o) => o.what).join(', ')}` : 'within budget'}`);
}
fs.writeFileSync(`${outBase}-variants.json`, JSON.stringify({ source: path.basename(source), codec, textures, tiers: summary.map(({ textures: _t, ...rest }) => rest) }, null, 2));
process.exitCode = failures ? 1 : 0;
