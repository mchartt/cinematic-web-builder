---
title: Secrets and the software supply chain
area: security
aliases: [secrets, api keys, env, dependencies, npm audit, sri, dependabot, github actions security, chiavi segrete, chiavi api, dipendenze sicure]
---
# Secrets and the software supply chain

## Secrets

- Keys live in environment variables or the host's secret store; `.env` is git-ignored; ship
  `.env.example` with names only.
- Browser-exposed variables (`PUBLIC_*`, `NEXT_PUBLIC_*`) must be publishable keys only.
- Scope keys minimally (read-only, domain-restricted for maps); rotate on staff change or leak.
- Enable secret scanning and push protection on GitHub. If a secret was committed, **rotate it**:
  rewriting history is not enough.
- The plugin never prints keys (`shared/scripts/key-present.sh` checks presence only).

## Supply chain (OWASP A03:2025)

- Fewer dependencies; prefer the platform (CSS, `fetch`, `Intl`) over packages.
- Lockfile committed; `npm ci` in CI; `npm audit --omit=dev` and Dependabot/Renovate weekly.
- Check new packages: maintainers, downloads, recent ownership changes, install scripts.
- Third-party scripts: self-host when possible; otherwise `integrity` (SRI) + `crossorigin`, and CSP allow-list.
- GitHub Actions: pin by commit SHA, least `permissions:`, no secrets in pull requests from forks.
- Generate an SBOM for client deliveries when required.

## Sources

- `open/owasp-cheatsheets/Secrets_Management_Cheat_Sheet.md`, `NPM_Security_Cheat_Sheet.md`,
  `Software_Supply_Chain_Security_Cheat_Sheet.md`, `CI_CD_Security_Cheat_Sheet.md`.
