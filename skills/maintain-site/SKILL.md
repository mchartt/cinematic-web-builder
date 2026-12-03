---
name: maintain-site
description: "Keeps a live website healthy after launch: dependency and framework updates, backups and restore tests, uptime and error monitoring, Core Web Vitals and Search Console review, broken links, accessibility spot checks, privacy and legal page review, domain and certificate renewals, content freshness. Runs the weekly, monthly, quarterly or yearly routine and records it. Triggers: \"monthly check\", \"update dependencies\", \"maintain my site\", \"is everything ok with the site\", \"manutenzione del sito\", \"aggiorna il sito\"."
metadata:
  version: "3.0.0"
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
3. Record results with date in `docs/maintenance.md`; open items become `change-site` requests.
4. Offer a scheduled task for the next routine if the person wants reminders.
