---
title: API data modelling, OpenAPI and JSON Schema
area: api
aliases: [openapi, swagger, json schema, data model, api contract, pagination, modello dei dati api, contratto api]
---
# API data modelling, OpenAPI and JSON Schema

## Data design

- Ready-to-use data: return what consumers need to display or decide (labels, computed totals,
  formatted alongside raw values where useful).
- Standard formats: ISO 8601 dates with time zone (`2026-12-03T09:40:00+01:00`), ISO 4217 currency
  with amounts as integers in minor units or decimal strings, ISO 3166 countries, BCP 47 languages, E.164 phones.
- Consistent names (`camelCase` or `snake_case`, one only), booleans as `isX/hasX`, no abbreviations.
- Granularity: summaries in lists, full objects in detail; avoid huge nested graphs.
- Enumerations documented and extensible (consumers must tolerate unknown values).

## Pagination, filtering, sorting

Cursor pagination for feeds (`?cursor=…&limit=20`, return `nextCursor`); offset for small admin
lists. Filters as query params; sorting `?sort=-createdAt`.

## OpenAPI 3.1

Paths, operations (`operationId`, summary), parameters, request bodies, responses per status,
reusable `components/schemas` in JSON Schema 2020-12, security schemes, examples. Lint with Spectral
using your own style rules; generate docs, mocks and types from it.

## Sources

- Lauret (modelling data, OpenAPI, JSON Schema, user-friendly data, automating guidelines).
