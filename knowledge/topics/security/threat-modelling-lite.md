---
title: Lightweight threat modelling for websites
area: security
aliases: [threat model, stride, abuse cases, attack surface, risk assessment, analisi delle minacce, rischi del sito]
---
# Lightweight threat modelling for websites

Thirty minutes per project, recorded in `docs/security.md`.

1. **What are we building?** Draw the data flow: browser, CDN, server/functions, database,
   third parties (payments, email, analytics, maps, CMS). Mark trust boundaries.
2. **What can go wrong?** Walk STRIDE per boundary: Spoofing, Tampering, Repudiation, Information
   disclosure, Denial of service, Elevation of privilege. Add **abuse cases**: spam forms, scraping
   prices, coupon abuse, fake bookings, account takeover, card testing on checkout.
3. **What will we do?** For each threat: control, owner, test. Prefer controls that remove the
   asset (static site, no accounts) over controls that guard it.
4. **Did we do a good job?** Review at gate 7S; re-run when a feature adds data or a new integration.

## Typical assets

Customer personal data, admin access, payment flow integrity, reputation (defacement), availability
during campaigns, API keys and quotas.

## Sources

- OWASP Threat Modeling Cheat Sheet (`open/owasp-cheatsheets/Threat_Modeling_Cheat_Sheet.md`); Adam Shostack, "Four Question Framework".
