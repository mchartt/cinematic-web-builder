# Web pipeline: variants, codecs, budgets

Theory and sources: `knowledge/topics/3d/gltf-web-pipeline.md` and `optimising-3d-assets.md`.

## Budgets

The scripts use these defaults (`check-3d-budget.mjs`, `DEFAULT_BUDGETS`). Override per project
with `--budgets budgets.json` holding the same keys, and write the reasons in `docs/3d.md` §5.

| Tier | fileMB | triangles | drawCalls | maxTexture | gpuMB | FPS target (median, turning) |
|---|---|---|---|---|---|---|
| phone | 2.5 | 100,000 | 50 | 1024 | 48 | ≥ 30 on a mid-range phone |
| desktop | 6 | 500,000 | 150 | 2048 | 192 | ≥ 60 |
| hero (source only) | 12 | 1,000,000 | 200 | 4096 | 384 | not shipped |

Budgets are for the whole 3D block of a page; one object among several gets a share
(`--max-triangles`, or `allocate-3d-budget.mjs` for the exact split).

## Device tier at run time

```
Save-Data, 2G, or no WebGL2      → poster only
coarse pointer and screen < 1100 px, or deviceMemory ≤ 4 → phone variant
otherwise                         → desktop variant
?tier=phone|desktop|poster        → force (tests)
```

## Codecs and the CSP

| Choice | When | Page needs | CSP |
|---|---|---|---|
| `--codec quantize` (default) | one or two objects; strict CSP | nothing | unchanged |
| `--codec meshopt` | size matters; animations | `MeshoptDecoder` | `script-src 'wasm-unsafe-eval'` |
| `--codec draco` | very dense static meshes | `DRACOLoader` + decoder files | `'wasm-unsafe-eval'` |
| `--textures webp` (default) | few textures | nothing | unchanged |
| `--textures ktx2` | many/large textures, phones short of memory | `KTX2Loader` + Basis transcoder | `'wasm-unsafe-eval'` |

`check-3d-budget.mjs` lists the extensions that need WebAssembly so the CSP is never forgotten.
Serve decoder files from the site (`/decoders/draco/`, `/decoders/basis/`, copied from
`node_modules/three/examples/jsm/libs/`) when the CSP forbids the CDN.

KTX2 needs KTX-Software's `ktx` on PATH (github.com/KhronosGroup/KTX-Software/releases); colour
maps go to ETC1S (small), data maps to UASTC (accurate). Without it, use WebP and say so.

## Measured on the demo vase (Blender 5.3, glTF-Transform 4.5.1)

| Variant | Codec | Triangles | Textures | File | Texture GPU memory |
|---|---|---|---|---|---|
| source | none | 75,264 | 3 × 4096 WebP | 2.25 MB | ≈ 268 MB |
| desktop | meshopt | 75,264 | 3 × 2048 WebP | 0.68 MB | ≈ 67 MB |
| phone (`--max-triangles 24000`) | meshopt | 23,746 (ratio 0.316 by bisection) | 3 × 1024 WebP | 0.27 MB | ≈ 17 MB |
| phone, no simplification | quantize | 75,264 | 3 × 1024 WebP | 1.30 MB | ≈ 17 MB |

The source's GPU memory is why 4K never ships to phones, whatever its small file size.

## Hosting

- `Content-Type: model/gltf-binary` for `.glb`; hashed names and `Cache-Control: max-age=31536000, immutable`.
- Turn on Brotli or gzip for `.glb`: Meshopt and quantized data are laid out to compress further over HTTP; Draco and KTX2 gain little.
