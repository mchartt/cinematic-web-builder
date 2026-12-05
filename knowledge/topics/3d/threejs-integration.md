---
title: Putting a 3D model in a page with three.js (and React, Next.js, Astro)
area: 3d
aliases: [three.js, threejs, webgl, webgl2, gltfloader, renderer, orbitcontrols, react three fiber, r3f, drei, next.js 3d, astro 3d, canvas, pixel ratio, render on demand, dispose, fallback, poster, reduced motion, raycaster, webxr, a-frame, model-viewer, integrare il modello, mostrare il modello, visualizzatore 3d, scena 3d, sito con three.js]
---
# Putting a 3D model in a page with three.js

The working reference is `skills/model-3d/example/index.html` (three r187, import map, tiers,
poster, reduced motion, adaptive resolution). The portfolio built with the plugin
(`mchartt/portfolio`, `sito/src/three/stage.ts`) applies the same rules inside React.

## The renderer, set up once

```js
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, tier === 'phone' ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;        // colour textures: texture.colorSpace = SRGBColorSpace
renderer.toneMapping = THREE.AgXToneMapping;             // match the Blender poster
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
```

- **Pixel ratio**: Tazetdinov (ch. 9) sets `setPixelRatio(window.devicePixelRatio)`; on 3× phones
  that renders 9× the pixels of 1×. Cap it at 1.5–2 and lower it at run time when frames are slow.
- **Colour management**: colour maps sRGB, data maps linear (Tazetdinov, ch. 10;
  `pbr-materials-and-textures.md`). GLTFLoader sets this for you; hand-loaded textures need it.
- **Shadows**: r187 removed `PCFSoftShadowMap`; use `PCFShadowMap` with `shadow.radius`, or a baked
  contact shadow texture on phones.

## Loading

```js
const loader = new GLTFLoader()
  .setMeshoptDecoder(MeshoptDecoder)                                     // if EXT_meshopt_compression
  .setDRACOLoader(new DRACOLoader().setDecoderPath('/decoders/draco/'))  // if Draco
  .setKTX2Loader(new KTX2Loader().setTranscoderPath('/decoders/basis/').detectSupport(renderer));
const gltf = await loader.loadAsync(`/models/vase-${tier}.glb`);
```

Choose the tier before downloading: `Save-Data` or no WebGL2 → poster only; coarse pointer and
small screen, or `deviceMemory ≤ 4` → phone; otherwise desktop.

## The render loop

- **Render on demand**: run `requestAnimationFrame` only while something moves (controls damping,
  autorotation, an animation) and while the canvas is visible (`IntersectionObserver`) and the tab is
  shown. A static model costs nothing after the first frame (Tazetdinov, ch. 17, mobile battery).
- **Measure** with `stats.js` or `r3f-perf` (triangles, calls, textures) before optimising, and
  Spector.js for a single frame (Tazetdinov, ch. 17).
- **Dispose** geometries, materials, textures and the renderer when the component unmounts;
  React StrictMode mounts twice in development and leaks otherwise.

## Interaction and accessibility

- OrbitControls with damping; disable pan; disable wheel zoom in a scrolling page; clamp polar angles
  so the camera never goes under the floor; `listenToKeyEvents(window)` for arrow keys.
- Picking objects: `Raycaster` from pointer coordinates (Tazetdinov, ch. 11; Straccia, ch. 3).
- The canvas is `aria-hidden`; the information lives in text and in the poster's `alt`.
- `prefers-reduced-motion: reduce`: no autorotation, no scroll-driven camera; the model still turns by drag.
- Touch: `touch-action: pan-y` on the canvas so vertical swipes still scroll the page.

## Frameworks

- **React / Next.js**: React Three Fiber (`@react-three/fiber`, `drei`) is the idiomatic layer
  (Tazetdinov, ch. 13–16). In the App Router the `<Canvas>` lives in a `'use client'` component
  imported with `next/dynamic` and `ssr: false`, so three.js never runs on the server or enters the
  first-load JS. `useFrame` for per-frame work, `useMemo` for geometries and materials (ch. 17),
  `frameloop="demand"` for render on demand.
- **Astro**: an island with `client:visible` (or `client:idle`) that mounts the scene; the poster is
  the server-rendered fallback inside the island.
- **Plain HTML**: import map pinned to an exact three version, as in the example.

## AR and VR

`<model-viewer>` offers WebXR on Android and AR Quick Look on iOS (needs a USDZ next to the GLB).
For a walk-through, A-Frame on top of three.js handles VR controllers and AR anchors
(Straccia, ch. 6–8). Treat both as extras behind a button, never as the default view.

## Checklist

- [ ] Poster visible first; canvas fades in on the first rendered frame; CLS 0.
- [ ] Pixel ratio capped; render on demand; paused off screen.
- [ ] Decoders served and CSP updated if needed.
- [ ] Keyboard, reduced motion and touch scrolling work.
- [ ] Phone ≥ 30 FPS and desktop ≥ 60 FPS median while turning (window.__model3d.fps in the example).

## Sources

- Tazetdinov, *3D Web Development with Three.js and Next.js*, ch. 6–12 (three.js scene, materials,
  lights, camera and performance, textures, interaction, animation), ch. 13–17 (Next.js and R3F,
  state, controls, optimisation and mobile performance).
- Straccia, *Interactive Web Development with Three.js and A-Frame*, ch. 2–3 (scene, interaction,
  raycasting), ch. 4 (loading glTF, animations), ch. 5 (post-processing), ch. 6–9 (WebAR, WebVR, boilerplates).
- three.js r187 documentation and examples; Next.js documentation on `next/dynamic`.
