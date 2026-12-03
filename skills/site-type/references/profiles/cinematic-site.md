# Profile: cinematic site

A brand or product told with **a film that advances as you scroll** and then dissolves into content:
perfume, wine, cars, fashion, architecture, product launches, creative studios. Built with `scroll-film`
(frame-sequence films) and/or `cinematic-ui` (kit, creative engine). It is mainly a **motion level**: it
combines with other types (a restaurant with a cinematic entrance, a launch landing page).

## Typical structure
Film (one journey in 4–6 chapters, 3–5 short overlaid texts) → seamless passage into content →
collection or product → manifesto or story → proof → main action → contacts and social.

## Features
| Feature | Priority | Notes |
|---|---|---|
| The film (Lane A code-only or Lane B generated) | Must | see `scroll-film` |
| Composed still cut for reduced motion | Must | the engine and kit handle it |
| Vertical variant for phones | Should | costs a second film |
| Progressive loading with a true progress bar | Must | the film is heavy |
| Content below the film at the film's quality | Must | `scroll-film/references/finishing.md` §3 |
| Motion proof on the served URL | Must | Cinematic UI screening |

## Cost and weight
Lane B: about $17 for 25 s at 1080p on fal, plus regenerations. 15–40 MB per visit: drives hosting (see `deploy`).

## Typical mistakes
Texts narrating the camera instead of the product; disconnected chapters (not a journey); flat page
below the film; no phone version; a free host that runs out of bandwidth; motion that hides the
headline or the main action.

## Questions
Film questions are in `scroll-film/SKILL.md` F0 (journey, lane, engine, quality, phone).
