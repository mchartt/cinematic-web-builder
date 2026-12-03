// kb-index.mjs: data structures behind knowledge/kb.mjs. No file is read here except the cache.
//   lowerBound / prefixRange  binary search over the sorted vocabulary (an implicit balanced tree)
//   topK                      min-heap that keeps the best hits without sorting every candidate
//   readCache / writeCache    the saved index, with a temp-folder fallback for read-only installs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/** Lower bound: first position in the sorted array whose value is >= key. */
export function lowerBound(sorted, key) {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (sorted[mid] < key) lo = mid + 1; else hi = mid;
  }
  return lo;
}

/** Every word of the sorted vocabulary that starts with `prefix`, in order. */
export function prefixRange(sorted, prefix) {
  const out = [];
  for (let i = lowerBound(sorted, prefix); i < sorted.length && sorted[i].startsWith(prefix); i++) out.push(sorted[i]);
  return out;
}

export function cacheFiles(cacheDir) {
  const name = 'kb-index.json';
  return [path.join(cacheDir, name), path.join(os.tmpdir(), `cwb-kb-${Buffer.from(cacheDir).toString('base64url').slice(-24)}`, name)];
}

export function readCache(cacheDir, signature) {
  for (const file of cacheFiles(cacheDir)) {
    try {
      const data = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (data.signature === signature) return data;
    } catch { /* missing or unreadable: try the next place */ }
  }
  return null;
}

export function writeCache(cacheDir, data) {
  for (const file of cacheFiles(cacheDir)) {
    try {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify(data));
      return file;
    } catch { /* read-only plugin folder: fall back to the temp folder */ }
  }
  return null;
}

/** True when hit a ranks below hit b: lower score, or same score and later document. */
const worse = (a, b) => a.score < b.score || (a.score === b.score && a.id > b.id);

function siftUp(heap, i) {
  while (i > 0) {
    const parent = (i - 1) >> 1;
    if (!worse(heap[i], heap[parent])) return;
    [heap[i], heap[parent]] = [heap[parent], heap[i]];
    i = parent;
  }
}

function siftDown(heap, i) {
  for (;;) {
    const left = 2 * i + 1;
    let min = i;
    for (const child of [left, left + 1]) if (child < heap.length && worse(heap[child], heap[min])) min = child;
    if (min === i) return;
    [heap[i], heap[min]] = [heap[min], heap[i]];
    i = min;
  }
}

/** Keeps the `size` best hits in a min-heap (worst on top), then returns them best first. */
export function topK(candidates, size) {
  const heap = [];
  for (const hit of candidates) {
    if (heap.length < size) {
      heap.push(hit);
      siftUp(heap, heap.length - 1);
    } else if (worse(heap[0], hit)) {
      heap[0] = hit;
      siftDown(heap, 0);
    }
  }
  return heap.sort((a, b) => (worse(a, b) ? 1 : -1));
}
