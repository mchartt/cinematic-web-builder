# Non-functional requirements of a site (with numbers)

Adapted from the NFR checklist of **architecture-designer** for websites. Filled in `docs/goals.md`
("Non-functional requirements") during `goals`, verified in `verify`. Every row has a **measurable
value** and **how it is measured**; values are starting points to adapt, not to copy. Presets for
guided mode: shop, local business, portfolio, cinematic (choose one, then adjust).

## Performance (Core Web Vitals, 75th percentile, phone)

| Requirement | Typical target | How measured |
|---|---|---|
| LCP (main content appears) | ≤ 2.5 s | Lighthouse, PageSpeed Insights, `web-vitals` in the field |
| INP (response to interactions) | ≤ 200 ms | same |
| CLS (layout stability) | ≤ 0.1 | same |
| Home weight (first visit) | ≤ 1 MB without film; film streamed progressively | `estimate-traffic.py`, Network tab |
| Initial JavaScript | ≤ 150 KB compressed (content sites) | build report |
| Lighthouse performance | ≥ 90 phone | `npx lighthouse` |

Full budget table by site kind: knowledge `performance/performance-budget`.

## Accessibility

| Requirement | Target | How measured |
|---|---|---|
| Conformance | WCAG 2.2 level AA | axe-core (`check-page.mjs checks`), keyboard pass, screen reader on main pages |
| Contrast | 4.5:1 text, 3:1 large text and meaningful icons | edit hook, contrast script |
| Touch targets | ≥ 24×24 px (44×44 better on phones) | screenshots at 390 px, inspection |
| Motion | `prefers-reduced-motion` honoured | browser emulation |

For businesses selling to EU consumers the European Accessibility Act (in force since 28 June 2025)
makes accessibility mandatory for many digital services including e-commerce: check scope in
`site-type` (knowledge `accessibility/eu-accessibility-law`).

## Security and privacy

| Requirement | Target | How measured |
|---|---|---|
| ASVS level | L1 public sites; L2 accounts/payments/personal data | `secure-site`, `security-reviewer` |
| HTTPS everywhere, HSTS | always | post-deploy check |
| Security headers | CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` | `curl -I`, securityheaders.com |
| Secret keys | never in browser code or on GitHub | `key-present.sh`, bundle search, secret scanning |
| Dependencies | no known high/critical vulnerabilities | `npm audit --omit=dev` in CI |
| Forms | anti-spam, server-side validation, rate limits | manual test, tests |
| Cookies and tracking | no non-essential cookie before consent (GDPR, ePrivacy) | network requests on first load |
| Personal data | only what is needed, privacy notice, retention stated | review of forms and services |

## Availability and reliability

| Target | Downtime per year | For |
|---|---|---|
| 99% | 3.65 days | personal brochure site |
| 99.9% | 8.76 hours | local business, professional portfolio |
| 99.95% | 4.38 hours | e-commerce |

A static site on a CDN usually exceeds 99.9% with no effort; external services (payments, bookings)
have their own availability: state what happens when they do not answer (message, fallback).

Recovery: where the backup is (Git for code, export for CMS data), how fast we are back online
(RTO), how much data may be lost (RPO). Rollback tested before launch.

## Maintainability and evolvability

| Requirement | Target | How measured |
|---|---|---|
| Typical content change | 1 data file, no component | extensibility test |
| New section or page | new files + registration, no change to existing components | extensibility test |
| Code metrics | no threshold exceeded without a written reason | `code-metrics.mjs` |
| Clean build | lint, type check and tests without errors | CI or local commands |
| Dependencies | each justified in `docs/architecture.md`; monthly updates | `npm outdated`, Renovate/Dependabot |
| Deployment | automatic from main branch, reversible | hosting platform |

## SEO and findability

Unique title and description per page, one H1, structured data for the type, sitemap, `robots.txt`,
readable stable URLs (301 redirects when they change), images with alt, consistent contact data (NAP)
for local search, Lighthouse SEO ≥ 90.

## Scalability (only if really needed)

Expected monthly visits, peaks (launches, campaigns, seasons), expected growth. Size for next year,
not for a hypothetical success: a static site handles huge peaks without special architecture.

## Operating costs

Expected monthly cost (hosting, domain, services), alarm threshold, what happens beyond the free plan.
Calculated in `deploy`.
