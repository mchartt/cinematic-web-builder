# The shoot playbook (Lane B)

Rules for making the whole page one continuous generated film. They are a floor, not a ceiling: they may be broken
knowingly, never by mistake. The numbers quoted live in `../film-config.json`.

## 1. Footage first, then the page

The film is the source of truth; the site is the projector. Design the camera arc first (one continuous journey,
about 5 chapters), then build the page around the footage that actually comes back. Never build the page first and
force the footage to fit: footage drifts, text moves for free.

## 1b. The default shape: 5 clips of 5 seconds

| | recommended shape | oversized shape |
|---|---|---|
| clips | **5** | 9 |
| seconds per clip | **5** | 8 |
| total | **25 s** | 72 s |
| frames at 24 fps | **~600** | ~1,730 |
| cost at 1080p on fal ($0.68/s) | **~$17** | ~$49 |

Why short wins, and it is not taste:

- **Weight.** 600 frames at 1280 px weigh 30–40 MB; 1,730 do not ship, and "optimising" by dropping two of three
  gives an 8 fps slideshow.
- **Distance per clip.** Five seconds of travel is a jump the model can make. Eight asks it to change place, scale and
  light together: it teleports mid-clip.
- **Cost.**

Propose 5 × 5 s and confirm before generating. For a longer journey: **more clips, not more seconds per clip**
(7 × 5 s always beats 5 × 7 s).

## 2. The chain law

**The start image of clip N is the REAL LAST FRAME extracted with ffmpeg from clip N−1: the real pixels, never the
similar keyframe.** Only the arrival end is the next keyframe. The opening keyframe starts clip 1 and nothing else.
`scripts/generate-film.py` does it by itself.

### 2a. The engine decides the path

The 25-second shape comes only from chaining, and chaining works only with an engine that **respects the start image**.

| engine | respects start and end? | path |
|---|---|---|
| fal, Seedance 2.0 | yes, with `image_url` and `end_image_url` (verified) | A |
| Higgsfield, Seedance 2.0 | yes, with start and end image; test the first seam | A if the first seam passes |
| others (Kie, Replicate…) | unknown: intermediaries may reinterpret images | one clip, one seam, then decide |

**Path A, the default**: chain to the reference shape, both ends fixed, every seam measured. Do not shorten the film
to avoid seam work: seams are the craft.

**Path B, the fallback**: if the engine does not respect the start, no chain will give clean seams. Then one shot as
long as the engine allows, fixed to the start and end keyframes, with the whole journey written as one movement,
adding to the prompt *"one single unbroken shot, no cuts, no edits, continuous camera move throughout"*. It is a
rescue, not a style: tell the person instead of silently delivering the short version.

### 2b. The prompt describes the JOURNEY, not the two ends

The most common error is using keyframe descriptions as motion prompts: the clip describes where it already is instead
of travelling to the destination, so it stalls or invents a cut.

> *"Continuing the same descent, travel toward the dark opening of the flower"* moves.
> *"The subject rests at the starting point"* does not.

Two free checks, done by `scripts/check-direction.py`:
- **shape**: N keyframes = N−1 clips; no clip with id `kf…`;
- **destination words**: each clip prompt names something of the arrival keyframe that is not in the start one.

### 2c. One direction

The whole film has **one vector**, declared in one sentence before writing clips ("the camera only goes further in").
Every clip continues it. One reversal is allowed if the reversal IS the story, declared with `reversal_at`. The check
knows four families: in (also "down" in a descent film), out (also "up"), left, right.

### 2d. The chain by hand with a connector (e.g. Higgsfield)

If the engine is used through connector tools instead of the script, the contract is identical and you run it, one
clip at a time:

1. clip 1: start = keyframe 1, end = keyframe 2, duration 5, audio off;
2. download the clip into `film/clips/c1.mp4`, record the job id in `film/jobs.json` **at once**;
3. `python3 scripts/check-continuity.py film/clips/c1.mp4` must PASS;
4. extract the last frame: `ffmpeg -sseof -0.25 -i film/clips/c1.mp4 -update 1 film/clips/c1-last.png`;
5. clip 2: start = `c1-last.png`, end = keyframe 3; then
   `python3 scripts/check-seam.py film/clips/c1.mp4 film/clips/c2.mp4`;
6. and so on. Never two clips in parallel.

## 3. Reading SSIM without crying wolf

SSIM is a number from 0 to 1 measuring how structurally similar two images are.

**Seams** (thresholds in `film-config.json`): 0.88 and above passes; between 0.80 and 0.88 look at it in motion;
below 0.80 is almost always a cut. Important exception: chaotic textures (clouds ~0.66, embers and sparks ~0.72, water
reflections ~0.60) can be perfect with low numbers. **The number says where to look; the side-by-side decides.**

**Inside a clip** the absolute value does not matter: fast, perfect motion lowers SSIM. The curve shape matters: a cut
is a sudden drop versus neighbours (below 60% of the local median or more than 0.35 under it); a freeze is a value near 1.

The most frequent real failure is **colour or geometry drift** (an invented sunrise, a new horizon). Fix by
regenerating with: *"Continue the exact same shot from the reference frame, identical framing, identical colour grade.
Do not change the colour grade."*

**Fades over a bad seam: forbidden.** Scrolling lets people stop exactly on the seam, and the mask shows at once. Fix,
don't hide.

## 4. Costs

- Audio always off: on fal it is on by default (the scripts turn it off).
- The person chooses quality; default 1080p for the final film.
- Quote with calculation first, provider dashboard for actuals after.
- If a job fails server-side, check billing status before re-launching.
- Redo only what is needed: a rejected clip is regenerated alone, then the seam with the next clip is re-checked (its
  last frame changes).

## 5. Assembly

`scripts/assemble-film.py` does everything: removes the duplicate frame at each seam, encodes with `-fps_mode vfr`
(constant rate would pad duplicate frames at seams: frozen scroll zones), extracts **every** frame at native rate,
samples the seam colour and writes `film.json`. If too heavy, reduce width and quality, **never the frame count**:
half the frames means half the smoothness.

## 6. Why the engine does not stutter

- canvas and pre-extracted JPEGs, never scrubbing a `<video>` (seeking stutters);
- a window of frames decoded ahead off the main thread, sized to a memory budget (`engine/decoded-frame-window.js`);
- smooth playhead (`engine/playheads.js`), DPR capped at 1;
- jank measured from times between draws (95th percentile and maximum), never from average FPS.
