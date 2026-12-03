# Reference structure: Next.js

Next.js (React) is for sites that are also applications: login, private areas, per-user data, dynamic
catalogue, own APIs. Create with `npx create-next-app@latest` (check the current command), TypeScript,
ESLint, App Router, `src/` folder.

## Folders and responsibilities

```
site/
├── next.config.ts                general settings, security headers
├── middleware.ts                 auth session refresh, CSP nonce per request
├── public/                       static files (favicon, fixed images, film/)
└── src/
    ├── site.config.ts            ONE configuration: name, contacts, chosen providers
    ├── app/                      pages (each folder is an address)
    │   ├── layout.tsx            shared skeleton (Template Method)
    │   ├── page.tsx              home: reads content and composes sections
    │   ├── (shop)/products/[slug]/page.tsx
    │   ├── account/              private area (protected server-side)
    │   └── api/                  server functions (only if really needed)
    ├── content/                  content files (or CMS/database reads via services)
    ├── components/               reusable components ("use client" only if interactive)
    ├── sections/
    │   └── registry.ts           section type -> component (Factory Method)
    ├── services/                 the outside world behind our interfaces
    │   ├── index.ts              Facade
    │   ├── auth/                 auth-provider.ts + supabase-adapter.ts (Adapter)
    │   ├── catalog/              catalog-provider.ts + shopify-adapter.ts / file-adapter.ts
    │   ├── payments/             payment-provider.ts + stripe-adapter.ts
    │   └── analytics/            with consent-proxy.ts (Proxy)
    ├── state/                    shared browser state (cart): cart-store.ts (State + Observer)
    ├── styles/tokens.css         design tokens
    └── lib/                      pure functions (build-page-meta.ts, format-price.ts)
```

## Specific rules

1. **Server by default**: components are server components (computed on the server, no JavaScript to the
   browser); `"use client"` only where interaction is needed.
2. **Secret keys stay on the server**: only variables starting with `NEXT_PUBLIC_` reach the browser,
   and nothing secret ever goes there.
3. **Per-user data** only via `services/` (Facade), never direct provider calls from components:
   changing database or auth provider touches only the adapter. **Authorise on the server** for every
   request (and with RLS in Supabase); never trust IDs or roles from the client.
4. **Cart** (if any): one state module (`state/cart-store.ts`) with explicit states (empty, with items,
   paying, error) and subscription of interested components (Observer); saved in the browser (Memento)
   so a reload does not lose it.
5. Section registry, adapters and facade have the same shape as the Astro structure
   (`structure-astro.md`), in TSX.
6. Strict CSP with per-request nonces from `middleware.ts` (knowledge `security/security-headers-and-csp`).

## Hosting

Next.js with server parts needs a host that runs them (Vercel, Netlify, Cloudflare via OpenNext). Vercel
Hobby is not allowed for commercial use: see `deploy`.
