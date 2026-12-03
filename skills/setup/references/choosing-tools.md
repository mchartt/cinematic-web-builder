# Which tool for which need

General rule: **use what is already connected if it does the job well; add a service only if it
unlocks something this project really needs.** Every extra tool is an account, sometimes a cost,
always something to maintain. Indicative costs: `../../../shared/costs-and-services.md`.

## Design

| Need | First choice | When the alternative | Notes |
|---|---|---|---|
| **Concept, pacing, motion direction** | **Cinematic UI** (bundled) creative engine | — | Anti-Template Lock before mockups |
| **Explore several directions visually** | **Superdesign** (plugin, if installed) | frontend-design plan + HTML preview | Uses the person's credits |
| **Page wireframes and mockups** | **Figma** (connector): editable screens, components, shareable | Clickable HTML preview if Figma is absent or only the flow matters | Mockup approved before code |
| **Sitemap, flows, brainstorming** | **FigJam, Excalidraw or tldraw** (connectors) | Claude Whiteboard | To decide pages and paths |
| **Simple logo, cards, social graphics, share image** | **Canva** (connector): templates, brand kit, easy export | Figma for a precise vector logo | A final logo must be vector (SVG) |
| **Design system (colours, fonts, components)** | Token files in the project + Figma if present | Project files only | Source of truth is code; Figma mirrors it |

## Visual content

| Need | First choice | When the alternative | Notes |
|---|---|---|---|
| **Business photos** (the real gym, dish, staff) | **The person's real photos** (Google Drive if connected, or uploaded) | Recommend a photo shoot if missing | Never replace REAL people, places or products with generated images: it misleads visitors |
| **Mood photos** (details, textures, generic scenes) | **Stock with a clear licence** (Unsplash, Pexels) | Generated images | Record author and licence in the manifest |
| **Illustrations, backgrounds, film keyframes** | **AI generation**: OpenAI Images (`OPENAI_API_KEY`) or fal Seedream (`FAL_KEY`) | Higgsfield if connected; Runware fallback (Cinematic UI) | `shared/scripts/generate-image.py` for both; try free with `--provider local-test` |
| **Controlled 3D plates and product shots** | **Blender** (local MCP or CLI) with Cinematic UI rigs | Image generation | `skills/cinematic-ui/scripts/blender-shoot.py` |
| **Video for a cinematic site** | **fal, Seedance 2.0** (`FAL_KEY`): fixes start and end of each clip | **Higgsfield** (connector or CLI) | See `scroll-film` |
| **Icons** | Open-source sets (Lucide, Phosphor, Tabler) as SVG | Custom in Figma | One set per site |
| **Fonts** | Google Fonts or Fontshare (open licences), self-hosted | Paid fonts if the brand has them | Record licence |

"ChatGPT" for a site in practice means **OpenAI's API** (images; Claude writes the text). It needs a
developer-platform account and a key: different from a ChatGPT subscription.

## The person's content

| Need | First choice | Alternative |
|---|---|---|
| Existing texts, price lists, menus, documents | **Google Drive** (connector) | Uploaded in chat |
| Notes and structured content | **Notion** if the person uses it | Project files |

## Site features

| Need | First choice | When the alternative | Notes |
|---|---|---|---|
| **Contact form** | The host's form service (e.g. Netlify Forms) or Web3Forms/Formspree | Our own serverless function when logic is needed | Always behind an adapter (`src/services/forms/`); spam rules from `secure-site` |
| **Payments, few products** | **Stripe** (payment links or Checkout, connector available) | Snipcart | No monthly fee, per-sale fee |
| **Real shop** | **Shopify** (connector available) | Next.js + Shopify headless | Monthly fee |
| **Bookings** | The service the business already uses (embedded) | Cal.com, Calendly | Never reinvent a calendar |
| **Login and database** | **Supabase** (connector) | Firebase | Only if the site really needs it; RLS mandatory |
| **Analytics** | **Plausible or Umami** (privacy-friendly, often no banner) | Google Analytics 4 + consent banner | Also decides cookie duties |
| **Anti-bot** | Honeypot + rate limit | Cloudflare Turnstile | No image CAPTCHAs |
| **Uptime and errors** | Better Stack / UptimeRobot; Sentry for apps | Host's built-in monitoring | Set up in `deploy` |

## Code and publishing

| Need | Choice | Notes |
|---|---|---|
| **Project versions and recipe library** | **GitHub** (`gh` CLI or session link) | Private repositories, secret scanning on |
| **Hosting** | Decided in `deploy` from commercial yes/no, page weight and server needs | Connectors: Vercel, Netlify, Cloudflare, Render |
| **Domain** | Registrar chosen in `deploy` | Check renewal price |

## How to present it

Do not show this whole table. Pick the rows the project needs, one question per need, recommended
option first with reason and cost. A good question:

> **Gym photos.** Real photos of your room convince more than any generated image. Do you have them?
> (a) Yes, I'll upload them or they are on Drive (Recommended) (b) No, I'll book a photo shoot and
> meanwhile we use licensed mood photos (c) Not now: put placeholders and I'll add them before launch.
