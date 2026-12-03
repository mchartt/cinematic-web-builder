---
title: Performance budgets
area: performance
aliases: [budget, page weight, javascript budget, lighthouse ci, size limit, budget di prestazioni, peso della pagina, limiti di peso]
---
# Performance budgets

Set budgets in `docs/goals.md` (non-functional requirements) and enforce them in CI.

| Resource (first load, mobile, compressed) | Brochure / landing | Cinematic | Web app (after login) |
|---|---|---|---|
| HTML | ≤ 50 KB | ≤ 50 KB | — |
| CSS | ≤ 50 KB | ≤ 80 KB | ≤ 100 KB |
| JavaScript | ≤ 100 KB | ≤ 250 KB (+ frames streamed later) | ≤ 300 KB, split by route |
| Fonts | ≤ 150 KB | ≤ 200 KB | ≤ 150 KB |
| Images above the fold | ≤ 250 KB | ≤ 400 KB poster | — |
| Requests | ≤ 40 | ≤ 60 | — |
| LCP (p75 mobile) | ≤ 2.0 s | ≤ 2.5 s | ≤ 2.5 s |
| Lighthouse performance | ≥ 90 | ≥ 80 | ≥ 85 |

Enforce with Lighthouse CI assertions or `size-limit`. When a feature breaks the budget, remove
something else or record the exception in an ADR.

## Sources

- web.dev performance budgets guidance; the plugin `verify` skill.
