# Integration recipes

Every recipe keeps the rules of SKILL.md §7: poster first, tier before download, capped pixel
ratio, render on demand, reduced motion, keyboard, dispose, fallback. Check current package
versions in their docs before installing; the code below was written against three r187.

## Plain HTML (any static site)

Copy `../example/index.html` and its `models/` folder. Change: model and poster paths, the
`alt`, the camera framing, the light directions (match the Blender poster), the copy.

## React without a 3D framework (Vite, React Router, the plugin's portfolio)

The portfolio (`mchartt/portfolio`, `sito/src/components/Jukebox3D.tsx` + `src/three/stage.ts`)
shows the pattern:

```tsx
// Model3D.tsx: the drawn/poster version is the child; the canvas lies over it.
const webgl = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };

export function Model3D({ children }: { children: React.ReactNode }) {
  const host = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<'ssr' | 'loading' | 'ready' | 'failed'>('ssr');
  useEffect(() => {
    if (!canvas.current || !webgl()) { setPhase('failed'); return; }
    let dead = false, stage: { dispose(): void } | null = null;
    setPhase('loading');
    const load = (tries: number): Promise<void> => import('./three/stage')      // three.js stays out of the first bundle
      .then((m) => m.mount(canvas.current!, host.current!))
      .then((s) => { if (dead) return s.dispose(); stage = s; setPhase('ready'); })
      .catch(() => tries > 0 ? new Promise<void>((r) => setTimeout(r, 1500)).then(() => load(tries - 1)) : setPhase('failed'));
    const start = () => { if (!dead) void load(1); };
    'requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 2000 }) : setTimeout(start, 300);
    return () => { dead = true; stage?.dispose(); };
  }, []);
  return (
    <div ref={host} className={`m3d ${phase === 'ready' ? 'is-3d' : ''}`}>
      {children /* <img> poster with alt */}
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}
```

`stage.ts` holds the plain three.js code of the example's `mount()` and returns `dispose()`, which
must call `renderer.dispose()`, dispose geometries, materials and textures, disconnect observers and
cancel the animation frame.

## Next.js (App Router) with React Three Fiber

```tsx
// app/product/[slug]/Viewer.tsx
'use client';
import dynamic from 'next/dynamic';
const Scene = dynamic(() => import('./Scene'), { ssr: false, loading: () => null });
export default function Viewer({ poster, alt }: { poster: string; alt: string }) {
  return (
    <figure className="stage">                       {/* aspect-ratio in CSS: no layout shift */}
      <img src={poster} alt={alt} fetchPriority="high" />
      <Scene />
    </figure>
  );
}
```

```tsx
// app/product/[slug]/Scene.tsx
'use client';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF, AdaptiveDpr, PerformanceMonitor } from '@react-three/drei';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import * as THREE from 'three';

function Model({ url }: { url: string }) {
  const { scene } = useGLTF(url, false, true);       // (url, draco, meshopt)
  return <primitive object={scene} />;
}
export default function Scene() {
  const tier = chooseTier();                          // same rules as the example
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (tier === 'poster') return null;
  return (
    <Canvas frameloop="demand" dpr={[1, tier === 'phone' ? 1.5 : 2]} camera={{ fov: 22, position: [0, 0.3, 1.05] }}
      gl={{ toneMapping: THREE.AgXToneMapping }} aria-hidden="true"
      onCreated={({ gl, scene }) => { scene.environment = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture; }}>
      <PerformanceMonitor><AdaptiveDpr pixelated={false} /></PerformanceMonitor>
      <Model url={`/models/vase-${tier}.glb`} />
      <OrbitControls enablePan={false} enableZoom={false} enableDamping autoRotate={!reduce} autoRotateSpeed={0.6} />
    </Canvas>
  );
}
```

- `frameloop="demand"` renders only on change; with `autoRotate`, drei's controls invalidate each frame.
- Avoid drei `<Environment preset=…>` in production: it downloads HDRIs from a third-party CDN
  (CSP and privacy); self-host an `.hdr` or use `RoomEnvironment` as above.
- Metal models (brass, gold, steel): `RoomEnvironment` is too soft and they look dull. Use strip lights:
  ```js
  function metalEnvironment(renderer) {
    const env = new THREE.Scene();
    const strip = (w, h, x, y, z, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.97, 0.92).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
    strip(0.6, 4, -2.5, 0.5, 1.5, 10); strip(0.4, 4, 2.5, 0.5, 1.2, 6); strip(3, 1.5, 0, 3, 0, 4);
    return new THREE.PMREMGenerator(renderer).fromScene(env, 0.02).texture;   // black gaps between strips are the point
  }
  ```
  See `knowledge/topics/3d/lighting-and-rendering.md`, "Metals need something to reflect".
- `useGLTF.preload` only for models below the fold that will surely be needed; never before the poster paints.
- Tazetdinov, ch. 13–17: R3F setup, state, controls, memoisation and profiling with `r3f-perf`.

## Astro

```astro
---
// src/components/Model3D.astro
const { poster, alt, model } = Astro.props;
---
<figure class="stage" data-model={model}>
  <img src={poster} alt={alt} width="1600" height="1200" fetchpriority="high" />
  <canvas aria-hidden="true"></canvas>
</figure>
<script>
  // Astro bundles this once; three.js is imported only when the figure is near the viewport.
  const io = new IntersectionObserver(async (entries) => {
    for (const e of entries) if (e.isIntersecting) {
      io.unobserve(e.target);
      const { mount } = await import('../three/stage');
      mount(e.target.querySelector('canvas'), e.target).catch(() => {});
    }
  }, { rootMargin: '200px' });
  document.querySelectorAll('figure.stage[data-model]').forEach((el) => io.observe(el));
</script>
```

Or a framework island with `client:visible`. The poster is server-rendered either way.

## `<model-viewer>`

For a product to turn and place in AR without custom code:

```html
<script type="module" src="/vendor/model-viewer.min.js"></script>
<model-viewer src="/models/vase-desktop.glb" ios-src="/models/vase.usdz" poster="/models/vase-poster-1600.webp"
  alt="A stoneware vase with a cream speckled glaze" camera-controls ar loading="lazy" reveal="auto"
  tone-mapping="agx" shadow-intensity="0.6" interaction-prompt="none"></model-viewer>
```

It handles poster, lazy loading, AR (WebXR, Scene Viewer, Quick Look) and accessibility labels.
Export USDZ from Blender (File → Export → Universal Scene Description) for iOS Quick Look.
