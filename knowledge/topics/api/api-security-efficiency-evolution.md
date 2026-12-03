---
title: API security, efficiency and evolution
area: api
aliases: [api security, versioning, breaking changes, rate limiting, caching, etag, oauth, sicurezza api, versioni api, limiti di richieste]
---
# API security, efficiency and evolution

## Security

Authenticate every non-public call (OAuth 2.1/OIDC for third parties; session cookies for your
own web front end). **Authorise per object** (broken object-level authorisation is the top API
risk): check the caller may access *this* order. Validate inputs against the schema; limit sizes;
rate-limit per user and IP; never return more fields than needed (mass assignment and data exposure).

## Efficiency

HTTP caching (`Cache-Control`, `ETag`/`If-None-Match`), compression, pagination, sparse fields
(`?fields=`), batch endpoints for chatty clients, async jobs with 202 + status URL for long work.

## Evolution

- Non-breaking: add optional fields, new endpoints, new enum values (if documented as extensible).
- Breaking: remove/rename fields, change types or meaning, add required inputs, change errors.
- Version only when breaking (`/v2` or media-type versioning); announce deprecation with
  `Deprecation` and `Sunset` headers; keep a changelog.

## Sources

- Lauret (secure, efficient, context, modifying an API); OWASP API Security Top 10 (2023);
  `open/owasp-asvs-5/0x13-V4-API-and-Web-Service.md`.
