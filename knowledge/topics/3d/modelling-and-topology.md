---
title: Modelling for the web in Blender: form, topology, scale
area: 3d
aliases: [blender, modelling, modeling, topology, quads, ngons, subdivision, bevel, modifiers, decimate, low poly, high poly, retopology, sculpting, lathe, screw modifier, normals, shade smooth, scale, apply transforms, modellazione, topologia, poligoni, low-poly, scolpire, modificatori, scala reale]
---
# Modelling for the web in Blender: form, topology, scale

A web model is drawn every frame on a phone. It must look right from the viewpoints the page allows
and nowhere else, at the lowest triangle count that keeps its silhouette.

## Principles

1. **Silhouette first, detail last.** The outline is what the eye reads at a glance; surface detail
   belongs in the normal map, not in geometry (Straccia, ch. 4 "3D Asset Optimization"; Freeman, ch. 6).
2. **Model at real-world scale, in metres, and apply transforms** (`Ctrl+A` → Scale, Rotation) before
   unwrapping, baking or exporting. Freeman (ch. 11) asks for applied scale before UV work; lights,
   depth of field, physics and glTF all read units as metres, so a 24 cm vase must measure 0.24.
   Checking units is dimensional analysis (Chen and Moser, ch. 5.2): a quantity off by a factor of 100 is a units bug.
3. **Clean topology where it deforms or subdivides.** Quads in even loops shade smoothly and deform
   correctly; poor topology gives shading errors and hard edits (Freeman, ch. 4). For static objects
   that never subdivide, triangles and n-gons on flat areas are acceptable: the exporter triangulates anyway.
4. **Non-destructive until the end.** Build with modifiers (Mirror, Array, Screw for lathed forms,
   Bevel, Subdivision Surface, Solidify) and keep them live; apply them on export
   (`export_apply=True`) so the source stays editable (Freeman, ch. 1 and 5; Straccia, ch. 4 export options).
5. **Bevel every hard edge.** Real edges are rounded and catch a line of light; a 1–2 mm bevel with
   2–3 segments costs little and removes the "computed" look (`cinematic-ui/references/vfx-threejs.md`).
6. **Low-poly by design beats decimation after the fact.** Decimation removes vertices blindly and can
   break UVs and rigs; plan a low-poly cage and bake the high-poly detail onto it (Straccia, ch. 4,
   "Texture baking", cage baking example: 50k faces → 450 faces + normal and AO maps).

## Workflow (Blender 5.x)

1. Reference images and real dimensions; block out with primitives at true size.
2. Model the form: extrude, inset, loop cut, bevel; Screw modifier for anything turned on a lathe.
3. Mark sharp edges or use Auto Smooth by angle; shade smooth. Check normals point outward
   (Overlay → Face Orientation: no red faces).
4. If the object will be seen close: sculpt or model a high-poly version, then bake to the low-poly.
5. Apply scale and rotation; set the origin where the object rests (base centre).
6. Name objects and materials clearly: names survive into glTF and into the page code.

## Do / Don't

- Do keep one object per independently moving part; merge everything static that shares a material
  (fewer draw calls).
- Do delete hidden faces (bottoms on the floor, insides of closed parts) if the camera can never see them.
- Don't model text, screws or fabric weave as geometry for the web: they go in textures.
- Don't trust the Decimate modifier on characters or UV-critical meshes without checking UVs and
  animations afterwards (Straccia, ch. 4).
- Don't leave unapplied negative scale: it flips normals in glTF.

## Checklist

- [ ] Dimensions in metres match the real object; transforms applied.
- [ ] Face orientation all outward; no duplicate vertices (Merge by Distance).
- [ ] Triangle count within the tier budget (`../3d/gltf-web-pipeline.md`).
- [ ] Hard edges bevelled; smoothing correct; silhouette checked against the reference from the page's viewpoints.

## Numbers

| Object on the page | Triangles (phone) | Triangles (desktop) |
|---|---|---|
| Hero product, one object | 15k–50k | 50k–150k |
| Secondary props (each) | 1k–10k | 5k–30k |
| Whole scene | ≤ 100k | ≤ 500k |

These are the plugin's starting budgets, set from mid-range phone measurements in three.js
(Tazetdinov, ch. 17; Straccia, ch. 4 stats panels). Measure on the target device and adjust in `docs/3d.md`.

## Sources

- Freeman, *Mastering Blender 3D for Beginners*, ch. 4 (modelling and sculpting, topology), ch. 5
  (modifiers, mesh editing), ch. 8 and 10 (low-poly assets), ch. 11 (apply scale before unwrapping).
- Straccia, *Interactive Web Development with Three.js and A-Frame*, ch. 4 (export, decimation, baking).
- Chen and Moser, *Applied Mathematics Toolkit*, ch. 5.2 (dimensional analysis).
- Blender Manual, Modeling → Modifiers (docs.blender.org/manual).
