---
title: The e-commerce product page: what it must answer, and the EU rules it must follow
area: patterns
aliases: [product page, product detail page, pdp, add to cart, cart, variants, price, shipping, returns, reviews, ratings, discount, sale price, checkout, buy button, pagina prodotto, scheda prodotto, carrello, aggiungi al carrello, varianti, prezzo, spedizione, spedizioni, resi, reso, recensioni, sconto, prezzo barrato, acquista, negozio online]
---
# The e-commerce product page

The product page does the selling a shop assistant would do: show the thing truthfully, answer every
doubt, and make buying safe and obvious. Most of its failures are not visual: a hidden shipping cost,
no returns information, a variant that cannot be chosen with a keyboard, a rating nobody can verify.

## Principles
1. **Answer the buyer's questions in the order they arise.** What is it and does it fit me (photos,
   name, short promise) → how much, with what (price with VAT, variants) → when and how does it arrive,
   at what cost → what if it is wrong (returns, guarantee) → who says it is good (reviews with source)
   → buy.
2. **Truthful media.** Real photos of the actual product, several angles, scale reference, the variant
   shown matches the variant selected; 3D or video only when it answers a question
   (`3d/when-to-use-3d`).
3. **Price transparency is law, not style.** Consumers see the total price with taxes; delivery costs
   are known before the order. A reduction shows the prior price = lowest price in the previous 30 days.
   Personalised prices are disclosed. The final button says the order implies payment ("Ordina con
   obbligo di pagamento" / "Buy now").
4. **Reviews are evidence, not decoration.** Show only real reviews, say whether and how they are
   verified, compute the average from the reviews shown, never seed or buy them.
5. **Variants are a form.** Size, grind, weight: native radio groups or `select`, labelled, with price
   and availability updating in a live region; out-of-stock options stay visible but disabled with a reason.

## Do
- Above the fold on a phone: product name, main photo, price, primary variant, add-to-cart.
- Next to the button: delivery estimate and cost, returns summary ("Reso gratuito entro 14 giorni"),
  payment methods.
- Announce cart updates (`role="status"`) and keep focus where the person is.
- Mark up with `Product`, `Offer` and (if real) `AggregateRating` structured data.
- Link full shipping, returns and terms pages from the product page and the footer.

## Don't
- Don't invent "4.8 · 126 recensioni", fake scarcity ("solo 2 rimasti") or countdowns that reset.
- Don't reveal shipping costs only at checkout; it is the classic cause of abandonment and, for
  consumers, a transparency breach.
- Don't build payment yourself: use a provider (Stripe, Shopify, PayPal).
- Don't hide the price behind "contattaci" for consumer products.

## Checklist
- [ ] Price with VAT; variant price updates; reduction shows the 30-day prior price.
- [ ] Shipping cost and time, returns (14-day withdrawal for consumers), guarantee, payment methods visible.
- [ ] Reviews real, sourced, verification policy stated; average computed from them.
- [ ] Variants keyboard-operable and announced; out-of-stock explained.
- [ ] `Product`/`Offer` structured data; images with real alt text.
- [ ] Seller identity, terms of sale, privacy, accessibility statement linked (EAA applies to e-commerce since 28 June 2025, micro-enterprises exempt).

## Numbers
- Withdrawal period: 14 days from delivery (Directive 2011/83/EU art. 9).
- Prior price window for reductions: at least 30 days (Codice del consumo art. 17-bis, from 1 July 2023).
- Omnibus fines in Italy: up to €10 million, or 4% of turnover for EU-wide infringements (D.Lgs. 26/2023).

## Sources
- Directive 2011/83/EU on consumer rights (information before the contract, order button, withdrawal).
- Directive (EU) 2019/2161 "Omnibus" and D.Lgs. 26/2023 (prior price, reviews, personalised prices): https://osborneclarke.com/node/19795
- Directive 98/6/EC on price indication.
- European Accessibility Act, Directive (EU) 2019/882; see `accessibility/eu-accessibility-law`.
- Profile `skills/site-type/references/profiles/ecommerce.md` (sizes, architecture, payment adapters).
- Not legal advice.
