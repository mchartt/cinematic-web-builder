---
title: Row Level Security and multi-tenancy
area: backend-data
aliases: [rls, row level security, multi-tenant, tenants, permissions, policies, custom claims, permessi sui dati, piu clienti nello stesso database]
---
# Row Level Security and multi-tenancy

## Multi-tenancy models

Shared tables with `tenant_id` (most common) · schema per tenant · database per tenant (strong
isolation, heavy ops). Choose shared tables + RLS unless regulation demands isolation.

## RLS pattern

```sql
alter table tickets enable row level security;

create policy "members read tenant tickets" on tickets
  for select using (
    tenant_id in (select tenant_id from memberships where user_id = auth.uid())
  );

create policy "editors write tenant tickets" on tickets
  for insert with check (
    exists (select 1 from memberships m
            where m.user_id = auth.uid() and m.tenant_id = tickets.tenant_id and m.role in ('editor','admin'))
  );
```

## Rules

- Enable RLS on every exposed table; default deny.
- Separate policies per operation (select, insert, update, delete); `using` filters rows read,
  `with check` validates rows written.
- Index columns used in policies (`tenant_id`, `user_id`).
- Complex permission joins slow every query: cache permissions as **custom claims** in the JWT
  (`app_metadata`) and keep them in sync with triggers; or use `security definer` functions carefully.
- Tenant from the URL or domain must be validated against membership server-side; never trust it.
- Test policies with users of different tenants and roles (pgTAP or integration tests).

## Sources

- Lorenz (multi-tenancy design, RLS policies, custom claims, tenant-based login).
- `open/owasp-cheatsheets/Multi_Tenant_Security_Cheat_Sheet.md`, `Authorization_Cheat_Sheet.md`.
