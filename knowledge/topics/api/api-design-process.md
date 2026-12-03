---
title: API design process: capabilities before endpoints
area: api
aliases: [api design, capabilities, consumer needs, api first, design process, progettare una api, servizi per app]
---
# API design process: capabilities before endpoints

Design an API from what its consumers need to **do**, not from the database or the provider's
internal structure.

## Steps

1. **List consumers and their goals** (web front end, mobile app, partner, internal job).
2. **Walk nominal paths**: for each goal, the steps a consumer takes ("search products → see one → add to cart → check out").
3. **Walk alternative and failure paths**: out of stock, payment refused, session expired.
4. **Name capabilities** (operations) with inputs and outputs in plain words.
5. **Check focus**: not too specific to one screen, not leaking provider concepts (table names, internal IDs, status codes from vendors).
6. **Map to a style**: REST resources and HTTP (most public APIs), RPC/actions for commands,
   GraphQL for flexible read-heavy clients, events/webhooks for async.
7. **Describe** in OpenAPI; review with consumers before coding (contract first).
8. **Layer constraints**: security, efficiency, context (mobile, partners), evolution.

A simple canvas per capability: who, goal, step, operation name, inputs, outputs, errors, frequency, sensitivity.

## Sources

- Arnaud Lauret, *The Design of Web APIs*, 2nd ed. (capabilities-first method, layered design). See [reading guide](../../library/design-web-apis.md). Wording and canvas fields here are ours.
