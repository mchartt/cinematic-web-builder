---
title: File storage, realtime and serverless functions
area: backend-data
aliases: [storage, uploads, realtime, websockets, edge functions, serverless, webhooks, cron, caricare file, archiviazione file, funzioni serverless, tempo reale]
---
# File storage, realtime and serverless functions

## Uploads

Validate type by content (magic bytes), not extension; limit size; rename to random IDs; store
outside the web root or in object storage with per-user policies; serve user files from a separate
domain; strip EXIF location from photos; scan if risk warrants. Signed URLs with short expiry for private files.

## Realtime

Use for collaboration, live status, chat, dashboards. Authorise channels (RLS applies to Postgres
changes in Supabase); throttle updates; handle reconnects and missed events (refetch on reconnect).

## Serverless / edge functions

Good for webhooks (Stripe, forms), scheduled jobs, server-only secrets, image processing. Verify
webhook signatures; make handlers idempotent (events can repeat); keep cold-start budgets in mind;
log with request IDs.

## Sources

- Lorenz (storage, realtime, edge functions); `open/owasp-cheatsheets/File_Upload_Cheat_Sheet.md`.
