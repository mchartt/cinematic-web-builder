---
title: Where a 3D model comes from: build, generate or license
area: 3d
aliases: [3d assets, free 3d models, sketchfab, poly haven, polyhaven, ambientcg, cc0, cc by, licence, license, meshy, ai 3d, text to 3d, image to 3d, generated model, photogrammetry, retopology, blender mcp, modelli gratis, licenza, generare un modello, modello generato con ai, scaricare modelli]
---
# Where a 3D model comes from: build, generate or license

The `model-3d` skill chooses one of three lanes per asset and records the choice, licence and cost
in the asset manifest (`skills/assets`). Same rule as photographs: anything that shows the client's
real product must come from the real product (their CAD, a scan, or a faithful model), never be invented.

## The three lanes

| Lane | Best for | Strengths | Weaknesses |
|---|---|---|---|
| 1. Blender, scripted (`bpy`) | turned, extruded, architectural, product shapes; anything to re-make in variants | reproducible, exact dimensions, clean topology, 4K bakes, poster from the same scene | needs modelling knowledge; organic forms are slow |
| 2. AI generation (Meshy, Higgsfield 3D, similar) + Blender clean-up | organic props, concept pieces, quick blocking | minutes per model, textured | dense triangulated mesh, lighting baked into colour, wobbly details, unclear rights for commercial use; always retopologise or decimate, re-bake, re-light |
| 3. Licensed assets (Poly Haven, ambientCG, Sketchfab, client CAD) | generic props, HDRIs, scanned materials | real-world scans, often excellent PBR | licence duties; may not match the art direction; often too heavy |

## Licences in practice

- **CC0** (Poly Haven, ambientCG): no attribution needed; record source anyway.
- **CC BY** (many Sketchfab models): credit the author visibly on the page, with a link and the
  licence; the plugin's portfolio does this with a credits component.
- **CC BY-NC**: not for commercial sites. **Editorial only**: not for brand sites.
- AI-generated models: read the provider's terms for commercial use and for the input images you upload.
- Record in the manifest: source URL, author, licence, changes made, date.

## Cleaning a generated or downloaded model

1. Import into Blender; set real scale; apply transforms; fix normals.
2. Remove what the camera never sees; decimate or retopologise to the tier budget
   (`modelling-and-topology.md`); keep the original as the high-poly bake source.
3. Re-unwrap if UVs are fragmented; bake Base Color without lighting, Roughness, Normal
   (`pbr-materials-and-textures.md`). Generated textures often contain shadows: paint them out or re-bake.
4. Light and render a poster in the project's studio setup; export through the pipeline
   (`gltf-web-pipeline.md`).

## Blender on the person's computer

If the Blender MCP server is connected (`execute_blender_code`), lane 1 can run inside the person's
Blender with a visible viewport: same `bpy` code as `skills/model-3d/scripts/blender-model.py`.
Without it, `blender -b -P script.py -- args` or `pip install bpy` (Python module) run headless.

## Sources

- Freeman, *Mastering Blender 3D for Beginners*, "10 Tips for Realistic Textures" (texture
  libraries: Poly Haven, ambientCG, Quixel), ch. 11 (import, UV, export).
- Straccia, *Interactive Web Development with Three.js and A-Frame*, ch. 4 (Khronos sample models,
  optimising third-party assets).
- Creative Commons licence deeds (creativecommons.org); Poly Haven and Sketchfab licence pages.
