---
title: Loading strategy, JavaScript cost and caching
area: performance
aliases: [critical path, preload, defer, code splitting, cdn, cache-control, third party scripts, cache, caricamento, sito lento al primo accesso]
---
# Loading strategy, JavaScript cost and caching

## Critical path

HTML first, with critical CSS; `<script type="module">` or `defer` for scripts; preload only the
LCP image and 1–2 fonts; `preconnect` to unavoidable third-party origins; no render-blocking
third-party CSS.

## JavaScript cost

JS costs download + parse + compile + execute on slow CPUs. Ship less: static HTML, islands,
code splitting per route, dynamic `import()` for rare features, remove unused libraries, prefer
CSS for UI states. Third-party tags (chat, tag managers, A/B tools) are the most common INP
killers: load after interaction or consent, or drop them.

## Caching

- Hashed assets: `Cache-Control: public, max-age=31536000, immutable`.
- HTML: `Cache-Control: no-cache` (revalidate) or short `s-maxage` at the CDN with
  `stale-while-revalidate`.
- APIs: `ETag` + `max-age` where data allows.
- Serve from a CDN close to users; HTTP/2 or HTTP/3; Brotli compression.
- Speculation rules (`<script type="speculationrules">`) prefetch/prerender likely next pages in Chromium.

## Sources

- *How To Website Design 2026* (speed optimisation); web.dev performance articles; `open/webdev-learn/images/`.
