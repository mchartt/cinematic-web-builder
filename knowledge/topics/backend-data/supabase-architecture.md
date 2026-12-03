---
title: Supabase architecture for production web apps
area: backend-data
aliases: [supabase, postgres, postgrest, gotrue, realtime, storage, edge functions, baas, backend supabase, database postgres gestito]
---
# Supabase architecture for production web apps

Supabase is Postgres plus services around it: **Auth** (GoTrue), **PostgREST** (auto REST API from
the schema), **Realtime** (changes over websockets), **Storage** (S3-compatible objects with
policies), **Edge Functions** (Deno), **Studio** (dashboard), image transformations, behind an API gateway.

## Architecture rules

- **The database is the security boundary**: every table exposed through the API has **Row Level
  Security enabled** and explicit policies. The `anon` key is public; RLS is what protects data.
- **Service-role key** only on the server (never in the browser, never in Git).
- Use the server client in Next.js server components, route handlers and middleware with cookie-based
  sessions (`@supabase/ssr`); the browser client only for user-scoped calls.
- Schema in **migrations** under version control (`supabase migration new`), seed data for local dev,
  `supabase start` for a local stack, generated TypeScript types (`supabase gen types`).
- Business rules that must hold for every client: constraints, triggers or Postgres functions,
  not only front-end code.
- Backups and point-in-time recovery on paid plans; test restore.

## Sources

- David Lorenz, *Building Production-Grade Web Applications with Supabase* (architecture, Next.js
  setup, auth, multi-tenancy, RLS). See [reading guide](../../library/supabase-production-web-apps.md).
- Supabase documentation (2026).
