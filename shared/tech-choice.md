# Choosing a site's technology

No technology is right for everything. The plugin's rule: **the simplest that covers today's real
needs and tomorrow's likely ones, modern, widespread, with a large community** (help, updates and
people who know it). More detail: knowledge `architecture/choosing-a-stack` and
`architecture/rendering-strategies`.

The choice is made in `architecture`, after `site-type` has clarified features. Explain it with the
comparison below and record it in an ADR and `docs/decisions.md`.

## 1. The six deciding questions

Answers are usually already in `docs/brief.md` and `docs/site-type.md`; ask only what is missing.

1. **Are user accounts needed?** (private area, order history, members who log in)
2. **Is there online selling?** How many products, variants, stock, shipping?
3. **Who updates content, how often, with what skills?**
4. **Is there data that changes in real time or per user?** (availability, personal prices, bookings)
5. **How much motion?** (calm, scroll animations, scroll-film, live 3D)
6. **How much can be spent per month on hosting?**

## 2. Options

| Option | In plain words | Right when | Not when |
|---|---|---|---|
| **HTML, CSS and JavaScript without framework** | A few hand-written files the browser reads directly | One page (landing, one-page scroll-film), little content to update | Several pages with repeated parts: copy-paste follows |
| **Astro** (default for content sites) | A framework that builds very fast static pages; JavaScript reaches the browser only where needed ("islands") | Local businesses, portfolios, galleries, blogs, events, multi-page landings, cinematic sites, small shops with external payments | Logins, private areas, lots of per-user logic |
| **Next.js** (React) | A framework for real web applications: pages can be computed on the server per user | Logins, private areas, dynamic catalogues, dashboards, own APIs | A brochure site: heavier and costlier to host than needed |
| **SvelteKit / Nuxt** | Alternatives to Next.js with Svelte or Vue | same as Next.js when the team prefers those | same |
| **E-commerce platform (Shopify)** | A ready shop for rent: catalogue, payments, stock, shipping, invoices | Medium-large catalogues, shipping, orders managed by non-programmers | A few products or services: the monthly fee does not pay back |
| **WordPress (managed)** | The most common CMS, huge ecosystem | The client must edit everything alone and wants a familiar admin | High security or performance needs without a maintenance budget |

### Frequent combinations

- **Few products or services to sell (roughly up to 20–30)**: Astro + Stripe payment links or
  Checkout (Stripe hosts the payment page: no server of ours, no monthly fee).
- **A real shop with stock**: Shopify alone (custom theme) or, only for a very bespoke experience,
  Next.js + Shopify headless. The second is much more work: say so.
- **Login and data**: Next.js + Supabase (database and login ready; the Supabase connector exists).
- **The person wants to edit texts alone**: content in data files edited on GitHub's website (free,
  a bit technical) or a Git-based CMS such as Keystatic or Decap (free, friendlier). Chosen in
  `architecture` from question 3.

## 3. Motion engine

| Level | Technology | Weight |
|---|---|---|
| Calm | CSS only (transitions, scroll reveals with `animation-timeline: view()` or IntersectionObserver) | almost none |
| Animated | GSAP + ScrollTrigger and Lenis, or Cinematic UI `kit/reel.js` | ~70–100 KB |
| Cinematic | scroll-film engine: frames on canvas; or Cinematic UI kit with Three.js stage for live 3D | 15–60 MB of images for a whole film |

The cinematic level changes the hosting choice (`costs-and-services.md` §2).

## 4. Versions

Do not pin versions from memory: create projects with the current official command
(`npm create astro@latest`, `npx create-next-app@latest`). If an instruction in this plugin
contradicts current official documentation, the documentation wins: look it up and note the
difference in `docs/decisions.md`.

## 5. Presenting it to the person

One question, 2–3 options from the table, the recommended one first, and for each: what they can do
later, what it costs to keep online, how easy it is to edit. Example:

> The gym site needs 5 pages, a contact form and a class list that changes every season. I propose
> **Astro (Recommended)**: very fast pages, free hosting, the class list lives in a file you can edit
> yourself. **Next.js** would only be needed for a members' area: shall we add it later?
