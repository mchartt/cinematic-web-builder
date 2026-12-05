---
name: scroll-film
description: "Builds a scroll-film website: the top of the page is one continuous cinematic shot that advances as the visitor scrolls and then dissolves into content. Two lanes: pure-code motion (GSAP/Lenis or the Cinematic UI kit, free) or a film generated with an image-to-video engine (Seedance 2.0 on fal, Higgsfield connector or CLI) chained clip by clip and projected on canvas. Triggers: \"scroll film\", \"cinematic website\", \"scrollytelling\", \"site that moves as you scroll\", \"one continuous shot\", \"scroll-driven video website\", \"sito film\". Part of cinematic-web-builder: usually called by build when the motion level is cinematic. NOT for slides, static brochure sites or HTML explainers."
metadata:
  version: "3.6.1"
---

# Scroll-film

A scroll-film is a flipbook: the visitor's scroll is the thumb flipping the pages. The top of the site is
**one camera journey without cuts** (e.g. from a field at night, into a flower, to a perfume bottle), which stops
when scrolling stops and then fades into the rest of the site.

This skill is a **process**, not a template: every site is designed from scratch for its brand. Reusable code
exists (the engine in `engine/` and the scripts in `scripts/`); the design does not. Reply in the user's language.

## Before starting

1. Read `../../shared/common-rules.md` (always apply) and `../../shared/question-protocol.md`.
2. Read `docs/state.md`, `docs/brief.md`, `docs/goals.md`, `docs/site-type.md`, `docs/design.md` if they exist:
   **never re-ask answered questions**. If called alone (without the full path), first ask the essential brief
   questions (what the brand is, for whom, feeling, main action) with `../interview/SKILL.md` in short mode.
3. Check tools: `bash ../../shared/scripts/environment.sh --film`. If something is missing, say so now and guide
   installation: never fail halfway for a prerequisite that could be checked at the start.
4. References (read when the phase needs them):
   - `references/playbook.md`: the law of the shoot (Lane B);
   - `references/engine.md`: how the engine is mounted in the page (both lanes);
   - `references/lane-a-code.md`: pure-code motion vocabulary;
   - `references/finishing.md`: the details that decide whether it looks expensive;
   - `film-config.json`: **the single source of thresholds and sizes** (seams, continuity, widths);
   - Cinematic UI (`../cinematic-ui/`): creative engine, film grammar, editing and motion, motion proof.

## Phase map

```
F0 Film questions ─ F1 Concepts + critique ─ F2 Lane A or Lane B ─ F3 Page ─ F4 Verify
```

Show the map with the current phase at the start of each phase (common rule 4.4).

## F0. Film questions

Only those missing from the project documents. Every creative question has a "you decide" option: if the person
delegates, decide and record it in `docs/decisions.md`.

1. **The journey.** "Where does the camera start and where does it end? It is the heart of the site: the
   transformation from one image to another." Example: *moonlit field → inside a flower → a golden drop → the
   bottle*. If they have no ideas, propose three journeys drawn from the brief.
2. **Real video or pure-code motion?** Explain:
   - *Pure code (Lane A, recommended with zero budget or when needed today)*: shapes, type and images moving with
     scroll. Free, light, no account.
   - *Generated film (Lane B)*: a real AI-generated video projected frame by frame. The distinctive look. It costs
     (point 4), weighs tens of MB per visit (matters for hosting), needs a video engine.
3. **(Lane B) Which engine.** In order of preference:
   - **fal, Seedance 2.0** (reference): needs `FAL_KEY`. Check with
     `bash ../../shared/scripts/key-present.sh FAL_KEY` (says only present/absent).
   - **Higgsfield**: if the Higgsfield connector is connected (search its tools with ToolSearch) or its CLI is installed.
   - Other engines: only if they can fix **both** the first **and** the last frame (`references/playbook.md` §2a).
     An engine fixing only the start does not allow the chain: the film shrinks to one shot of at most 15 seconds.
     Say so before the choice.
   - **No engine**: do not stop. Offer Lane A straight away, and if they want the real film guide fal setup step by
     step with `../setup/SKILL.md` §4 (account, key in `.env`, verification). Never ask to paste the key in chat.
4. **(Lane B) Quality and cost.** Default: **5 clips × 5 seconds = 25 seconds** at 1080p. Show the calculation (from
   `../../shared/costs-and-services.md`): about $0.68 per second at 1080p on fal → **about $17** for the film, plus
   about $3.40 for each clip redone; at 720p about $7.60. Offer a 480p draft only if they want to see the journey
   spending very little first. A longer journey: **more clips, not longer clips**.
5. **(Lane B) Phone.** "On a phone, held vertically, a landscape film loses its sides or becomes small. Do you also
   want a vertical version?" It costs as much as a second film; without it, the engine adapts automatically (fills
   while the crop is modest, then shows everything with bars).
6. **What comes after the film**: `docs/site-type.md` and `docs/goals.md` already say (sections and main action).
   Ask only if missing.

## F1. Concepts (before building anything)

Develop **2 or 3 named concepts** with the Cinematic UI creative engine (`../cinematic-ui/references/creative-engine.md`)
and, when it helps, a sourced film mechanism (`../cinematic-ui/references/film-research.md`, `film-grammar.md`):

- the **recommended first**, marked "(Recommended)";
- for each a **concrete walk-through**: what the visitor sees at the top, what happens scrolling, what each chapter
  shows, how the film dissolves into content;
- lane, number of chapters/clips, estimated cost (Lane B).

**Independent critique, mandatory.** Before showing them, the concepts are attacked by something that did not write
them: `design-critic` (or a clean-context sub-agent) given **only** brief and concepts, never your reasoning or your
preference. Ask it to (a) attack each concept: is the journey readable? memorable? feasible in N clips? does the
transformation really transform or is it disconnected scenes in a row? (b) propose an angle you did not consider.
Without sub-agents, write the critique in a separate pass as a sceptical creative director, and say so. It is a
strategy critique, not a design one: you arbitrate and you sign. Cite the outcome in one line.

Let the person choose or mix. Record in `docs/design.md` and `docs/decisions.md`.

## F2. Build the "film"

Art direction (palette, fonts, logo) comes from `docs/design.md` (`design`). If missing, do it now following
`../design/SKILL.md` §3.

### Lane A: pure code

If the film's subject is a 3D object the camera moves around (a product reveal), make the object with
`../model-3d/SKILL.md` (Blender, baked PBR, phone and desktop GLB) and drive the camera from scroll here;
the poster from model-3d is the film's first frame and its reduced-motion view.

Follow `references/lane-a-code.md` or the Cinematic UI kit (`../cinematic-ui/kit/reel.js`, `type-fx.js`): pinned
scroll-linked scenes, revealed type, horizontal runs, masks, `data-cut` transitions, arranged to tell the chosen
concept's journey (the F1 walk-through is the storyboard). Ambient animations are created **after** pinned scenes
("order law" in the reference).

### Lane B: generated film

Read `references/playbook.md` first: it is this lane's law.

**B1. Storyboard.** Write `film/storyboard.json` (format in `scripts/storyboard.py`): N+1 keyframes, N clips, the
film's **vector** in one sentence ("the camera only goes further in"), one clip = one camera direction, one place,
one light state. Each clip prompt says **how it continues the previous one** and names something of the arrival
keyframe. Prompts in English.

**B2. Free direction check** (before spending): `python3 scripts/check-direction.py film/storyboard.json` must PASS.
Show the storyboard in plain words (one line per clip) and ask for confirmation.

**B3. Quote and confirmation.**
`python3 scripts/generate-film.py film/storyboard.json --engine fal --keyframe-provider <openai|fal>` without
`--confirm` shows only the quote with the calculation. Show it and wait for an explicit yes. To test the whole flow
for free: `--engine local-test --keyframe-provider local-test`.

**B4. Chained generation** (with the yes): same command with `--confirm`. The script generates keyframes in a chain,
then clips in sequence; after **each** clip it checks continuity and seam by itself and **stops** if something is
wrong (exit 2), saying what to look at. Then:
- look at the indicated side-by-side image (with the image reading tool) and the clip;
- a real defect: `--redo <clip>` (the script re-checks the seam with the next clip too, since the last frame changes);
- a false alarm (clouds, sparks, water lower SSIM while continuous): `--accept-seam <clip>` after telling the person.
The script saves every paid job in `film/jobs.json`: re-running after an interruption resumes without paying again.
Never silently switch to a weaker model if a call fails: retry or stop and say so.

*With the Higgsfield connector* (MCP tools instead of the CLI) the contract is identical but you run it, clip by
clip: see `references/playbook.md` §2d.

**B5. Vertical variant** (if chosen in F0.5): 9:16 storyboard with the same journey and grading, same steps B2–B4 in
`film-mobile/`.

**B6. Assembly.**
`python3 scripts/assemble-film.py film/clips/c1.mp4 ... --output site/public/film/desktop --variant desktop`
(and `--variant mobile --compare-with site/public/film/desktop/film.json` for the vertical). It writes frames and
`film.json`, which the engine reads by itself.

**B7. Film head.** Look at the first second frame by frame (`references/finishing.md` §1): if it starts on a still
shot, re-run B6 with `--trim-start <seconds>`, **the same value for both variants**.

**B8. Whole-film continuity**: `python3 scripts/check-continuity.py film/master-desktop.mp4` must PASS.

## F3. The page

Follow `references/engine.md`: HTML structure (tall section + sticky stage + canvas), style,
`createScrollFilm({...})` from `engine/`, overlaid texts (beats), adaptive header, chapter indicator, film → content
seam, development contract. The engine is **copied** into the project (`site/src/scripts/scroll-film/`): never
rewritten. Sections after the film follow `references/finishing.md` §3 and the components of `build`.

**Text over the film sells the brand, it never narrates the trick**: never name the camera, the scroll, the descent.
Beats carry what the image cannot say: the claim, the refusal, the punchline. Someone who cannot see the film must read
every line as an ad for the product. A heading stands alone.

## F4. Verify

Run `../verify/SKILL.md` with the film profile. Film-specific additions:

- `node ../../shared/scripts/check-page.mjs jank <url>`: max under 50 ms;
- screenshots at 0%, each beat, each seam, 100%, on desktop (1440×900) and phone (390×844);
- **judge the transformation, not single beats**: screenshots at 0% and 100% must be the start and end of the same
  journey. If two chapters can be swapped without the page looking broken, it is not a continuous shot: it is a
  stack of sections, and the build failed its premise;
- motion proof on the served URL (Cinematic UI screening) and the reduced-motion still cut;
- `node ../../shared/scripts/check-copy.mjs --profile film site/dist` must exit 0;
- a surprising script result (good or bad) is confirmed by looking at the screenshot.

## Operational traps

- **Never a preview server in the foreground**: start in the background (`nohup … &`), check with curl, stop at the end.
- **Never two writers on the same file** (e.g. two sub-agents on the same page).
- **Long conversations lose instructions**: frame paths, choices and bans live in `docs/state.md` and `docs/design.md`.
- **Each brand gets its own page**: never re-skin a site already made in the same session with another palette. The
  engine is shared infrastructure; the page is not.
- **Weight and hosting**: a 25 s film weighs 15–40 MB per visit. Before deploy, estimate with
  `../../shared/scripts/estimate-traffic.py` and choose hosting accordingly (`../deploy/SKILL.md`).

## End of phase

Update `docs/state.md`, `docs/decisions.md`, `docs/assets.md` (keyframes and clips with real cost) and commit. The
film goes into the recipe (`recipes`): storyboard, prompts, engine, cost and lessons learned.
