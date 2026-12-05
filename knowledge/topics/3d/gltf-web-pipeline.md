---
title: The glTF web pipeline: export, compression, variants, budgets
area: 3d
aliases: [gltf, glb, export, draco, meshopt, ktx2, basis, basisu, uastc, etc1s, quantization, texture compression, gltf-transform, lod, level of detail, budget, 3d budget, draw calls, triangles, vram, gpu memory, wasm, csp, esportare, compressione, budget 3d, peso del modello, modello pesante, ottimizzare il modello]
---
# The glTF web pipeline: export, compression, variants, budgets

glTF 2.0 is the delivery format for the web: geometry, PBR materials, textures, animations and
cameras in one file, designed by Khronos, the group behind WebGL (Straccia, ch. 4). GLB is the
single-file binary form; use it unless textures must be swapped at run time.

## The pipeline

```
Blender source (.blend, 4K maps)
  → export GLB (apply modifiers, +Y up, UVs, normals, WebP or PNG images)        blender-model.py
  → per tier: weld, dedup, prune, resize textures, simplify to budget, compress   optimize-model.mjs
  → check each variant against its budget                                          check-3d-budget.mjs
  → page loads the tier's variant after the poster                                 example/index.html
```

## Export settings (Blender glTF 2.0 exporter)

Format GLB; Include selected objects; Mesh → Apply Modifiers, UVs, Normals; Materials → Export;
Images → WebP (or Automatic); Animation only if used, with *Optimize Animation Size*
(Straccia, ch. 4, "Optimal export options"). Name animation actions: three.js plays them by name.
Python: `bpy.ops.export_scene.gltf(export_format='GLB', export_apply=True, export_image_format='WEBP', ...)`.

## Compression: what each option buys

| Option | Shrinks | Decoder | CSP | Use |
|---|---|---|---|---|
| `KHR_mesh_quantization` | geometry ≈ 2× | none | unchanged | default; one or two objects |
| `EXT_meshopt_compression` | geometry and animation several times more (measured on the demo vase: 1.30 MB → 0.48 MB) | `MeshoptDecoder` (WebAssembly, small, fast) | `'wasm-unsafe-eval'` | most scenes |
| `KHR_draco_mesh_compression` | static geometry, smallest | `DRACOLoader` (WebAssembly, slower) | `'wasm-unsafe-eval'` | very dense static meshes |
| WebP / AVIF textures | download | browser | unchanged | small sites, few textures |
| KTX2 (`KHR_texture_basisu`) | GPU memory ≈ 4×, faster upload | `KTX2Loader` + Basis transcoder (WebAssembly) | `'wasm-unsafe-eval'` | many or large textures, phones |

Straccia (ch. 4) enables Draco in the exporter and reminds that the page must then set up the
decoder. KTX2 encoding needs KTX-Software (`ktx`) installed. The plugin's portfolio build chose
quantization + WebP precisely to keep a strict CSP without WebAssembly.

## Device tiers and budgets

`check-3d-budget.mjs` enforces these defaults (override per project in `docs/3d.md`):

| Tier | File | Triangles | Draw calls | Max texture | Texture GPU memory |
|---|---|---|---|---|---|
| phone | ≤ 2.5 MB | ≤ 100k | ≤ 50 | 1024 px | ≤ 48 MB |
| desktop | ≤ 6 MB | ≤ 500k | ≤ 150 | 2048 px | ≤ 192 MB |
| hero (source, not shipped) | ≤ 12 MB | ≤ 1M | ≤ 200 | 4096 px | ≤ 384 MB |

Frame-rate targets: ≥ 60 FPS median on desktop, ≥ 30 FPS median on a mid-range phone, measured
while the model moves (Tazetdinov, ch. 17: measure with Stats or r3f-perf before optimising).
GPU memory matters more than file size on phones: a 4096 px JPEG of 300 KB decodes to megabytes
(Straccia, ch. 4).

## Levels of detail and instancing

- `THREE.LOD` swaps meshes by camera distance (Tazetdinov, ch. 9, "Camera optimization").
  Generate levels with `optimize-model.mjs --max-triangles` at 100%, 30%, 10%.
- Repeated objects (chairs, trees): one mesh with `EXT_mesh_gpu_instancing` / `InstancedMesh`: one
  draw call for all copies (glTF-Transform `instance`).
- Merge static meshes that share a material (glTF-Transform `join`) to cut draw calls.

## Do / Don't

- Do keep the source GLB and 4K maps out of `public/`; ship only tier variants.
- Do host decoders yourself (copy `three/examples/jsm/libs/{draco,basis}` into the site) when the CSP forbids CDNs.
- Do serve `.glb` with `Content-Type: model/gltf-binary` and long cache headers (hashed file names).
- Don't preload the model: preload the poster. The model starts after `load` + idle.
- Don't simplify a skinned or morph-target mesh without checking the animation (Straccia, ch. 4).

## Checklist

- [ ] One GLB per tier, each passing `check-3d-budget.mjs --tier <tier>`.
- [ ] Decoders present and CSP updated if Meshopt, Draco or KTX2 are used.
- [ ] Poster, alt text and licence recorded in the asset manifest (`assets` skill).

## Sources

- Straccia, *Interactive Web Development with Three.js and A-Frame*, ch. 4 (glTF/GLB, export
  options, decimation, Draco, texture sizes, loading with GLTFLoader).
- Tazetdinov, *3D Web Development with Three.js and Next.js*, ch. 9 (LOD, frustum culling,
  pixel ratio), ch. 13 (loading glTF in Next.js), ch. 17 (profiling, mobile performance).
- Khronos glTF 2.0 and extension registry; glTF-Transform documentation (gltf-transform.dev);
  three.js docs: GLTFLoader, KTX2Loader, DRACOLoader, MeshoptDecoder.
