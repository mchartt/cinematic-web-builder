---
title: Relational database design for web apps
area: backend-data
aliases: [postgres, schema design, normalisation, indexes, migrations, constraints, progettare il database, tabelle, relazioni]
---
# Relational database design for web apps

- Model the domain first (entities, relations, lifecycle), then tables.
- Normalise to 3NF; denormalise only for measured read performance (and keep it consistent with triggers or views).
- Primary keys: `uuid` (v7 for ordered inserts) or `bigint identity`; foreign keys always declared.
- Constraints carry invariants: `not null`, `check (start_at < end_at)`, `unique (tenant_id, slug)`, enums or lookup tables.
- `created_at`, `updated_at` timestamps with time zone (`timestamptz`).
- Index foreign keys and columns in `where`/`order by`; check with `explain analyze`.
- Soft delete only when needed (and exclude in RLS/views).
- Migrations are forward-only, reviewed, tested on a copy; destructive changes in two steps (expand, then contract).
- Personal data: minimise, encrypt sensitive columns, set retention.

## Sources

- Lorenz (database planning for the ticket system); course material Databases 2 (concepts).
