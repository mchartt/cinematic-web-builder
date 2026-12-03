# Headers and CSP by host

Baseline values and the strict-CSP approach: knowledge `security/security-headers-and-csp`.

## Netlify / Cloudflare Pages: `public/_headers`
```
/*
  Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Cross-Origin-Opener-Policy: same-origin
  Content-Security-Policy-Report-Only: default-src 'self'; img-src 'self' data: https:; script-src 'self'; style-src 'self'; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'
```

## Vercel: `vercel.json`
```json
{ "headers": [ { "source": "/(.*)", "headers": [
  { "key": "Strict-Transport-Security", "value": "max-age=63072000; includeSubDomains; preload" },
  { "key": "X-Content-Type-Options", "value": "nosniff" },
  { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" }
] } ] }
```

## Next.js with nonces
Generate a nonce in `middleware.ts` per request, set `Content-Security-Policy` with
`script-src 'nonce-<n>' 'strict-dynamic'`, pass the nonce to scripts. See
`../../../knowledge/open/owasp-cheatsheets/Nextjs_Security_Cheat_Sheet.md`.

## Astro static
No inline scripts (Astro bundles them) → `script-src 'self'`. If inline is needed, use hashes.
Astro's experimental CSP support can generate hashes at build time; check current docs.

## `/.well-known/security.txt`
```
Contact: mailto:security@example.com
Expires: 2027-12-31T23:59:59Z
Preferred-Languages: en, it
```

Roll out: report-only for a week, read reports, then enforce. Verify after deploy with
`curl -sI https://site | grep -i -E 'strict|content-security|x-content|referrer|permissions'`.
