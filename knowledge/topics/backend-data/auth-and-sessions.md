---
title: Authentication flows and sessions
area: backend-data
aliases: [authentication, login, magic link, otp, oauth, passkeys, password reset, sessions, accesso utenti, login, registrazione, password, sessione]
---
# Authentication flows and sessions

## Options, in order of preference for consumer sites

1. **Passkeys** (WebAuthn): phishing-resistant, no passwords to leak; supported by all major
   platforms. Offer as primary with a fallback.
2. **Social / OIDC** (Google, Apple, Microsoft): fewer passwords; ask only needed scopes.
3. **Magic links / email OTP**: simple; the link must be single-use, short-lived (≤ 15 min), and
   bound to the session that requested it when possible.
4. **Password**: allow 8–64+ chars, all characters, paste, password managers; check against
   breached-password lists; no composition rules; rate-limit and lock progressively.

## Flows to get right

Sign-up (verify email before sensitive actions) · login · logout (server-side session revoke) ·
password reset (token single-use, expires, does not reveal if email exists) · email change
(confirm both addresses) · MFA enrolment and recovery codes · redirect URL allow-list (no open redirects).

## Sessions

HttpOnly, Secure, `SameSite=Lax` (or Strict) cookies; rotate session ID on login; idle and absolute
timeouts; re-authenticate for sensitive actions. Avoid storing tokens in `localStorage`.

## Sources

- Lorenz (Supabase auth, magic links, redirect URLs, server-side flows);
  `open/owasp-cheatsheets/Authentication_Cheat_Sheet.md`, `Session_Management_Cheat_Sheet.md`,
  `open/owasp-asvs-5/0x15-V6-Authentication.md`.
