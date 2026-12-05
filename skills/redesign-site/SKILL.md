---
name: redesign-site
description: "Redesigns an existing website without losing what works: audit first, content inventory, decision between refresh and full redesign, new direction with the plugin's design process, URL map with 301 redirects, SEO and analytics parity, side-by-side screening of old and new, staged launch. Triggers: \"redesign my site\", \"our site looks old\", \"new look for the website\", \"rebuild the client's site\", \"rifai il sito\", \"restyling del sito\", \"nuovo design\"."
metadata:
  version: "3.6.1"
---

# Redesign site

Reply in the user's language. Diagnosis, then proposal, then work. Never "redo everything" without evidence.

## 1. Audit
Run `audit-site` on the current site (URL or code). Output: `docs/audit.md` with findings by
severity and the baseline numbers (Core Web Vitals, Lighthouse, accessibility violations,
traffic and conversions if analytics are available, top landing pages and queries from Search Console).

## 2. Content and URL inventory
Crawl the site (sitemap, internal links): every URL, title, purpose, traffic, inbound links,
keep / merge / drop. Save `docs/url-map.csv` with `old_url,new_url,status` (301 for moved, 410 for
removed with no replacement). Pages with traffic or links are never dropped without a redirect.

## 3. Refresh or redesign (the person chooses)
- **Refresh**: keep identity, structure and URLs; fix hierarchy, type, colour, components,
  accessibility and speed. Faster, lower risk.
- **Redesign**: the old look becomes a reference to beat, not to retouch; new direction, possibly
  new structure and stack.
Show both with cost, time and risk in one table.

## 4. Run the pipeline from the right phase
- Refresh: `design` (direction constrained by brand) → `build` → `verify`.
- Redesign: `build-site` from phase 2 (goals updated with the audit baseline as starting values),
  reusing the existing brief and content inventory.

## 5. Parity checks before launch
- Every row of `docs/url-map.csv` resolves (script or `check-page.mjs`), no chains of redirects.
- Titles, meta descriptions, structured data, canonical and hreflang carried over or improved.
- Analytics and conversion events re-installed and tested; Search Console verified.
- Side-by-side screenshots old vs new at 1440 and 390 for the top 10 pages; `design-critic` judges.
- Performance and accessibility at least as good as the baseline.

## 6. Launch and watch
Staged launch (preview URL for the client, then production in a low-traffic window), rollback
ready, monitor 404s, Search Console coverage and conversions daily for two weeks, weekly for two
months. Record results against the baseline in `docs/audit.md`.
