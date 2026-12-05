import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { measure, check, imageSize, textureGpuBytes, DEFAULT_BUDGETS } from '../skills/model-3d/scripts/check-3d-budget.mjs';
import { allocate } from '../skills/model-3d/scripts/allocate-3d-budget.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const models = path.join(root, 'skills', 'model-3d', 'example', 'models');

test('the example phone GLB is measured and fits the phone budget', () => {
  const report = measure(fs.readFileSync(path.join(models, 'vase-phone.glb')));
  assert.ok(report.triangles > 10_000 && report.triangles <= 24_000, `triangles ${report.triangles}`);
  assert.equal(report.drawCalls, 1);
  assert.equal(report.maxTexture, 1024);
  assert.equal(report.textures.length, 3);
  assert.ok(report.textures.every((t) => t.format === 'webp'));
  assert.ok(report.wasmDecoders.some((w) => w.startsWith('EXT_meshopt_compression')), 'meshopt needs a WebAssembly decoder');
  assert.ok(check(report, DEFAULT_BUDGETS.phone).every((r) => r.ok));
});

test('the desktop GLB keeps the full mesh and 2K textures, and fails the phone texture budget', () => {
  const report = measure(fs.readFileSync(path.join(models, 'vase-desktop.glb')));
  assert.equal(report.maxTexture, 2048);
  assert.ok(check(report, DEFAULT_BUDGETS.desktop).every((r) => r.ok));
  assert.equal(check(report, DEFAULT_BUDGETS.phone).find((r) => r.what.startsWith('largest texture')).ok, false);
});

test('image headers: PNG, WebP VP8X, KTX2 sizes; GPU memory counts mipmaps', () => {
  const png = Buffer.alloc(32); png.writeUInt32BE(0x89504e47, 0); png.writeUInt32BE(640, 16); png.writeUInt32BE(480, 20);
  assert.deepEqual(imageSize(png), { width: 640, height: 480, format: 'png' });
  const ktx = Buffer.alloc(32); Buffer.from([0xab, 0x4b, 0x54, 0x58, 0x20, 0x32, 0x30, 0xbb]).copy(ktx); ktx.writeUInt32LE(2048, 20); ktx.writeUInt32LE(1024, 24);
  assert.deepEqual(imageSize(ktx), { width: 2048, height: 1024, format: 'ktx2' });
  assert.equal(textureGpuBytes({ width: 1024, height: 1024, format: 'webp' }), Math.round(1024 * 1024 * 4 * 4 / 3));
  assert.equal(textureGpuBytes({ width: 1024, height: 1024, format: 'ktx2' }), Math.round(1024 * 1024 * 4 / 3));
});

test('knapsack allocation picks the best variants within the byte budget', () => {
  const assets = [
    { id: 'hero', weight: 5, variants: [{ label: '2k', kb: 900, triangles: 60000, quality: 1 }, { label: '1k', kb: 300, triangles: 20000, quality: 0.8 }, { label: 'poster', kb: 90, triangles: 0, quality: 0.3 }] },
    { id: 'prop', weight: 1, variants: [{ label: '1k', kb: 400, triangles: 10000, quality: 1 }, { label: 'poster', kb: 50, triangles: 0, quality: 0.3 }] },
  ];
  const wide = allocate(assets, 1400);
  assert.deepEqual(wide.picks.map((p) => p.label), ['2k', '1k']);
  const tight = allocate(assets, 1000);
  assert.deepEqual(tight.picks.map((p) => p.label), ['2k', 'poster']);      // the hero matters more
  const capped = allocate(assets, 1400, { maxTriangles: 30000 });
  assert.deepEqual(capped.picks.map((p) => p.label), ['1k', '1k']);
  assert.equal(allocate(assets, 100), null);                                 // nothing fits
});
