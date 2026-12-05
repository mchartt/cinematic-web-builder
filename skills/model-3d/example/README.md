# model-3d example: a photoreal ceramic vase

Everything here is produced by the skill's scripts, so it can be rebuilt and changed.

```bash
cd skills/model-3d/scripts
python3 blender-model.py --out /tmp/vase --tex 4096 --samples 64          # or: blender -b -P blender-model.py -- ...
npm install
node optimize-model.mjs /tmp/vase/vase-source.glb --out ../example/models/vase --tiers phone --codec meshopt --max-triangles 24000
node optimize-model.mjs /tmp/vase/vase-source.glb --out /tmp/vase/web --tiers desktop --codec meshopt   # then copy as models/vase-desktop.glb
node check-3d-budget.mjs ../example/models/vase-phone.glb --tier phone
```

Posters: `vase-poster.png` → WebP at 1600 and 800 px.

Open with any static server (`npx serve skills/model-3d/example`, or `python3 -m http.server`);
modules do not load from `file://`. Query parameters: `?debug` shows tier, FPS, pixel ratio,
triangles and draw calls; `?tier=phone|desktop|poster` forces a tier. `window.__model3d` exposes the
same numbers to tests.

What it demonstrates: poster as LCP and fallback, tier chosen before download, three r187 from an
import map, Meshopt decoding, AgX tone mapping matching the Blender poster, room environment, soft
shadow on a shadow-only floor, OrbitControls without wheel zoom and with keyboard, render on demand,
pause off screen, adaptive pixel ratio, reduced motion. Checked in headless Chrome (SwiftShader) for
desktop, phone, reduced motion and no WebGL, with CLS 0. FPS must be measured on real GPUs: software
rendering is not representative.

The vase is procedural: no third-party asset, no licence to record.
