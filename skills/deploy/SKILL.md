---
name: deploy
description: "Puts a website online choosing where and how from costs, commercial use, page weight and server needs (Cloudflare, Netlify, Vercel, GitHub Pages, Render/Railway), with transparent traffic calculation, GitHub link for automatic publishing, preview per change, domain and DNS (with SPF/DKIM/DMARC), security headers, monitoring, post-deploy checks, a tested rollback and instructions to update it. Triggers: \"put the site online\", \"publish\", \"deploy\", \"where do I host it?\", \"how much to keep it online\", \"connect the domain\", \"Vercel or Netlify?\", \"metti online il sito\". Phase 9 of build-site; produces docs/deploy.md."
metadata:
  version: "3.0.0"
---

# Going online

Goal: the site answers at its address, updates itself on every change on GitHub, can be rolled back, and the
person knows **what it costs, what expires and how to update it**. Inputs: `docs/verify.md` (no blockers),
`docs/security.md` (gate 7S passed), `docs/architecture.md`. Reply in the user's language.

Terms to explain the first time: hosting, deploy, domain, DNS, bandwidth, build. Prices in
`../../shared/costs-and-services.md`: if older than 60 days, re-check on the web before presenting them.

## 1. Deciding questions

Most are already answered in the documents:

1. **Commercial use?** (business, sales, client) → rules out Vercel Hobby.
2. **Does it need a server?** (Next.js with dynamic parts, own APIs) → hosts that run code; a static site goes anywhere.
3. **How heavy is a visit and how many visits per month?**
   `python3 ../../shared/scripts/estimate-traffic.py --folder <build> --visits <estimate>` (estimate visits with
   the person: "how many customers a month do you expect from the site? multiply by 3–5").
4. **Monthly budget** (brief 7.1).
5. **Existing domain? Where?**

## 2. The choice

Starting rules (check current limits), presented as one question with the calculation:

| Situation | Recommendation | Why |
|---|---|---|
| Static site, any use, even heavy (scroll-film) | **Cloudflare** (static assets) | static bandwidth not metered, generous free plan |
| Light static site, simple forms, convenience | **Netlify** | built-in forms, simple UI; watch credits with heavy sites |
| Next.js with server parts, personal use | **Vercel Hobby** | native Next.js integration; free only for NON-commercial use |
| Next.js with server parts, commercial use | **Vercel Pro** ($20/month) or **Netlify**, or **Cloudflare** with OpenNext | Vercel's free plan not allowed |
| Static personal portfolio | **GitHub Pages** or Cloudflare | free; GitHub Pages not for shops |
| Always-on server, own database | **Render / Railway** (+ static host for the site) | from ~$5–7/month |
| Shopify shop | **Shopify** itself | hosting included |

Show the expected monthly cost **with the calculation** and what happens as the site grows (at how many visits
the free plan is exceeded, the next plan's price).

Connectors: Vercel, Netlify, Cloudflare, Render (suggest with SuggestConnectors if chosen and not connected). Or
the service CLI (`vercel`, `netlify`, `wrangler`), which needs the person to log in.

## 3. Publish

1. **Repository**: the project is on GitHub (phase 0). Last clean commit on `main`; CI green.
2. **Automatic link** (recommended): connect the repository to the host from its panel or connector: site folder
   `site`, build command (`npm run build`), output folder (`dist` for Astro, automatic for Next.js), Node version.
   From then on every push to `main` publishes; every other branch gets a preview.
3. **Environment variables** (public form/analytics keys, server secrets): entered in the host's panel, never in
   code. Confirm before creating them.
4. **Security headers**: confirm the headers file or config from `secure-site` is deployed; start CSP in
   report-only if not yet enforced.
5. **Manual publishing** (only if automatic linking is impossible): local build and upload of the output folder
   with the CLI or connector. Prepare a lean folder: published files only, never heavy intermediates.
6. Ask for confirmation before the first public publish.

**Preview protection**: some hosts protect new projects with a login (Vercel Deployment Protection). Making them
public is the person's account decision: explain where it is changed, do not change it yourself.

## 4. Domain

1. Without a domain: propose 2–3 available names (check availability with the registrar's tool or search), show
   first-year **and renewal** price. Purchase is done by the person or confirmed explicitly (irreversible, costs money).
2. Link: add the domain in the host's panel, then the DNS records the host indicates at the registrar (explain:
   "DNS is the internet's address book: we say that strongym.com lives at Cloudflare"). Propagation takes minutes
   to hours. Registrar lock and auto-renew on; account with 2FA, in the client's name.
3. HTTPS: hosts enable it; check the padlock and that `www` and non-`www` reach the same address (301).
4. If the domain sends email: SPF, DKIM, DMARC records (start `p=none`, then `quarantine`).

## 5. After publishing

1. `check-page.mjs checks <public URL>` and `photos` at 1440 and 390 px on the real address.
2. Headers: `curl -sI https://<domain> | grep -i -E 'strict|content-security|x-content|referrer|permissions'`.
3. Contact form: test submission and confirm it reaches the person.
4. Analytics: does a test visit appear (after consent, if required)?
5. Search: register on Google Search Console and Bing Webmaster Tools, submit the sitemap; for local businesses
   link the site from the Google Business profile.
6. Replacing an old site: 301 redirects from important old addresses (`redesign-site` URL map).
7. **Monitoring**: uptime check with alerts (Better Stack, UptimeRobot or host), SSL and domain expiry alerts;
   error tracking (Sentry) for apps.
8. **Rollback rehearsal**: re-promote the previous deployment once (host panel or CLI) and back; write how in
   `docs/deploy.md`.

## 6. Close

`docs/deploy.md` (template): URL, host and plan, domain with expiry and renewal price, monthly cost with
calculation and price-check date, how it updates, rollback, what to do if it does not answer. Update
`docs/owner-manual.md` (costs and renewals), `docs/maintenance.md` and `docs/state.md`. Offer a scheduled
reminder for domain renewal and the monthly `maintain-site` routine if the person wants.
