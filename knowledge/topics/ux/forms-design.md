---
title: Form design
area: ux
aliases: [forms, input, validation, checkout form, sign up, contact form, autocomplete, moduli, modulo di contatto, campi del modulo, modulo scomodo]
---
# Form design

Forms are where websites make money and where they lose people. Every field costs completions.

## Structure

- Ask only what you need now. Each optional field: question whether it exists.
- One column. Logical groups with `<fieldset>` and `<legend>`.
- Labels **above** fields, always visible (placeholders are not labels).
- Mark optional fields, not required ones, when most are required.
- Button text says the result: "Book table", not "Submit".

## Inputs

| Need | Use |
|---|---|
| email | `type="email" autocomplete="email"` |
| phone | `type="tel" autocomplete="tel"` |
| name | one field `autocomplete="name"` (split only if required by the business) |
| address | `autocomplete="street-address"`, `postal-code`, `country` |
| one-time code | `autocomplete="one-time-code" inputmode="numeric"` |
| new password | `autocomplete="new-password"`, show/hide toggle, allow paste |
| date | native `type="date"` unless you need ranges |
| few choices (≤ 5) | radio buttons, not a select |

## Validation

- Validate on blur or submit, not on every keystroke (except helpful live checks like password rules).
- Errors in text next to the field, linked with `aria-describedby`, plus a summary at the top
  after submit with links to fields; move focus to the summary.
- Keep everything the person typed. Never clear a form on error.
- Server-side validation always (client checks are convenience, not security).

## Anti-spam without hurting people

Honeypot field + time-to-submit check + server rate limit; invisible challenge (Cloudflare
Turnstile) if needed. Avoid image CAPTCHAs (WCAG 3.3.8, conversion loss).

## Sources

- `open/webdev-learn/forms/` (complete web.dev Forms course); Păduraru (forms, sign-up, sign-in, checkout pages).
- OWASP cheat sheets: Input Validation, Authentication (see `open/owasp-cheatsheets/`).
