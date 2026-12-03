---
title: Using OWASP ASVS 5.0 on website projects
area: security
aliases: [asvs, verification standard, security requirements, security levels, requisiti di sicurezza, verifica sicurezza]
---
# Using OWASP ASVS 5.0 on website projects

ASVS 5.0.0 (May 2025) has 17 chapters: V1 Encoding and Sanitization · V2 Validation and Business
Logic · V3 Web Frontend Security · V4 API and Web Service · V5 File Handling · V6 Authentication ·
V7 Session Management · V8 Authorization · V9 Self-contained Tokens · V10 OAuth and OIDC ·
V11 Cryptography · V12 Secure Communication · V13 Configuration · V14 Data Protection ·
V15 Secure Coding and Architecture · V16 Security Logging and Error Handling · V17 WebRTC.

## Which level

- **L1**: every public site. Lighter than in 4.0; achievable for small sites.
- **L2**: sites with accounts, payments, personal or health data — most web apps.
- **L3**: high-value targets (finance, health records, critical infrastructure).

## How the plugin uses it

`secure-site` picks the level in `docs/security.md`, selects the chapters that apply (a static
brochure skips V6–V10), turns requirements into checks and tests, and `security-reviewer` verifies
with evidence. The full text is in `open/owasp-asvs-5/`.

## Sources

- OWASP ASVS 5.0.0 (github.com/OWASP/ASVS); softwaremill.com "What's new in ASVS 5.0".
