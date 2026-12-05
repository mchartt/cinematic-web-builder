---
name: maintain-site
description: "Keeps a live website healthy after launch: dependency and framework updates, backups and restore tests, uptime and error monitoring, Core Web Vitals and Search Console review, broken links, accessibility spot checks, privacy and legal page review, domain and certificate renewals, content freshness. Runs the weekly, monthly, quarterly or yearly routine and records it. Triggers: \"monthly check\", \"update dependencies\", \"maintain my site\", \"is everything ok with the site\", \"manutenzione del sito\", \"aggiorna il sito\"."
metadata:
  version: "3.3.0"
---

# Maintain site

Reply in the user's language. Routine work; ask before anything paid, destructive or visible to
visitors.

1. Open `docs/maintenance.md` (create from `../../shared/templates/maintenance.md` if missing) and
   pick the due routine: weekly, monthly, quarterly, yearly.
2. Run its checklist (details in knowledge `operations/maintenance-and-monitoring`):
   - **Updates**: `npm outdated`; apply patch/minor updates on a branch; read changelogs for majors;
     run checks, tests, build; preview deploy; merge with the person's yes.
   - **Security**: `npm audit --omit=dev`; headers still present; secrets not exposed; review new
     third-party scripts; renew keys due for rotation. Findings go to `secure-site`.
   - **Backups**: confirm last backup dates; quarterly restore test into a scratch environment.
   - **Monitoring**: uptime alerts, error tracking, form canary submission.
   - **Performance and SEO**: field Core Web Vitals, Search Console coverage and queries, broken links.
   - **Accessibility**: axe on top pages; keyboard pass on changed templates.
   - **Content and legal**: outdated pages, prices, hours, team; privacy and cookie policy vs reality;
     accessibility statement date.
   - **Renewals**: domain, certificates, paid plans, licences.
3. Sort what you found by severity (`../../shared/quality-gates.md`, "Severity of findings") and act
   on it within these times:

   | Finding | Severity | Act |
   |---|---|---|
   | Site down, forms not delivering, payment failing | blocking | now: tell the person, open an incident (`knowledge` security/incident-response-and-backups) |
   | Security update for a known exploited flaw, leaked key, exposed file | blocking | within 24 hours: patch or rotate through `secure-site` |
   | Backup older than its schedule, or a restore test that failed | blocking | this routine: fix before closing it |
   | Other security update, Core Web Vitals turned poor, broken links on key pages | material | within the month, as a `change-site` request |
   | Minor dependency updates, small content fixes | minor | batch them into the next monthly routine |

4. Record results with date in `docs/maintenance.md`; open items become `change-site` requests.
5. Offer a scheduled task for the next routine if the person wants reminders.
