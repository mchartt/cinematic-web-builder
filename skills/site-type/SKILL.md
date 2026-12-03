---
name: site-type
description: "Chooses the type of website (e-commerce, local business such as gym, restaurant or studio, personal portfolio, photo gallery, landing page, blog or magazine, event, cinematic brand site, web app or dashboard) and derives sitemap, sections, features with priority, external services, page modes, and legal, accessibility (EAA) and security duties, using one profile per type. Triggers: \"what kind of site do I need\", \"shop or brochure?\", \"which pages\", \"sitemap\", \"site for my gym/restaurant\", \"portfolio\", \"dashboard\", \"che tipo di sito\". Phase 3 of build-site; produces docs/site-type.md."
metadata:
  version: "3.2.0"
---

# Site type

Goal: from brief and goals, decide **what kind of site it is**, which pages and sections, which
features with which priority, which duties to respect. Start from `docs/brief.md` and `docs/goals.md`.
Reply in the user's language.

## 1. Choose the type

Profiles live in `references/profiles/`:

| Profile | For |
|---|---|
| `local-business.md` | gyms, restaurants, professional studios, shops, salons: work in a physical place |
| `ecommerce.md` | selling products online |
| `portfolio.md` | professionals and creatives showing work to win commissions |
| `photo-gallery.md` | photographers and visual artists: images are the content |
| `landing-page.md` | one page, one goal (launch, campaign, waiting list) |
| `blog-magazine.md` | content published regularly |
| `event.md` | an event with a date: programme, tickets, registrations |
| `cinematic-site.md` | a brand or product told with a scroll film |
| `web-app.md` | logged-in tools, dashboards, admin panels, SaaS (Cinematic UI App Mode) |

Propose the type deduced from the brief with the reason. Many sites are **one main type plus features
of another** (a gym with a small shop, a photographer with a blog): pick the main one and note the
borrowed features. **Motion level** (calm, animated, cinematic, brief 6.3) is independent of type: a
restaurant can have a cinematic entrance. A product with a marketing site **and** a logged-in app is two
productions: share brand and truth, not pacing or QA (Cinematic UI "Hybrid").

If no profile fits, use the closest and write the differences; if the case will recur, propose a new
profile (add a file in `references/profiles/` with the same structure).

## 2. Existing recipe?

Run `../recipes/SKILL.md` in **search** mode with type and sector. If a similar recipe exists, show it
in three lines (what it is, how it is built, what it cost) and ask whether to start from it. If yes, the
**reuse** mode of that skill guides the adaptation.

## 3. From profile to project

Read the chosen profile and, with the person:

1. **Sitemap**: pages and, for the home, sections in order. Start from the profile's typical structure
   and adapt it to the Must stories in `docs/goals.md`: every Must story needs a section or page that
   satisfies it. Draw it as a tree; if the person prefers to see it, use a whiteboard (FigJam,
   Excalidraw or tldraw if connected).
2. **Page modes**: Persuade, Operate, Read or Experience for each page (`../../shared/theory/modern-design.md` §2).
3. **Type-specific questions** (profile section "Questions"), only those not already clear.
4. **Features** with priority (Must/Should/Could/Won't) and for each the planned solution and any
   external service (the final technology choice is in `architecture`).
5. **Duties and good practice** from the profile, plus: **EAA scope** (EU consumer services such as
   e-commerce must meet WCAG 2.2 AA via EN 301 549, knowledge `accessibility/eu-accessibility-law`),
   **security level** hint (accounts, payments, personal data → ASVS L2), **privacy** (cookies,
   analytics, forms). Explain those that apply in plain words. Not legal advice: for special cases
   suggest a professional, and check on the web duties that may have changed.
6. **Languages**: if more than one, note i18n duties (knowledge `architecture/i18n-and-localisation`).

In studio mode `ux-expert` then writes `docs/ux.md` (personas, tasks, navigation, flows, states).

## 4. Close

Write `docs/site-type.md` from the template. Show sitemap and features, ask for approval, update
`docs/state.md`. Go back to `setup` §3 if new tool needs appear (payments, bookings).
