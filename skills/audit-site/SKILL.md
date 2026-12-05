---
name: audit-site
description: "Read-only audit of any website (a URL or a code folder): design and craft, UX and content, accessibility (WCAG 2.2 AA), performance (Core Web Vitals and budgets), SEO, security headers and exposure, privacy and cookies, code quality when the code is available. Produces a prioritised report with evidence and effort estimates. Triggers: \"audit my site\", \"how good is this site\", \"check this URL\", \"why is my site slow\", \"site review\", \"analizza il sito\", \"diagnosi del sito\"."
metadata:
  version: "3.6.1"
---

# Audit site (read-only)

Reply in the user's language. Never change the site in this lane. Never run intrusive security
tests against a site the person does not own or is not authorised to test.

## Inputs
A URL (and confirmation the person owns or is authorised to audit it) and, if available, the code
and analytics access. Create `docs/audit.md` from `../../shared/templates/audit.md`.

## Checks (run independent ones in parallel)

| Area | How | Who |
|---|---|---|
| Live page health | `node ../../shared/scripts/check-page.mjs checks <url> --widths 1440,390` (console errors, broken resources, overflow, axe-core) on home + top pages | you / `qa-tester` |
| Screenshots | `check-page.mjs photos` top, middle, bottom at 1440 and 390 | you |
| Design and craft | screenshots + `cinematic-ui/scripts/tells-check.mjs --mode site` | `design-critic` |
| UX and content | top tasks walk-through, heuristics (`knowledge` ux/usability-heuristics) | `ux-expert` |
| Accessibility | axe results + keyboard pass + WCAG 2.2 new criteria | `qa-tester` |
| Performance | Lighthouse mobile; field data from PageSpeed Insights/CrUX when the site has traffic | `qa-tester` |
| SEO | titles, metas, headings, canonical, sitemap, robots, structured data, indexability | you |
| Security (passive) | response headers, TLS, mixed content, exposed files (`/.git`, `/.env`), third-party scripts, outdated libraries | `security-reviewer` |
| Privacy | cookies before consent, consent banner behaviour, policy present | you |
| Code (if available) | `code-metrics.mjs`, dependency audit, structure | `engineering-reviewer` |

## Severity

Definitions in `../../shared/quality-gates.md` ("Severity of findings"). Cut-offs for the measured areas,
so two audits of the same site agree:

| Area | Blocking | Material | Minor |
|---|---|---|---|
| Core Web Vitals (p75 mobile, field data if available, else lab) | LCP > 4 s, INP > 500 ms or CLS > 0.25 | LCP 2.5–4 s, INP 200–500 ms or CLS 0.1–0.25 | good but over the project budget |
| Accessibility | any axe serious/critical; text contrast under AA; a task impossible by keyboard | axe moderate; focus not visible; missing alt on content images | best-practice notices |
| Security (passive) | no HTTPS or mixed content on forms; exposed `/.git`, `/.env`, backups or keys; library with a known exploited CVE | no CSP, HSTS or frame protection; outdated library with a CVE | other missing headers |
| Privacy (EU visitors) | non-essential cookies or trackers before consent; no privacy policy | consent banner without an equal "reject" | policy out of date |
| SEO | site or key pages not indexable (robots, noindex, canonical to another site) | missing or duplicate titles and descriptions; no sitemap | structured data missing |
| Design and UX | a Must task fails or the main call to action is hard to find | inconsistent system, weak hierarchy, template tells | polish |

When evidence is missing (no field data, no code), say so in the finding instead of guessing a severity.

## Report

Findings ordered by severity (blocking, material, minor), each with: evidence (screenshot, number,
file:line), impact on visitors or business, fix, effort (S/M/L). Start with a 5-line executive
summary and three quick wins. Baseline numbers table for later comparison. Offer next lanes:
`change-site` for fixes, `redesign-site` if problems are structural, `secure-site` for security findings.
