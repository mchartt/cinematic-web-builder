# Reference costs and services

**Last checked: 3 November 2026.** Online prices change often. If this date is more than 60 days
old, or a choice depends on a price, **re-check on the official site with a web search** before
presenting it, and record the figures in the project (`docs/deploy.md`), not here.

Prices in US dollars, excluding tax, unless noted.

## 1. Hosting

| Service | Free plan | Limits that matter | Free commercial use? | First paid plan |
|---|---|---|---|---|
| **Cloudflare** (Workers static assets, or Pages) | Yes | Static asset bandwidth not metered; Pages: 500 builds/month, 20,000 files per site, 25 MiB per file | Not forbidden by the limits pages: check terms at the time | Workers Paid, a few dollars/month |
| **Netlify** | Yes, 300 credits/month | Bandwidth 20 credits per GB, each production deploy 15 credits: ~10–15 GB/month in practice | Not explicitly forbidden: check terms | Personal $9/month (1,000 credits), Pro $20/month |
| **Vercel** | Hobby | 100 GB bandwidth, 100 deploys/day | **No: Hobby is personal, non-commercial use only** | Pro $20 per member/month |
| **GitHub Pages** | Yes | Static only; meant for projects and portfolios | Not suited to shops or a business's main site | (no paid hosting plans) |
| **Render / Railway** | Limited | For always-on servers and databases | Yes | from ~$5–7/month |

Sources: Vercel Hobby documentation, Cloudflare Pages limits, Netlify pricing (checked on the date above).

## 2. The weight rule (decisive for cinematic sites)

Monthly bandwidth ≈ **average weight of a visit × visits per month**.

- Optimised brochure site: 1–3 MB per visit → 1,000 visits ≈ 1–3 GB. Fine anywhere.
- Scroll-film with 600 frames at 1024 px: 25–60 MB per visit → 1,000 visits ≈ 25–60 GB. The Netlify
  free plan runs out in a few hundred visits; Vercel Hobby is not allowed for commercial use;
  **on Cloudflare static bandwidth is not billed**.

`shared/scripts/estimate-traffic.py` does the calculation with the project's numbers.

## 3. Domain

- A `.com` or a country domain costs roughly €10–20/year at a registrar. Renewal may cost more than
  the first year: always check the renewal price.
- Some hosts sell domains; Cloudflare sells at cost.
- Without a domain the site still has a free address like `name.pages.dev` or `name.netlify.app`.

## 4. Image and video generation

| Service | What | Reference price | Notes |
|---|---|---|---|
| fal, Seedance 2.0 image-to-video | Video clip from first (+ last) image | 1080p: ~$0.68/second; 720p: ~$0.30/second | Film of 5 clips × 5 s at 1080p ≈ **$17**, at 720p ≈ $7.60, plus regenerations |
| fal, Seedream 5.0 Pro edit | Reference-guided images (consistent keyframes) | ~$0.07 up to 1536×1536, ~$0.14 up to 2048×2048 | Price listed as provisional |
| OpenAI Images (GPT Image) | Text-to-image and edits with reference | varies by model and quality | Check the pricing page; model name set in the script |
| Higgsfield | Video and images (connector available) | credits, depends on plan | Use the connector if linked |
| Runware | Image generation fallback used by Cinematic UI scripts | per image, low cost | needs `RUNWARE_API_KEY` |

Seedance's `generate_audio` on fal is **on by default**: the scripts always turn it off (a scroll
site is silent).

## 5. Other frequent services

| Service | For | Indicative cost |
|---|---|---|
| Stripe | Payments (also payment links without a site) | No monthly fee, per-transaction fee |
| Shopify | Full shop | Monthly fee + fees |
| Supabase | Database and login | Free plan for small projects |
| Formspree / Netlify Forms / Web3Forms | Receive contact forms by email | Free plans with monthly limits |
| Plausible / Umami | Privacy-friendly analytics (often no cookie banner) | Plausible paid; Umami free self-hosted or cloud plan |
| Google Analytics 4 | Analytics | Free, but needs cookie consent in the EU |
| Cloudflare Turnstile | Invisible anti-bot challenge | Free |
| Better Stack / UptimeRobot | Uptime monitoring | Free tiers |

## 6. How to present a cost

Always with the calculation, never only the total:

> I'll generate 5 clips of 5 seconds at 1080p: 25 seconds × $0.68 = about $17. If a seam fails and
> must be redone, each extra clip costs about $3.40. Shall I proceed?
