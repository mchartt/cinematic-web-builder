---
name: verify
description: "Checks a website before publishing with a chain of automatic and visual checks: build, console errors and broken resources, layout on desktop and phone, accessibility (axe-core + keyboard), structure and SEO, placeholder or trick-revealing copy, AI-tells and template look (Cinematic UI tells-check), motion proof and scroll smoothness, user-story paths, performance budget, security headers, extensibility test, legal duties. Produces a report and fixes defects. Triggers: \"check the site\", \"is it ready?\", \"verify before publishing\", \"any errors?\", \"test the site\", \"accessibility\", \"why does scrolling stutter?\", \"controlla il sito\". Phase 8 of build-site; produces docs/verify.md."
metadata:
  version: "3.6.1"
---

# Verify the site

Goal: zero blocking defects before publishing, proven with scripts and screenshots, not impressions. Rule:
**everything measurable is measured**, and every surprising number (good or bad) is confirmed by looking at
a screenshot. Reply in the user's language.

One-time setup: `cd ../../shared/scripts && npm install`.

In studio mode `qa-tester` runs the chain (test plan, automated tests, numbers against NFRs) and
`design-critic` does the final design critique; you arbitrate and fix. Gate: `../../shared/quality-gates.md`
(phase 8).

Start the production build locally **in the background** (Astro: `npm run build` then
`npm run preview -- --port 4321 &`; Next.js: `npm run build && npm run start -- -p 4321 &`; HTML:
`python3 -m http.server 4321 &` in the site folder), check it answers with curl, stop it at the end.

## The check chain

Each link adds problems to the report; none stops the others (Chain of Responsibility). Run all, then fix.

| # | Check | How | Blocking if |
|---|---|---|---|
| 1 | **Build and code** | `npm run lint`, `npm run check`, `npm run build` | any error |
| 2 | **Live page** | `node ../../shared/scripts/check-page.mjs checks <url> --widths 1440,390 --report docs/verify-technical.json` for each main page | console errors, broken resources or images, horizontal overflow, serious or critical accessibility violations, missing lang/title/viewport |
| 3 | **Copy** | `node ../../shared/scripts/check-copy.mjs <build folder>` (+ `--profile film` for cinematic sites) | exit code 1 (placeholders, lorem ipsum, trick-revealing text) |
| 4 | **Screenshots** | `check-page.mjs photos` at 1440×900 and 390×844, top, middle and bottom of each main page; **look at them** | anything broken, unreadable or cropped |
| 5 | **AI-tells and template look** | `node ../cinematic-ui/scripts/tells-check.mjs <url> --mode site` (and `--mobile`); web apps `--mode app` + `../cinematic-ui/scripts/app-screening.mjs --strict` | strict failures |
| 6 | **Motion proof** (animated/cinematic) | on the served URL: reload, scroll; at progress 0, 0.25, 0.5, 0.75, 1 record a non-zero change in camera, geometry or state and a cut; operate the main control; `../cinematic-ui/scripts/screening.mjs` and `--reduced` | motion does not run, or reduced cut hides content |
| 7 | **Smoothness** (animated/cinematic) | `check-page.mjs jank <url>` | max long frame over 50 ms |
| 8 | **Paths** | walk the scenarios of `docs/goals.md` on the site (browser if available, or screenshots and simulated clicks); really submit a test form if the service allows | a Must story cannot be completed |
| 9 | **Keyboard** | Tab from start to end of the home: every control reachable, focus visible and not hidden by sticky elements, logical order | unreachable element |
| 10 | **Reduced motion** | screenshots with `prefers-reduced-motion: reduce`: no travel, full content | hidden content or heavy animation |
| 11 | **Performance budget** | Lighthouse mobile (`npx lighthouse <url> --only-categories=performance,accessibility,seo,best-practices --output=json`) vs the budget in `docs/goals.md`; LCP element correct, no lazy LCP | budget exceeded without an ADR |
| 12 | **Security baseline** | headers present (preview host or local config), no secrets in the bundle (`grep` for key patterns in the build), `npm audit --omit=dev`, third-party scripts allowed by CSP | missing headers on production config, secret found, high/critical vulnerability |
| 13 | **Extensibility** | table in `docs/architecture.md`: each change touches the expected files | a typical change needs several components |
| 14 | **Legal and privacy** | duties in `docs/site-type.md`: pages present, VAT number if due, accessibility statement if EAA scope, no non-essential cookie before consent (network requests on first load) | missing duty |
| 15 | **Weight** | `python3 ../../shared/scripts/estimate-traffic.py --folder <build> --visits <estimate>` | (informative: drives hosting) |
| 15b | **3D** (sites with 3D models) | `node ../model-3d/scripts/check-3d-budget.mjs <glb> --tier phone` and `--tier desktop` for every shipped GLB; FPS median while turning on real hardware (`window.__model3d` pattern); poster shown with WebGL off; reduced motion stops autorotation; CSP allows WebAssembly if decoders are used | budget exceeded without an ADR, phone FPS < 30, no fallback |
| 16a | **Automated tests** | `npm test` and, if present, `npx playwright test` (Must stories at 1440 and 390 with axe) | any red test |
| 16b | **Code metrics** | `node ../../shared/scripts/code-metrics.mjs site/src --json docs/metrics.json` | (informative: thresholds exceeded are judged and justified) |
| 16c | **Design** | `/cinematic-web-builder:impeccable audit` on main pages, then `design-critic` on screenshots | unresolved blocking or material finding |

For cinematic film sites add `../scroll-film/SKILL.md` F4 checks (coherent transformation 0%→100%, seams).

## Fix

1. Fix blocking issues first, starting with those causing others.
2. **Fix the site, not the check.** If a check is wrong (false alarm), tell the person with evidence
   (screenshot, reason) and note it in the report; never change rules to make it pass. If a rule is often
   wrong, propose improving it in the plugin.
3. After fixes, re-run the **whole** chain (a fix can break something else).

## Report

`docs/verify.md`: date, version (commit), result per link, numbers vs the NFRs in `docs/goals.md`, problems
found and how they were fixed, justified false alarms, main screenshots (file paths), weight and traffic
estimate. Summary to the person in 5 lines: ready or not, what was fixed, what remains (non-blocking).
