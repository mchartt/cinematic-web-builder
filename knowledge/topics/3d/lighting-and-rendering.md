---
title: Lighting and rendering 3D for photoreal results
area: 3d
aliases: [lighting, light, hdri, environment map, ibl, image based lighting, three point lighting, key light, rim light, cycles, eevee, path tracing, samples, noise, denoise, tone mapping, agx, aces, filmic, exposure, render, poster, illuminazione, luci, rendering, rumore, campioni, render fotorealistico]
---
# Lighting and rendering 3D for photoreal results

Lighting is most of realism: PBR surfaces are largely reflection, and with nothing to reflect they
look dead (`skills/cinematic-ui/references/vfx-threejs.md`). Light the Blender poster and the
three.js scene the same way, so the switch from poster to live model is invisible.

## Principles

1. **Environment first.** An HDRI or a studio environment gives reflections and soft fill; Freeman
   (ch. 7, "Setting Up HDRI Lighting") uses HDRI because it carries real-world light. In three.js the
   equivalent is `scene.environment` from `RoomEnvironment` or an `.hdr` through `PMREMGenerator`.
2. **Large soft key, small hard rim.** A big area light front-left as key, a weaker cool fill, a
   narrow strip behind as rim to separate the silhouette from the background. One hard light alone
   reads as cheap.
3. **Ground the object.** A floor or cyclorama that receives a soft contact shadow; no visible horizon line.
4. **Long lens for products.** 70–100 mm (three.js `fov` 18–30°) and move the camera back; wide
   lenses are for spaces (Tazetdinov, ch. 9 on perspective and frustum).
5. **One view transform everywhere.** Render the Blender poster with AgX and use
   `THREE.AgXToneMapping` in the page (or Filmic/ACES in both). Colour shifts between poster and
   live scene come from mismatched tone mapping more often than from materials.

## Path tracing, samples and noise

Cycles estimates each pixel with Monte Carlo sampling, so noise falls only as 1/√N with N samples:
four times the samples halve the noise (Chen and Moser, ch. 2.3, Monte Carlo convergence rate).
That is why a denoiser is cheaper than brute force. Practical settings:

| Render | Samples | Denoise | Notes |
|---|---|---|---|
| Look development | 32–64 | on | small resolution |
| Poster / hero still | 128–512 | on (OpenImageDenoise) | 1600–2400 px wide |
| Bake (colour, roughness, normal) | 1–16 | off | no lighting involved |
| Bake (AO, combined) | 128+ | off | noise bakes into the texture |

Importance sampling (Chen and Moser, ch. 2.3.3) is what Cycles' light tree and
multiple-importance sampling do: small bright lights converge faster when they are actual lights
rather than emissive meshes.

## Metals need something to reflect

A metal has no diffuse colour: what you see is the environment mirrored in it. Against a near-black
world with three small area lights, brass and gold read as brown and flat, whatever the base colour.
The fix is the environment, not the material.

- Give the reflection large, bright, soft shapes with dark gaps between them: two or three long
  softboxes (strip lights) plus a bright overhead card. Contrast between bright and dark bands is
  what makes metal look like metal.
- Blender: keep the world dim but add emissive planes (Emission strength 4–15) that are invisible to
  the camera (`Object → Visibility → Camera` off) and seen only in reflections; or use a studio HDRI.
  Two strips on either side of the camera and one card above are enough for a Menger sponge or a vase.
- three.js: `RoomEnvironment` is fine for ceramics but too soft for metal. Build a small environment
  scene with emissive boxes (`MeshBasicMaterial` colour scaled above 1, e.g. `color.multiplyScalar(8)`),
  bake it with `PMREMGenerator.fromScene(envScene, 0.02)` and set `scene.environmentIntensity` 1–1.5;
  the kit's `stage.studio({ lights: [...] })` does exactly this. Self-host an `.hdr` if you prefer.
- Keep roughness 0.15–0.35 for polished brass; above 0.5 the strips blur and the metal goes dull again.
- Match the Blender poster and the web environment: same strips, same side, so the swap is invisible.

## Eevee or Cycles

Eevee is real-time and close to what three.js can show: use it to preview the web look. Cycles is
physically based path tracing: use it for posters and bakes (Straccia, ch. 4 "Reasons to Use Blender").

## Do / Don't

- Do render the poster from exactly the camera and framing the page opens on.
- Do clamp bloom to sources and hot highlights; threshold at 1.0 in linear light.
- Don't light with `AmbientLight` alone: it removes all shape.
- Don't stack post-processing in three.js: each pass re-reads the full frame; Straccia (ch. 5,
  "Post Processing Caveats") advises three or four effects at most and fewer on phones.

## Checklist

- [ ] Same environment, key direction and tone mapping in Blender and three.js.
- [ ] Poster rendered with denoising, at 2× the displayed CSS width, exported to AVIF/WebP.
- [ ] Contact shadow present; no floating object.
- [ ] Metals reflect bright strips or an HDRI, not a black world (brass must read as brass).
- [ ] Highlights do not clip on the brightest material (check with exposure −1).

## Sources

- Freeman, *Mastering Blender 3D for Beginners*, ch. 1 (Eevee and Cycles), ch. 7 (HDRI lighting).
- Straccia, *Interactive Web Development with Three.js and A-Frame*, ch. 4–5 (renderers, post-processing caveats).
- Tazetdinov, *3D Web Development with Three.js and Next.js*, ch. 8 (lights and shadows), ch. 9 (camera).
- Chen and Moser, *Applied Mathematics Toolkit*, ch. 2.3 (Monte Carlo, importance sampling).
- Blender Manual, Render → Cycles → Sampling and Denoising.
