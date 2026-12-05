#!/usr/bin/env node
// check-3d-budget.mjs: measures a .glb against a 3D budget. No dependencies: reads the GLB container,
// the glTF JSON and the image headers itself, so it runs anywhere Node runs (CI, Windows, a hook).
//
//   node check-3d-budget.mjs model.glb [--tier phone|desktop|hero] [--budgets budgets.json] [--json]
//
// Reports: file size, triangles, draw calls (one per mesh primitive per node that uses it), materials,
// textures (size, format), estimated GPU memory of textures, extensions that need a WebAssembly decoder
// (they need 'wasm-unsafe-eval' in the Content Security Policy). Exits 1 if a budget is exceeded.
// Budgets and their sources: ../references/web-pipeline.md ("Budgets").
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const DEFAULT_BUDGETS = {
  //          file MB  triangles  draw calls  max texture px  texture GPU MB
  phone:   { fileMB: 2.5, triangles: 100_000, drawCalls: 50, maxTexture: 1024, gpuMB: 48 },
  desktop: { fileMB: 6, triangles: 500_000, drawCalls: 150, maxTexture: 2048, gpuMB: 192 },
  hero:    { fileMB: 12, triangles: 1_000_000, drawCalls: 200, maxTexture: 4096, gpuMB: 384 },
};

const WASM_EXTENSIONS = {
  KHR_draco_mesh_compression: 'Draco decoder (WebAssembly)',
  EXT_meshopt_compression: 'Meshopt decoder (WebAssembly)',
  KHR_meshopt_compression: 'Meshopt decoder (WebAssembly)',
  KHR_texture_basisu: 'Basis Universal transcoder for KTX2 (WebAssembly)',
};

/** Splits a GLB into its JSON and BIN chunks (glTF 2.0 spec, section "Binary glTF Layout"). */
export function readGlb(buffer) {
  if (buffer.readUInt32LE(0) !== 0x46546c67) throw new Error('not a GLB file (magic "glTF" missing)');
  const version = buffer.readUInt32LE(4);
  if (version !== 2) throw new Error(`GLB version ${version}, expected 2`);
  let offset = 12;
  let json = null;
  let bin = null;
  while (offset < buffer.length) {
    const length = buffer.readUInt32LE(offset);
    const type = buffer.readUInt32LE(offset + 4);
    const data = buffer.subarray(offset + 8, offset + 8 + length);
    if (type === 0x4e4f534a) json = JSON.parse(data.toString('utf8'));
    else if (type === 0x004e4942) bin = data;
    offset += 8 + length;
  }
  if (!json) throw new Error('GLB has no JSON chunk');
  return { json, bin };
}

/** Width and height from the first bytes of PNG, JPEG, WebP or KTX2 data; null if unknown. */
export function imageSize(bytes) {
  const b = Buffer.from(bytes);
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return { width: b.readUInt32BE(16), height: b.readUInt32BE(20), format: 'png' };
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const marker = b[i + 1];
      const len = b.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5), format: 'jpeg' };
      }
      i += 2 + len;
    }
    return null;
  }
  if (b.length > 30 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const chunk = b.toString('ascii', 12, 16);
    if (chunk === 'VP8 ') return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff, format: 'webp' };
    if (chunk === 'VP8L') {
      const bits = b.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1, format: 'webp' };
    }
    if (chunk === 'VP8X') return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3), format: 'webp' };
  }
  const ktx2 = Buffer.from([0xab, 0x4b, 0x54, 0x58, 0x20, 0x32, 0x30, 0xbb]);
  if (b.length > 28 && b.subarray(0, 8).equals(ktx2)) return { width: b.readUInt32LE(20), height: b.readUInt32LE(24), format: 'ktx2' };
  return null;
}

/** GPU bytes for one texture with a full mip chain (×4/3). Uncompressed formats upload as RGBA8
 *  (4 bytes per pixel) whatever their file size; KTX2 stays block-compressed (about 1 byte per pixel
 *  for BC7/ASTC 4×4; ETC1S often transcodes to 0.5). Straccia, ch. 4: a 300 KB JPEG at 4096 px can
 *  take far more memory once decoded. */
export function textureGpuBytes({ width, height, format }) {
  const perPixel = format === 'ktx2' ? 1 : 4;
  return Math.round(width * height * perPixel * 4 / 3);
}

export function measure(buffer) {
  const { json, bin } = readGlb(buffer);
  const accessors = json.accessors ?? [];
  const meshes = json.meshes ?? [];
  const nodes = json.nodes ?? [];

  const trianglesOf = (prim) => {
    const mode = prim.mode ?? 4;
    const count = prim.indices !== undefined ? accessors[prim.indices]?.count ?? 0 : accessors[prim.attributes?.POSITION]?.count ?? 0;
    if (mode === 4) return Math.floor(count / 3);
    if (mode === 5 || mode === 6) return Math.max(0, count - 2);
    return 0;
  };
  // A mesh drawn by N nodes (or by one node with EXT_mesh_gpu_instancing) costs N draws without instancing.
  const uses = new Map();
  for (const n of nodes) {
    if (n.mesh === undefined) continue;
    const instanced = n.extensions?.EXT_mesh_gpu_instancing;
    const instances = instanced ? accessors[Object.values(instanced.attributes)[0]]?.count ?? 1 : 1;
    const u = uses.get(n.mesh) ?? { nodes: 0, instances: 0, instancedNodes: 0 };
    u.nodes += 1;
    u.instances += instances;
    if (instanced) u.instancedNodes += 1;
    uses.set(n.mesh, u);
  }
  let triangles = 0;
  let drawCalls = 0;
  meshes.forEach((mesh, i) => {
    const u = uses.get(i) ?? { nodes: 1, instances: 1, instancedNodes: 0 };
    for (const prim of mesh.primitives ?? []) {
      triangles += trianglesOf(prim) * u.instances;
      drawCalls += u.nodes;
    }
  });

  const images = (json.images ?? []).map((img, i) => {
    let bytes = null;
    if (img.bufferView !== undefined && bin) {
      const view = json.bufferViews[img.bufferView];
      bytes = bin.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength);
    }
    const size = bytes ? imageSize(bytes) : null;
    return { index: i, name: img.name ?? `image ${i}`, mimeType: img.mimeType ?? (img.uri ? 'external' : 'unknown'), bytes: bytes?.length ?? 0, ...(size ?? {}) };
  });
  const gpuBytes = images.filter((im) => im.width).reduce((n, im) => n + textureGpuBytes(im), 0);
  const used = [...new Set([...(json.extensionsUsed ?? []), ...(json.extensionsRequired ?? [])])];
  return {
    fileBytes: buffer.length,
    triangles,
    drawCalls,
    meshes: meshes.length,
    materials: (json.materials ?? []).length,
    textures: images,
    maxTexture: Math.max(0, ...images.map((im) => Math.max(im.width ?? 0, im.height ?? 0))),
    gpuBytes,
    extensions: used,
    wasmDecoders: used.filter((e) => WASM_EXTENSIONS[e]).map((e) => `${e}: ${WASM_EXTENSIONS[e]}`),
    animations: (json.animations ?? []).length,
  };
}

export function check(report, budget) {
  const mb = (b) => b / 1e6;
  const rows = [
    ['file size (MB)', mb(report.fileBytes), budget.fileMB],
    ['triangles', report.triangles, budget.triangles],
    ['draw calls', report.drawCalls, budget.drawCalls],
    ['largest texture (px)', report.maxTexture, budget.maxTexture],
    ['texture GPU memory (MB)', mb(report.gpuBytes), budget.gpuMB],
  ];
  return rows.map(([what, value, limit]) => ({ what, value, limit, ok: value <= limit }));
}

function main(argv) {
  const file = argv.find((a) => !a.startsWith('--') && !['phone', 'desktop', 'hero'].includes(a) && !a.endsWith('.json'));
  const opt = (name, fallback) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : fallback; };
  if (!file || !fs.existsSync(file)) {
    console.error('usage: node check-3d-budget.mjs <model.glb> [--tier phone|desktop|hero] [--budgets file.json] [--json]');
    return 2;
  }
  const tier = opt('--tier', 'phone');
  const budgets = opt('--budgets') ? { ...DEFAULT_BUDGETS, ...JSON.parse(fs.readFileSync(opt('--budgets'), 'utf8')) } : DEFAULT_BUDGETS;
  const budget = budgets[tier];
  if (!budget) { console.error(`unknown tier "${tier}"; known: ${Object.keys(budgets).join(', ')}`); return 2; }
  const report = measure(fs.readFileSync(file));
  const rows = check(report, budget);
  const failed = rows.filter((r) => !r.ok);
  if (argv.includes('--json')) {
    console.log(JSON.stringify({ file: path.basename(file), tier, ...report, checks: rows, ok: !failed.length }, null, 2));
    return failed.length ? 1 : 0;
  }
  const fmt = (v) => (Number.isInteger(v) ? v.toLocaleString('en') : v.toFixed(2));
  console.log(`${path.basename(file)} against the "${tier}" budget`);
  for (const r of rows) console.log(`  ${r.ok ? 'ok  ' : 'OVER'} ${r.what.padEnd(26)} ${fmt(r.value).padStart(12)}  (limit ${fmt(r.limit)})`);
  console.log(`  materials ${report.materials}, meshes ${report.meshes}, animations ${report.animations}`);
  for (const t of report.textures) console.log(`  texture ${t.name}: ${t.width ?? '?'}×${t.height ?? '?'} ${t.format ?? t.mimeType}, ${(t.bytes / 1024).toFixed(0)} KB in file`);
  if (report.wasmDecoders.length) {
    console.log("  needs WebAssembly decoders: allow 'wasm-unsafe-eval' in script-src of the CSP, and host the decoders yourself:");
    for (const w of report.wasmDecoders) console.log(`    - ${w}`);
  }
  console.log(failed.length ? `${failed.length} budget(s) exceeded.` : 'Within budget.');
  return failed.length ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) process.exitCode = main(process.argv.slice(2));
