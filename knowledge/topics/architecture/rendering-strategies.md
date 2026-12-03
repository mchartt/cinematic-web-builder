---
title: Rendering strategies: static, server, islands, edge
area: architecture
aliases: [ssg, ssr, isr, csr, spa, mpa, islands, edge rendering, static site, hydration, sito statico, rendering lato server, generazione statica]
---
# Rendering strategies

| Strategy | What happens | Best for | Cost |
|---|---|---|---|
| **Static (SSG)** | HTML built at deploy | brochures, portfolios, blogs, docs, landing pages | rebuild to change content |
| **Static + islands** (Astro) | static HTML, JS only for interactive parts | most marketing sites | islands need care to share state |
| **ISR / on-demand revalidation** | static pages rebuilt in the background | catalogues, large blogs | platform-specific |
| **SSR** | HTML per request on a server | personalised pages, auth, fresh data | server cost, latency, ops |
| **Edge SSR** | SSR near the user | global audiences, light logic | limited runtime APIs |
| **CSR / SPA** | browser renders from JS | app-like tools behind login | slow first load, SEO work |
| **Hybrid** (Next.js App Router, Astro server islands) | per-route choice | apps with marketing pages | complexity |

## Decision rules

1. Default to **static + islands**: fastest, cheapest, most secure (no server to attack).
2. Add server rendering per route only when content depends on the request (user, cookies, live stock).
3. Avoid SPA for public content; if you need app-like navigation, use view transitions on an MPA.
4. JavaScript budget on public pages: ≤ 100–150 KB compressed on first load.

## Sources

- Astro and Next.js documentation; web.dev "Rendering on the web".
- Moreb, *Design and Implementation of Software Engineering for Modern Web Applications* (basic web technologies). See [reading guide](../../library/software-engineering-web-applications.md).
