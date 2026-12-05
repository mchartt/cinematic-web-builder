---
title: E-commerce store: size the solution, sell completely, stay lawful
area: site-types
aliases: [ecommerce, e-commerce, online shop, store, shop, catalogue, catalog, shopify, stripe, snipcart, checkout, negozio online, e-shop, vendere online, catalogo, carrello, pagamenti, specialty coffee, caffe]
---
# E-commerce store

The type with most hidden work: money, data, shipping, returns, invoices, stock, consumer law. The
expert decision is the size of the solution before any design.

## Principles
1. **Size first**: 1–20 products → static site + Stripe Checkout/Payment Links; tens to hundreds with
   variants and stock → Shopify theme; a bespoke experience → headless, only if the budget allows the
   extra work. Payments always through a provider, behind an adapter.
2. **Every product page sells completely** (`patterns/ecommerce-product-page`): price with VAT, variants,
   delivery cost and time, returns, guarantee, sourced reviews, seller identity.
3. **Trust is built in the footer and the checkout**: terms of sale, withdrawal form, privacy,
   accessibility statement (EAA since 28 June 2025), clear contacts.
4. **Expert move**: make the product's decision variable tangible. Coffee: roast and grind as an
   interactive, accessible control that explains the brew method and updates the price; ceramics:
   rotate to see the glaze. The signature element *is* the variant picker or the product view.
5. **Measure the funnel, with consent**: view product → add to cart → begin checkout → purchase.

## Don't
- Shipping costs only at checkout; fake scarcity; invented ratings; handling card data yourself.
- A catalogue that changes only by editing code.

## Checklist
- [ ] Solution sized and written in an ADR.
- [ ] Product pages pass the `patterns/ecommerce-product-page` checklist.
- [ ] Legal pages: terms of sale, withdrawal (14 days) with model form, privacy, cookies, accessibility statement.
- [ ] Webhooks verified and idempotent; card-testing limits (`security/forms-abuse-and-rate-limiting`).

## Numbers
- Withdrawal 14 days; prior price 30 days (see `patterns/ecommerce-product-page`).

## Sources
- Profile `skills/site-type/references/profiles/ecommerce.md`.
- Directive 2011/83/EU; Directive (EU) 2019/2161; Directive (EU) 2019/882 (EAA).
