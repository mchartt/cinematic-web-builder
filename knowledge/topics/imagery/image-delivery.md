---
title: Image formats and responsive delivery
area: imagery
aliases: [avif, webp, srcset, sizes, lazy loading, responsive images, picture element, immagini pesanti, ottimizzare le immagini, foto lente a caricarsi, formati immagine]
---
# Image formats and responsive delivery

## Formats

| Content | Format |
|---|---|
| Photos | AVIF (best), WebP fallback, JPEG last resort |
| Logos, icons, illustrations with flat colour | SVG (optimise with SVGO) |
| Screenshots with text | WebP lossless or PNG |
| Animation | video (MP4/WebM) not GIF |

## Markup

```html
<picture>
  <source type="image/avif" srcset="/img/hero-800.avif 800w, /img/hero-1600.avif 1600w, /img/hero-2400.avif 2400w" sizes="100vw">
  <img src="/img/hero-1600.webp" srcset="/img/hero-800.webp 800w, /img/hero-1600.webp 1600w, /img/hero-2400.webp 2400w"
       sizes="100vw" width="2400" height="1350" alt="Chef plating risotto at the pass"
       fetchpriority="high" decoding="async">
</picture>
```

- Always set `width` and `height` (or `aspect-ratio`) to prevent layout shift.
- `loading="lazy"` for below-the-fold images only; never for the LCP image.
- `sizes` must match the layout or the browser downloads too much.
- Budget: hero ≤ 200 KB, other images ≤ 100 KB, total page images ≤ 1 MB on mobile.

The plugin script `shared/scripts/optimise-images.py` produces AVIF/WebP in several widths.

## Sources

- `open/webdev-learn/images/` (complete web.dev Images course).
