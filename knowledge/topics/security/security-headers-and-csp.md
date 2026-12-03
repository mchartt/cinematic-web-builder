---
title: Security headers and Content Security Policy
area: security
aliases: [csp, content security policy, hsts, headers, x-frame-options, permissions policy, nonce, intestazioni di sicurezza, header di sicurezza]
---
# Security headers and Content Security Policy

## Baseline headers for every site

```
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
Content-Security-Policy: (see below)
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(self)
Cross-Origin-Opener-Policy: same-origin
Frame-ancestors via CSP (replaces X-Frame-Options)
```

## CSP

Static sites (no inline scripts):
```
default-src 'self'; img-src 'self' data: https:; font-src 'self'; style-src 'self';
script-src 'self'; connect-src 'self' https://plausible.io; frame-ancestors 'none';
base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests
```

Server-rendered apps: **strict CSP with nonces** (`script-src 'nonce-{random}' 'strict-dynamic'`),
generated per response (Next.js middleware). Roll out with `Content-Security-Policy-Report-Only`
and a report endpoint first; then enforce. Avoid `unsafe-inline` and `unsafe-eval`.

## Where to set them

Netlify `_headers`, Vercel `vercel.json` headers, Cloudflare Pages `_headers`, Next.js `headers()`
or middleware. Check with securityheaders.com or Mozilla Observatory after deploy.

## Sources

- `open/owasp-cheatsheets/Content_Security_Policy_Cheat_Sheet.md`, `HTTP_Headers_Cheat_Sheet.md`;
  MDN CSP reference.
