---
name: secure-site
description: "Security for website projects: threat model, OWASP ASVS 5.0 level choice, security headers and Content Security Policy, forms and abuse protection, authentication and sessions, authorisation and Supabase Row Level Security, secrets and supply chain (OWASP Top 10:2025 A03), privacy and cookies, logging, backups and incident plan. Works as gate 7S in build-site, as a check inside change-site, or alone on any site. Triggers: \"is my site secure\", \"security review\", \"add a CSP\", \"harden the site\", \"OWASP\", \"sicurezza del sito\", \"proteggi il modulo\"."
metadata:
  version: "3.6.1"
---

# Secure site

Reply in the user's language. Never run active attacks against systems the person does not own or
is not authorised to test. Never print secrets.

## 1. Scope and level
Read `docs/architecture.md` and `docs/goals.md` (NFRs). Choose the ASVS 5.0 level:
L1 (every public site), L2 (accounts, payments, personal data), L3 (high value). Record it in
`docs/security.md` (template `../../shared/templates/security.md`).

## 2. Threat model (30 minutes)
Data-flow diagram with trust boundaries; STRIDE and abuse cases per boundary; controls with owner
and test. Guide: `references/threat-model.md` and knowledge `security/threat-modelling-lite`.

## 3. Controls by surface

| Surface | Must have | Reference |
|---|---|---|
| Every site | HTTPS + HSTS, security headers, CSP (report-only then enforce), no secrets in client, dependency audit, SRI or self-hosting for third-party scripts, `security.txt` | `references/headers-csp.md` |
| Forms | server validation, honeypot + time check, rate limit, CSRF protection, no email header injection, spam provider only if needed | `references/forms-auth-data.md` |
| Accounts | passkeys or OIDC preferred; password rules per ASVS V6; secure cookies; session rotation; reset flow; MFA for admins | same |
| Data / Supabase | RLS on every exposed table; service key server-only; least-privilege policies; tests per role and tenant | same |
| Uploads | type by content, size limits, random names, private storage, signed URLs | same |
| Payments | hosted checkout or provider elements; verify webhooks; idempotent handlers; card-testing limits | same |
| Ops | logs of security events, alerting, backups with restore test, incident plan | knowledge `security/incident-response-and-backups` |
| Privacy | consent before non-essential cookies, policy matches reality, DPA with processors | knowledge `security/privacy-gdpr-cookies` |

## 4. Verify
`security-reviewer` checks the code, configs and live headers against the chosen ASVS chapters
and the Top 10:2025 table, read-only, and reports findings with evidence. Add automated checks:
`npm audit` in CI, header test in post-deploy smoke tests, CSP report endpoint.

## 5. Gate 7S passes when
No blocking findings open; material findings fixed or accepted in writing by the owner;
`docs/security.md` has level, threat model, controls with tests, and the incident contacts.
