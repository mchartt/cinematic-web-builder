---
title: Hosting, domains, DNS and deployment
area: operations
aliases: [hosting, domain, dns, deploy, ci cd, vercel, netlify, cloudflare pages, github pages, mettere online il sito, dove pubblicare, dominio, hosting, quanto costa]
---
# Hosting, domains, DNS and deployment

## Hosting choice

| Site | Good fits (2026) |
|---|---|
| Static / Astro | Cloudflare Pages (generous free tier, commercial use allowed), Netlify, Vercel (Hobby is non-commercial), GitHub Pages (no server, public repos on free plan) |
| SSR / Next.js | Vercel, Netlify, Cloudflare Workers (OpenNext), Render/Railway/Fly for containers |
| WordPress | managed WordPress hosts with backups and staging |
| Shop | Shopify, or headless on the above |

Check current pricing and terms at decision time; record in an ADR.

## Domain and DNS

Buy from a reputable registrar; enable auto-renew and registrar lock; keep the account in the
client's name with 2FA. Apex + `www` with one canonical and 301 from the other. Email records:
SPF, DKIM, DMARC (start `p=none`, move to `quarantine`). CAA record for certificate authority.

## Deployment

Git push → CI (lint, test, build, budgets) → preview deploy per pull request → production on merge.
Immutable deploys, instant rollback, environment variables per environment, smoke test after deploy.

## Sources

- *How To Website Design 2026* (domain, hosting, environment); the plugin `deploy` skill and `shared/costs-and-services.md`.
