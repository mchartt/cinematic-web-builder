# Profile: blog or magazine

Content published regularly: articles, guides, news. It works only if **someone will really write**
consistently: ask that first.

## Typical sitemap
Home (latest articles, featured, categories) → Article (title, author, date, reading time, table of
contents for long articles, related articles, subscribe) → Category/Tag → Author → Archive → Search →
Newsletter → About, Contact, legal.

## Features
| Feature | Priority | Notes |
|---|---|---|
| Write without touching code | Must | Markdown on GitHub or a Git-based CMS (Keystatic, Decap) |
| Per-article SEO (title, description, share image, `Article` structured data, author) | Must | metadata builder |
| RSS feed and sitemap | Must | Astro generates them |
| Newsletter signup | Should | external service behind an adapter; double opt-in in EU |
| Search | Should | static (e.g. Pagefind) without a server |
| Comments | Could | external services, moderation, spam protection |

## Technology
Astro with content collections; images optimised automatically.

## Duties
Rights on images and quotes; privacy for the newsletter (explicit consent); cookies if third-party
services. Rich-text from editors is sanitised on output (knowledge `security/xss-injection-and-output-encoding`).

## Questions
1. Who writes, how often, how comfortable with technical tools?
2. Which topics, for which reader? Articles already written?
3. Newsletter: existing service? Which?
