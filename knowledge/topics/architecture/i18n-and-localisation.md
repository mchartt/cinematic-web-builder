---
title: Internationalisation and localisation
area: architecture
aliases: [i18n, l10n, multilingual, hreflang, translation, locale routing, sito multilingua, traduzioni, piu lingue, clienti stranieri]
---
# Internationalisation and localisation

- **URL per language**: `/it/…`, `/en/…` (subfolders are simplest for SEO); never switch language by cookie only.
- `<html lang="it">`, `hreflang` alternates on every page including `x-default`, canonical per language.
- Language switcher lists languages in their own name ("Italiano", "English"), no flags for languages.
- Translate everything: alt text, meta descriptions, form errors, emails, structured data, legal pages.
- Store strings outside components; plurals and gender with ICU MessageFormat (`Intl.PluralRules`).
- Format with `Intl`: dates, numbers, currency, lists, relative time.
- Layout survives 30–40 % longer strings (German) and RTL (`dir="rtl"`, logical CSS properties).
- Fonts cover all scripts; test accents and diacritics in display type (line height clipping).
- Machine translation needs human review for marketing and legal text.

## Sources

- `open/webdev-learn/design/internationalization.md`; Google Search Central on hreflang.
