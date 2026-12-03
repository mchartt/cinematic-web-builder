---
title: Protecting forms and endpoints from abuse
area: security
aliases: [spam, rate limiting, bots, captcha, turnstile, honeypot, csrf, card testing, spam nei moduli, robot, captcha, abuso dei moduli]
---
# Protecting forms and endpoints from abuse

- **Server validation** of every field (type, length, format); reject unknown fields.
- **Spam**: honeypot field, minimum time to submit (e.g. ≥ 3 s), server-side content checks,
  invisible challenges (Cloudflare Turnstile) only when spam persists. No image CAPTCHAs (accessibility).
- **Rate limits** per IP and per account on login, sign-up, password reset, contact, search,
  checkout (e.g. 5 logins per minute per account, progressive delays).
- **CSRF**: `SameSite=Lax` cookies plus framework CSRF tokens or `Origin`/`Sec-Fetch-Site` checks for state-changing requests.
- **Email header injection**: never put user input into email headers unescaped.
- **Card testing**: rate-limit payment attempts, use the payment provider's fraud tools, require
  CVC/3DS, alert on spikes of declines.
- **Enumeration**: same response for "email exists" and "email doesn't" on reset and sign-up.

## Sources

- `open/owasp-cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.md`, `Input_Validation_Cheat_Sheet.md`, `Denial_of_Service_Cheat_Sheet.md`.
