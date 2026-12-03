# README imagery

`render.py` builds `docs/assets/cover.jpg` (1280×640, also the GitHub social preview) and one
`showcase-<id>.jpg` per entry in `showcases.json`. Device frames are pure CSS (`devices.css`,
`devices.js`): a MacBook Pro and an iPhone Pro with Dynamic Island and side buttons.

```bash
pip install playwright pillow && python -m playwright install chromium
python3 tools/render/render.py            # from the screenshots in shots/
python3 tools/render/render.py --shoot    # capture the live sites listed under "live" first
```

To add a project: put a desktop screenshot in `shots/` (and optionally a 393×852 phone shot),
add an entry to `showcases.json`, run the script, then add the image to both READMEs.
Every output is kept under 600 KB.

## Promo video and GIF

`render-promo.py` renders `docs/assets/promo.mp4` (1920×1080, 30 fps, 60 s) and `promo.gif`
(640 px, 10 fps) from `promo.html`, a deterministic page where `window.seek(t)` draws time `t`.
Each scene becomes its own MP4, then the scenes are joined without re-encoding.

```bash
python3 tools/render/render-promo.py --stills 3,12,26   # check a few frames first
python3 tools/render/render-promo.py                    # full render, about 2-3 minutes
python3 tools/render/render-promo.py --gif-seconds 20   # shorter GIF
```

Edit texts and timings in `promo.html` (the `SCENES` list and the `DRAW` functions).
