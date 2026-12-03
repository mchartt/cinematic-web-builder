# Reference structure: HTML, CSS and JavaScript without a framework

For one page (landing, one-page scroll-film) without content that changes often. No install, no build:
the browser reads the files as they are.

## Folders and responsibilities

```
site/
├── index.html                    page structure and copy (semantic HTML)
├── content.json                  (optional) editable texts and data without touching HTML
├── styles/
│   ├── tokens.css                design tokens
│   ├── base.css                  base rules, typography
│   └── sections.css              section styles (one section = one commented block)
├── scripts/
│   ├── main.js                   entry point: starts modules in the right order
│   ├── motion/                   animations (see scroll-film/references/lane-a-code.md, cinematic-ui kit)
│   ├── scroll-film/              film engine (copied from scroll-film/engine)
│   └── services/                 contact-form.js (form service adapter)
├── assets/                       optimised images, fonts, icons
├── film/                         frames and film.json (scroll-film Lane B only)
└── _headers                      security headers (Netlify, Cloudflare Pages)
```

## Rules

1. JavaScript as **modules** (`<script type="module" src="scripts/main.js">`), one file per
   responsibility, no globals.
2. Libraries from a CDN only for prototypes; for release copy them locally (`scripts/vendor/`) so the
   site does not depend on someone else's server (supply chain, CSP `script-src 'self'`).
3. When repeated sections grow or more pages are needed, it is time to move to Astro: say so instead of
   copy-pasting blocks.
4. Development contract (`?jump`, `window.__ready`) when there are scroll-linked animations.
