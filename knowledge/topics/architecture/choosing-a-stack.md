---
title: Choosing a stack in 2026
area: architecture
aliases: [tech stack, framework choice, astro vs nextjs, wordpress, shopify, headless cms, quale tecnologia, quale framework, scegliere il framework, wordpress o codice]
---
# Choosing a stack in 2026

Decide with the client's **operating reality**: who edits content, how often, budget for hosting,
need for commerce or accounts, skills of whoever maintains it.

| Situation | Recommended | Why |
|---|---|---|
| Brochure, portfolio, landing, event | **Astro** (or plain HTML for 1–3 pages) | static, fast, content collections, islands |
| Blog / magazine with editors | Astro + headless CMS (Decap, Sanity, Storyblok, Payload) or WordPress | editors need a UI |
| Shop < 50 products, simple | Shopify (hosted) or Astro + Snipcart/Stripe Checkout | payments and tax handled |
| Shop with custom logic | Next.js + Shopify/Medusa/Saleor headless | flexibility |
| Web app, dashboards, accounts | Next.js (App Router) or SvelteKit + Supabase/Postgres | server logic, auth |
| Client must edit everything alone, low budget | WordPress (managed host) or a site builder | ecosystem, training |
| Cinematic one-pager | Astro or HTML + GSAP/Lenis + canvas | full control of motion |

Always check current versions and licences on the web at decision time; record the decision in an ADR.

## Red flags

Choosing by hype; a framework nobody on the team can maintain; server rendering for content that
never changes; a CMS for a site edited once a year (markdown files in Git are enough).

## Sources

- *How To Website Design 2026* (hosting, environment, WordPress building); the plugin's `shared/tech-choice.md`.
