---
title: PBR materials, UV unwrapping and texture baking
area: 3d
aliases: [pbr, physically based rendering, principled bsdf, base color, albedo, roughness, metallic, normal map, ambient occlusion, ao, orm, channel packing, uv, uv unwrap, seams, texel density, baking, bake, texture, 4k textures, procedural texture, materiale, materiali, texture, mappa normale, rugosita, metallico, cuocere le texture, bake delle texture, uv mapping, fotorealistico, realistico]
---
# PBR materials, UV unwrapping and texture baking

Photorealism on the web is a metallic-roughness PBR material, made of a few well-made maps, lit by
an environment. glTF carries exactly this model; anything else must be baked into it.

## Principles

1. **A material is several maps, not a colour.** Base Color (no light or shadow in it), Roughness,
   Metallic, Normal, optionally Ambient Occlusion and Emissive. Using only Base Color looks flat and
   ignores how light behaves (Freeman, ch. 6, "The Core Components of Photorealistic Texturing").
2. **Data maps are not colours.** Roughness, Metallic, Normal and AO images use the *Non-Color* colour
   space in Blender (Freeman, ch. 6); in three.js only `map` and `emissiveMap` are sRGB.
3. **Variation is realism.** Nothing real is uniformly glossy or uniformly coloured: roughness that
   wanders, slight colour drift, wear on edges (Freeman, ch. 6 "Common mistakes"; "10 Tips for
   Realistic Textures").
4. **Metal is binary.** Metallic is 0 (dielectric: ceramic, wood, plastic, paint) or 1 (bare metal);
   values in between only at transitions such as rust or dust on metal.
5. **Procedural nodes do not export.** glTF stores images and numbers. Bake procedural networks,
   colour ramps and node tricks into images before export (Freeman, ch. 11 notes that node tweaks
   "will not export nicely"; Straccia, ch. 4, Texture baking).
6. **Pack channels.** glTF reads metallic from blue and roughness from green of one image;
   Straccia (ch. 4) shows the Khronos samples packing AO in red (ORM). One texture instead of three.
7. **"4K" is a source resolution.** Author and bake at 4096 px; deliver 2048 to desktop and 1024 to
   phones (`gltf-web-pipeline.md`). Straccia (ch. 4) recommends 1024 or less for most web projects
   and warns that a small file can still take megabytes of GPU memory once decoded.

## UV unwrapping

- Apply scale first; mark seams where the eye does not go (under, behind, along hard edges)
  (Freeman, ch. 11, "Mark Seam").
- Unwrap: angle-based for hard surfaces, conformal for organic shapes; Smart UV Project for quick
  bakes (Straccia uses it for the cage-bake example).
- Check stretching with a checker texture; keep **texel density** even: the same number of texture
  pixels per centimetre everywhere the camera sees.
- Pack islands into 0–1 with a margin; Freeman suggests about 0.007 so mip levels do not bleed.
- Give visible areas more UV space; shrink hidden ones (Freeman, ch. 11, "Scaling and More Tweaks").

## Baking in Blender (Cycles)

| Map | Bake type | Notes |
|---|---|---|
| Base Color | Diffuse, pass Color only | no light baked in |
| Roughness | Roughness | Non-Color |
| Normal | Normal, tangent space | from high-poly with *Selected to Active* + cage, or from the bump of the same object |
| AO | Ambient Occlusion | multiply into Base Color only for unlit or mobile looks |
| Lightmap | Combined | only for fully static scenes (Straccia, ch. 4) |

Set bake margin (padding) to at least 1/256 of the texture size. Save every map as lossless PNG for
the source (16-bit for normal maps of glossy objects, which otherwise band); the web encoder converts later. Script: `skills/model-3d/scripts/blender-model.py`.

## Do / Don't

- Do test the material under the page's real lighting (environment + key), not in Blender's default.
- Do keep normal maps out of JPEG: compression blocks turn into bumps (Straccia, ch. 4). WebP
  near-lossless or KTX2 UASTC.
- Don't bake lighting into Base Color for objects the visitor can turn: the light would turn with them.
- Don't use displacement for the web; bake it into the normal map (Freeman, ch. 6 warns it is slow even in Blender).

## Checklist

- [ ] Maps: Base Color (sRGB), ORM or Roughness + Metallic (Non-Color), Normal (Non-Color, OpenGL +Y as glTF expects).
- [ ] Albedo values between about 0.04 and 0.9 linear; no pure black or white.
- [ ] Texel density even; no visible seams at the planned camera distance.
- [ ] Source maps at 4096 px stored outside `public/` (they are not shipped).
- [ ] Licence recorded for every scanned or downloaded texture (Poly Haven CC0, ambientCG CC0).

## Numbers

- Texture memory on the GPU: width × height × 4 bytes × 4/3 for mipmaps when uploaded as RGBA8 —
  4096² ≈ 89 MB, 2048² ≈ 22 MB, 1024² ≈ 5.6 MB per map. KTX2 (UASTC → BC7/ASTC) is about 1 byte
  per pixel instead of 4.
- Typical web material: 3 textures (Base Color, ORM, Normal).

## Sources

- Freeman, *Mastering Blender 3D for Beginners*, ch. 6 (realistic texturing, Principled BSDF,
  Non-Color), ch. 11 (materials, UV mapping workflow, export), "10 Tips for Realistic Textures".
- Straccia, *Interactive Web Development with Three.js and A-Frame*, ch. 4 (PBR maps of the Khronos
  samples, channel packing, texture baking, texture sizes and formats).
- Tazetdinov, *3D Web Development with Three.js and Next.js*, ch. 7 (materials) and ch. 10
  (textures, mipmaps, colour space).
- Khronos glTF 2.0 specification, materials (metallic-roughness).
