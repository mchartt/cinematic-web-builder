# Profile: photo gallery

Photographers, painters, visual artists: **images are the content**. The site must disappear behind
the work, load fast despite the weight and protect quality.

## Typical sitemap
- **Home**: one strong image or sequence, the name, access to series.
- **Series / Galleries**: grid or sequence, full-screen view (lightbox) navigable by keyboard and swipe.
- **Single work** (if sold or described): title, year, technique, size, availability.
- **About / Statement**, **Services** (weddings, portraits, commercial) with price list or "on request", **Contact**.

## Features
| Feature | Priority | Notes |
|---|---|---|
| Images optimised in several sizes and modern formats | Must | `shared/scripts/optimise-images.py`, `srcset`, AVIF/WebP |
| Lazy loading below the fold | Must | `loading="lazy"` except the first image |
| Accessible full-screen view | Must | keyboard, Esc closes, swipe, managed focus |
| Galleries as data | Must | a new series = a folder + a file |
| Print sales | Could | Stripe payment link or print service |
| Protection (light watermark) | Could | no protection is absolute: say so |

## Architecture
Galleries as content collections; one `Lightbox` component reused everywhere; loading and size choice in
one image component (Strategy for lazy or eager).

## Duties
Descriptive alt text for each work; rights and releases for people portrayed; privacy if there is a form.

## Typical mistakes
8 MB images on phones; grids that crop the works; lightbox unusable by keyboard; no way to ask for a quote.

## Questions
1. How many series and images per series? How often do you add work?
2. Are images in high-resolution originals? Where?
3. Do you sell prints or services? How do you want requests?
4. Fine to show images at full quality, or limit it?
