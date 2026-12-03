---
title: Loading web fonts fast and stably
area: typography
aliases: [font-display, woff2, preload, fout, foit, font subsetting, size-adjust, font lenti a caricarsi, caricamento dei font]
---
# Loading web fonts fast and stably

## Rules

- Self-host **WOFF2** only; subset to the scripts you need (`unicode-range`).
- Use **variable fonts** when you need 3+ weights; otherwise static files.
- `font-display: swap` for text (shows fallback first) or `optional` for non-critical display text.
- **Preload** only the 1–2 files used above the fold:
  `<link rel="preload" href="/fonts/inter-var.woff2" as="font" type="font/woff2" crossorigin>`.
- Reduce layout shift with a metric-matched fallback:

```css
@font-face {
  font-family: "Inter Fallback";
  src: local("Arial");
  size-adjust: 107%;
  ascent-override: 90%;
  descent-override: 22%;
  line-gap-override: 0%;
}
body { font-family: "Inter", "Inter Fallback", system-ui, sans-serif; }
```

- Budget: ≤ 2 families, ≤ 4 files, ≤ 150 KB total for fonts on first load.
- Avoid loading from third-party font CDNs in the EU without consent analysis (IP transfer; a
  German court fined a site for Google Fonts in 2022). Self-host.

## Sources

- web.dev articles on font best practices; `open/webdev-learn/css/typography.md`.
