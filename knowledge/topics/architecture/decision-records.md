---
title: Architecture decision records (ADR)
area: architecture
aliases: [adr, decision log, architecture decisions, trade-offs, decisioni di architettura, registro delle decisioni]
---
# Architecture decision records (ADR)

An ADR records one significant decision so future maintainers know **why**.

Template: Title (`ADR-007: Use Astro for the marketing site`) · Status (proposed, accepted,
superseded by ADR-x) · Context (forces, constraints, requirements with numbers) · Decision ·
Alternatives considered (at least two, with why not) · Consequences (positive, negative) · Trade-off
in one sentence.

Write one for: framework, hosting, CMS, auth, database, payment provider, analytics, any irreversible
or costly choice. Keep them short (≤ 1 page) in `docs/adr/NNN-title.md`. Never edit an accepted ADR's
decision; supersede it.

## Sources

- Michael Nygard, "Documenting Architecture Decisions"; the plugin template `shared/templates/adr.md`.
