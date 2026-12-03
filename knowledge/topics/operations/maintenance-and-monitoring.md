---
title: Maintenance routines and monitoring
area: operations
aliases: [maintenance, monitoring, uptime, updates, website care plan, checklist, manutenzione del sito, aggiornamenti, sito offline, controlli mensili]
---
# Maintenance routines and monitoring

## Monitoring

Uptime check every 1–5 min (Better Stack, UptimeRobot, Cloudflare health checks) with alerts;
SSL and domain expiry alerts; error tracking (Sentry) for apps; Core Web Vitals field data monthly;
form delivery test (a canary submission weekly).

## Routines

| When | Tasks |
|---|---|
| Weekly | read alerts; check forms deliver; review spam; content updates |
| Monthly | dependency updates (Renovate PRs); analytics and Search Console review; broken links; backups verified |
| Quarterly | restore test; accessibility spot check; performance audit; review third-party scripts; refresh top pages |
| Yearly | domain and licences; privacy and cookie policy review; design and content audit; framework major upgrades; re-run threat model |

The plugin's `maintain-site` lane turns this table into a dated checklist in `docs/maintenance.md`.

## Sources

- *How To Website Design 2026* (routine maintenance checklist, expanding beyond the basics).
