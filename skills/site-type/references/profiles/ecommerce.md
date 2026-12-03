# Profile: e-commerce

Selling products online. The type with most responsibility (money, data, duties) and most hidden work
(shipping, returns, invoices, stock). First clarify **how big the shop is**: it changes the solution
completely (`shared/tech-choice.md`).

## Sizes
| Size | Signals | Recommended solution |
|---|---|---|
| Tiny | 1–20 products, few variants, simple shipping | Astro + Stripe payment links/Checkout or Snipcart |
| Medium | tens or hundreds of products, variants, stock | Shopify with a custom theme |
| Bespoke | very particular experience, integrations | Next.js + Shopify headless (much more work) |

## Typical sitemap
Home (proposition + featured products + why buy here + proof) → Catalogue with filters → Product page
(large photos, price, variants, availability, shipping and returns stated, prominent buy button) → Cart
→ Checkout → Confirmation. Plus: Shipping and returns, FAQ, Contact, About, legal pages.

## Features
| Feature | Priority | Notes |
|---|---|---|
| Complete product pages | Must | real product photos, description, sizes, materials; `Product` structured data |
| Secure payment | Must | always through a provider (Stripe, Shopify): never handle cards ourselves |
| Shipping costs clear before payment | Must | first reason for cart abandonment |
| Order confirmation email | Must | from the payment provider or platform |
| Returns process | Must | clear process and copy |
| Search and filters | Should (catalogue > 20) | |
| Customer account | Could | guest checkout often enough; if accounts, ASVS L2 |
| Product reviews | Could | real only |

## Architecture
Payments and catalogue **behind an adapter** (`src/services/payments/`, `src/services/catalog/`): moving
from Stripe links to Shopify when the shop grows means changing the adapter, not rewriting pages.
Webhooks verified and idempotent; card-testing limits (`secure-site`).

## Duties (EU, not legal advice: for a real shop recommend a professional)
- Terms of sale, seller information (company name, VAT number, address, contacts), prices including VAT
  and costs, consumer withdrawal right (usually 14 days) with form, legal guarantee.
- Privacy notice; cookie policy and banner where needed.
- **Accessibility**: since 28 June 2025 the European Accessibility Act applies to e-commerce services
  (micro-enterprises exempt): WCAG 2.2 AA via EN 301 549, plus an accessibility statement.
- No fake reviews or fake urgency (EU consumer law).
- Check current online-sale information duties on the web.

## Typical mistakes
Shipping costs discovered only at the end; small or stock photos; no returns info; home-made payments;
catalogue that changes only by editing code.

## Questions
1. How many products, which variants (sizes, colours)? How often does the catalogue change?
2. Where do you ship, at what cost and time? In-store pickup?
3. How do you handle orders, stock and invoices today?
4. Selling to consumers, businesses or both?
5. Existing Stripe, PayPal, Shopify account?
