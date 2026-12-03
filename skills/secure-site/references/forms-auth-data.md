# Forms, authentication and data controls

## Forms (static sites)
- Use a provider that validates server-side and supports spam protection (Netlify Forms,
  Formspree, a serverless function you own). Never send mail from the browser with exposed keys.
- Honeypot (`<input name="company" tabindex="-1" autocomplete="off" hidden>`) and minimum time
  (reject submissions < 3 s after render). Rate limit per IP in the function.
- Validate length and format server-side; strip CR/LF from anything that goes into email headers.

## Authentication
Order: passkeys → OIDC (Google/Apple/Microsoft) → magic link → password. Password rules per ASVS V6:
min 8 (12+ recommended), max ≥ 64, any characters, paste allowed, breached-password check, no
composition rules, no periodic rotation. Sessions: HttpOnly, Secure, SameSite=Lax cookies,
rotate on login, idle + absolute timeout, server-side logout. Admins: MFA required.

## Authorisation
Deny by default; check ownership on every request server-side; never trust IDs, roles or tenant
from the client. Supabase: RLS on every exposed table; policies per operation; service-role key
only server-side; tests per role and tenant. Knowledge: `backend-data/row-level-security-and-multitenancy`.

## Data
Collect less; encrypt sensitive columns; retention periods; export and delete on request; logs
without secrets or full personal data.

Deep references: `../../../knowledge/open/owasp-asvs-5/` (V2, V6, V7, V8, V14),
`../../../knowledge/open/owasp-cheatsheets/` (Authentication, Session Management, Authorization,
Input Validation, File Upload, CSRF).
