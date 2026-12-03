---
title: REST resources and HTTP semantics
area: api
aliases: [rest, http methods, status codes, resources, paths, idempotency, problem details, metodi http, codici di stato, risorse rest]
---
# REST resources and HTTP semantics

## Resources and paths

Nouns in plural collections: `/products`, `/products/{productId}`, sub-resources
`/orders/{orderId}/items`. Lowercase, hyphens, no verbs, no file extensions, stable IDs (not
database row numbers if they leak volume; use UUIDs or slugs).

## Methods

| Method | Use | Safe | Idempotent |
|---|---|---|---|
| GET | read | yes | yes |
| POST | create, or a "do" action (`/orders/{id}/cancel`) | no | no (use Idempotency-Key header) |
| PUT | replace | no | yes |
| PATCH | partial update | no | no (unless designed) |
| DELETE | remove | no | yes |

## Inputs

Path for identity, query for filtering/sorting/pagination, body for content, headers for metadata
(auth, idempotency, content negotiation).

## Status codes that matter

200 OK · 201 Created (+ `Location`) · 202 Accepted (async) · 204 No Content · 400 Bad Request
(malformed) · 401 Unauthenticated · 403 Forbidden · 404 Not Found · 409 Conflict · 412 Precondition
Failed (ETag) · 422 Unprocessable (validation) · 429 Too Many Requests (+ `Retry-After`) ·
500/502/503 server side.

## Errors

Use RFC 9457 Problem Details (`application/problem+json`): `type`, `title`, `status`, `detail`,
`instance`, plus field errors. Never leak stack traces.

## Sources

- Lauret (representing operations with HTTP, REST principles); RFC 9110, RFC 9457.
- `open/owasp-cheatsheets/REST_Security_Cheat_Sheet.md`.
