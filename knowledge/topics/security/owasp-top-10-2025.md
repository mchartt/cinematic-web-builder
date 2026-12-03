---
title: OWASP Top 10:2025 for website builders
area: security
aliases: [owasp, top 10, web security risks, vulnerabilities, appsec, rischi di sicurezza, vulnerabilita principali]
---
# OWASP Top 10:2025 for website builders

The OWASP Top 10:2025 (presented November 2025; eighth edition, 248 CWEs mapped) is an awareness
list, not a checklist. Use ASVS 5.0 for verification. Below: what each risk means for a typical
site built with this plugin and the control that prevents it.

| # | Risk | On a website | Primary controls |
|---|---|---|---|
| A01 | **Broken Access Control** (now includes SSRF) | user sees another user's booking; admin pages reachable; server fetches attacker URLs | deny by default; check ownership on every request; RLS; allow-list outbound URLs |
| A02 | **Security Misconfiguration** | missing headers, open storage buckets, debug on, default creds | security headers, CSP, least-privilege configs, IaC review |
| A03 | **Software Supply Chain Failures** (new; expands vulnerable components) | compromised npm package, unpinned CDN script, hijacked GitHub Action | lockfiles, `npm audit`/Dependabot, SRI, pin actions by SHA, minimal dependencies |
| A04 | **Cryptographic Failures** | HTTP pages, weak password hashing, secrets in Git | HTTPS + HSTS, Argon2id/bcrypt, secret managers |
| A05 | **Injection** (incl. XSS) | SQL via string concat, HTML injection in reviews or CMS | parameterised queries, output encoding, sanitise rich text (DOMPurify), CSP |
| A06 | **Insecure Design** | coupon reusable unlimited, no rate limit on booking | threat modelling, abuse cases, business limits |
| A07 | **Authentication Failures** | credential stuffing, weak reset flow | passkeys/MFA, breached-password checks, rate limits, secure sessions |
| A08 | **Software or Data Integrity Failures** | unsigned webhooks, untrusted deserialisation, auto-updates | verify signatures, integrity checks, protected CI |
| A09 | **Security Logging & Alerting Failures** | no record of admin logins or failed payments | log security events, alert on anomalies, keep logs safe |
| A10 | **Mishandling of Exceptional Conditions** (new) | errors leak stack traces; failures leave half-finished orders; fail open | fail closed, transactional changes, generic error pages, handle every error path |

## Sources

- OWASP Top 10:2025 (owasp.org/Top10/2025); industry summaries (Invicti, SecurityWeek, Qualys, 2025–2026).
- `open/owasp-cheatsheets/` (detailed guidance per control); `open/owasp-asvs-5/` (requirements).
