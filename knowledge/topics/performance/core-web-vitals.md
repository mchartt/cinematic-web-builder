---
title: Core Web Vitals and how to pass them
area: performance
aliases: [cwv, lcp, inp, cls, page speed, lighthouse, crux, sito lento, velocita del sito, caricamento lento, prestazioni]
---
# Core Web Vitals and how to pass them

| Metric | Measures | Good | Poor |
|---|---|---|---|
| **LCP** Largest Contentful Paint | loading of main content | ≤ 2.5 s | > 4.0 s |
| **INP** Interaction to Next Paint | responsiveness to input | ≤ 200 ms | > 500 ms |
| **CLS** Cumulative Layout Shift | visual stability | ≤ 0.1 | > 0.25 |

Assessed at the **75th percentile** of real visits (field data, CrUX), mobile and desktop
separately. Since Safari 26.2 (Dec 2025) LCP and INP are measurable in all major engines.
Diagnostics: TTFB (≤ 0.8 s), FCP (≤ 1.8 s), TBT in the lab.

## Fixes by metric

- **LCP**: fast TTFB (static/CDN), LCP image discoverable in HTML with `fetchpriority="high"`,
  no lazy-loading it, AVIF/WebP at the right size, preload the critical font, inline critical CSS
  for heavy pages, avoid client-rendered heroes.
- **INP**: less JavaScript; break long tasks (`scheduler.yield()`, `requestIdleCallback`); avoid
  heavy work in input handlers; debounce; use CSS for animations; audit third-party scripts.
- **CLS**: width/height on images and video, reserved space for embeds and ads, font fallback
  metrics (`size-adjust`), no content inserted above existing content, animations with transform.

## Measure

Lab: Lighthouse (in CI with budgets), WebPageTest. Field: CrUX/PageSpeed Insights, Search Console,
`web-vitals` library sending to your analytics. Lab passes do not guarantee field passes.

## Sources

- web.dev "Defining Core Web Vitals thresholds" (updated May 2025), "New to the web platform in December 2025";
  corewebvitals.io guide (2026).
