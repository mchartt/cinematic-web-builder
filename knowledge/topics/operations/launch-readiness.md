---
title: Ready to publish: no placeholders, real content, legal pages, working basics
area: operations
aliases: [launch, go live, ready to publish, launch checklist, pre-launch, production ready, placeholder, lorem ipsum, legal pages, imprint, vat number, privacy policy, cookie banner, pronto da pubblicare, pronta da pubblicare, messa online, andare online, pubblicare il sito, segnaposto, partita iva, p.iva, note legali, informativa privacy, pagine legali, checklist di lancio]
---
# Ready to publish

"Ready to publish" means a stranger can use the page, trust it and act on it today, and the owner can
answer to the law for it. A page that looks finished but carries `Nome Cognome`, an invented review or a
missing VAT number is not ready: it is a mockup with a domain. Sites built fast tend to skip exactly the
unglamorous parts below, so treat them as part of the build, not as an afterthought.

## Principles
1. **No placeholder survives.** Every name, address, price, phone, VAT number, date, number and quote is
   either real (given by the person) or visibly marked `[DA FORNIRE: …]` and listed in the hand-off.
   Never fill a gap with plausible invented data: invented reviews and ratings are unfair commercial
   practices in the EU (see Sources), and invented contacts send customers nowhere.
2. **The page sells completely.** Every question a buyer asks before acting is answered on the page:
   what, for whom, price (with VAT for consumers), how to get it (shipping, pickup, booking), what if it
   goes wrong (returns, guarantee), who is behind it (identity, contacts). See `patterns/page-templates`
   and the site-type notes in `site-types/`.
3. **Legal identity is visible.** In Italy the VAT number goes on the home page of a business site
   (DPR 633/1972 art. 35); information-society services must show name, address, contacts, registry and
   VAT number (D.Lgs. 70/2003 art. 7). Companies add registered office and registry number.
4. **Privacy and cookies match what the page really does.** A privacy notice (GDPR art. 13) whenever
   data is collected (forms, bookings, newsletter, orders). A cookie banner only when non-technical
   trackers exist, built to the Garante 2021 rules: nothing set before consent, reject as easy as
   accept, the X closes without consent, scrolling is not consent, choices reviewable from the footer.
5. **It works, not just renders.** Links, forms, buttons, `tel:` and `mailto:` all do something real
   or say clearly that they are demo. A form that posts nowhere is a broken promise.

## Do
- Keep a content inventory (`docs/content.md`): every fact on the page with its source (the person,
  their documents, a URL). Unknown facts become `[DA FORNIRE]` in the page and a list in the hand-off.
- Put legal identity in the footer of every page: business name, address, VAT number, contacts,
  links to privacy, cookies (if any), terms (if selling), accessibility statement (if in EAA scope).
- Show prices the way consumers pay them: VAT included, extra costs (shipping, fees) stated before the
  order button.
- Ship the basics: `<title>` and meta description per page, Open Graph image, favicon set, `404` page,
  `robots.txt` and `sitemap.xml`, `lang` attribute, analytics only with consent when required.
- Test every interactive path once by hand on a phone: tap the phone number, send the form, add to cart.

## Don't
- Don't invent testimonials, star ratings, review counts, "x people are viewing", stock counts or
  discounts. A struck-through "old price" must be the lowest price of the previous 30 days
  (Codice del consumo art. 17-bis).
- Don't leave the EU ODR platform link: the platform closed on 20 July 2025 (Reg. (EU) 2024/3228).
- Don't embed maps, videos or social widgets that set third-party cookies before consent; use a click-to-load
  facade or a plain link.
- Don't ship lorem ipsum, "Nome Cognome", `example.com`, `+39 000…`, "Via Roma 1" or stock "team" faces.

## Checklist
- [ ] `grep -riE "lorem|ipsum|nome cognome|example\.com|xxx|todo|\[da fornire" site/` returns only items listed in the hand-off.
- [ ] Footer: business name, address, VAT number, contacts, legal links.
- [ ] Privacy notice if any data is collected; cookie banner only if non-technical trackers, Garante-compliant.
- [ ] Prices with VAT, extra costs before checkout; shipping, returns and guarantee stated where relevant.
- [ ] Every review or number has a source; discount prices follow the 30-day rule.
- [ ] 404, favicon, OG image, sitemap, robots, `lang`, titles and descriptions.
- [ ] Every link, form and button tested once on a phone.

## Numbers
- Cookie banner: after a refusal, do not ask again for at least 6 months unless processing changes (Garante 2021).
- Analytics count as technical only with IP masking (at least the last IPv4 octet) and no data sharing (Garante 2021).
- Withdrawal right for distance sales to consumers: 14 days (Directive 2011/83/EU art. 9).

## Sources
- DPR 633/1972 art. 35 (VAT number on the website home page): https://www.brocardi.it/testo-unico-iva/titolo-ii/art35.html
- D.Lgs. 70/2003 art. 7 (general information duties of information-society services).
- Garante privacy, Linee guida cookie e altri strumenti di tracciamento, 10 June 2021: https://www.garanteprivacy.it/home/docweb/-/docweb-display/print/9677876
- Regulation (EU) 2024/3228 (ODR platform discontinued from 20 July 2025): https://eur-lex.europa.eu/eli/reg/2024/3228
- D.Lgs. 26/2023 implementing Directive (EU) 2019/2161 "Omnibus" (prior price, reviews): https://osborneclarke.com/node/19795
- Directive 2011/83/EU on consumer rights.
- Not legal advice: for a real business, the owner confirms with an accountant or lawyer.
