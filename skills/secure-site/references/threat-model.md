# Threat model worksheet

Copy into `docs/security.md`.

1. **System**: list components (browser, CDN, static host or server, functions, database,
   storage, third parties) and draw the data flow in Mermaid with trust boundaries.
2. **Assets**: personal data, accounts, admin, payments, content integrity, availability, API keys.
3. **Threats per boundary (STRIDE)**: spoofing, tampering, repudiation, information disclosure,
   denial of service, elevation of privilege.
4. **Abuse cases**: form spam, scraping, fake bookings, coupon abuse, credential stuffing,
   card testing, upload of malicious files, prompt injection (if an AI feature reads user content).
5. **Controls table**: threat · control · where implemented · test · owner · status.
6. **Residual risks** accepted by the owner, with date.

Full guidance: `../../../knowledge/open/owasp-cheatsheets/Threat_Modeling_Cheat_Sheet.md`.
