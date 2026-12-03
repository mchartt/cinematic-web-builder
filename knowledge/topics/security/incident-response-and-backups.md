---
title: Backups, incident response and recovery
area: security
aliases: [backup, restore, incident, defacement, compromised site, disaster recovery, rollback, sito violato, sito hackerato, cosa fare se, ripristino, backup, password rubate]
---
# Backups, incident response and recovery

## Backups (3-2-1)

Three copies, two media, one off-site. For Git-deployed static sites the repo is the backup of
code; still back up the CMS content, database (daily + point-in-time if available), uploaded
media and DNS records. **Test a restore** every quarter and after major changes.

## Rollback

Every deploy is immutable and can be re-promoted (Vercel, Netlify, Cloudflare Pages keep history).
Database migrations need a down path or a tested forward fix.

## Incident playbook (short)

1. Detect (uptime alert, user report, unusual logs).
2. Contain: put site in maintenance or roll back; rotate keys; revoke sessions.
3. Investigate: what, when, how, what data.
4. Recover: clean deploy from known-good commit; restore data.
5. Notify: client, users, authority (GDPR 72 h) as required.
6. Learn: post-mortem with actions; add a test or monitor.

## Sources

- *How To Website Design 2026* (security and backups, maintenance); OWASP Logging and Incident cheat sheets.
