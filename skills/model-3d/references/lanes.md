# Lanes: where each 3D asset comes from

Pick per asset, write the choice and the reason in `docs/3d.md` §3. Background and licences:
`knowledge/topics/3d/sourcing-3d-models.md`.

## Decision rules

1. The asset shows the client's **real product** → client CAD (STEP/OBJ/FBX converted in Blender),
   a photogrammetry scan, or lane 1 modelled from measurements and photos. Never lane 2.
2. Turned, extruded, architectural or hard-surface shape, or variants needed (colours, sizes) →
   **lane 1**.
3. Organic prop, concept, background filler, and no exact product to match → **lane 2** or **lane 3**.
4. A generic real-world object, HDRI or material that exists as a CC0 scan → **lane 3** first (free,
   real), then clean up.

Pros and cons to tell the person:

| | Lane 1 Blender scripted | Lane 2 AI generation | Lane 3 licensed |
|---|---|---|---|
| Time | hours (first), minutes (variants) | minutes + 1–2 h clean-up | minutes + clean-up |
| Money | free | per model (quote first) | free (CC0) to paid |
| Fidelity to a real object | high, measurable | low | depends |
| Topology and UVs | clean by construction | dense, messy: retopologise | varies |
| Light baked into colour | never | often: must be removed | sometimes |
| Rights | yours | read provider terms | licence duties |

## Lane 1: Blender scripted

```bash
# headless, with Blender installed
blender -b -P skills/model-3d/scripts/blender-model.py -- --out assets/models/source/vase --tex 4096 --samples 256
# or with the Python module
pip install bpy && python3 skills/model-3d/scripts/blender-model.py --out assets/models/source/vase --tex 4096
```

Outputs: `vase-source.glb` (WebP maps at --tex), baked PNG maps, `vase-poster.png`,
`model-report.json` (triangles, sizes, Blender version). Measured on a 4-core cloud CPU with Blender 5.3:
4096 px bakes and a 1600 px poster at 64 samples in about three minutes; 1024 px in about ten seconds.

To make another object, copy the script and replace `PROFILE`/`build_vase()` (geometry) and
`procedural_material()` (look); keep `unwrap()`, `bake_maps()`, `clean_material()`, `export_glb()`
and `render_poster()` as they are. With the Blender MCP connected on the person's computer, send the
same code through `execute_blender_code` and use the viewport screenshot to check the silhouette.

The studio look of `render_poster()` matches `example/index.html` (key front-left, cool fill, rim
behind, 85 mm, AgX). For other studio looks reuse the rigs in `../../cinematic-ui/scripts/blender-rigs/`.

## Lane 2: AI generation + clean-up

1. Write a shot brief: object, materials, real size, style, what to avoid (text, logos, people).
2. Quote the cost with the provider's tool, wait for a yes. Meshy: plugin skill `meshy-3d-agent`
   (CLI with login, async tasks). Higgsfield: `generate_3d` (image to 3D). Never switch provider without saying so.
3. Download GLB; in Blender: real scale, apply transforms, remove hidden parts, decimate or
   retopologise to the tier, unwrap if needed, bake Base Color without light + Roughness + Normal
   from the generated mesh onto the clean one (Selected to Active).
4. Record provider, prompt, cost, date and terms in the manifest; label it as illustrative if it could be mistaken for a real product.

## Lane 3: licensed asset

1. Search Poly Haven (models, HDRIs, textures, CC0), ambientCG (materials, CC0), Sketchfab
   (filter by downloadable and licence). Prefer glTF downloads with 2K–4K textures.
2. Read the licence: CC0 free; CC BY needs a visible credit with link; NC is not for commercial
   sites; editorial is not for brands.
3. Clean up as in lane 2, step 3. Record source URL, author, licence, changes.
