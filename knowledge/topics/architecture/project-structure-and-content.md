---
title: Project structure, content modelling and extensibility
area: architecture
aliases: [folder structure, content collections, cms modelling, extensibility, modular architecture, struttura delle cartelle, organizzare il codice, contenuti separati]
---
# Project structure, content modelling and extensibility

## Principles

- **Content separate from code**: texts, prices, hours, team, products in data files (Markdown,
  JSON, YAML) or a CMS, validated by a schema (Astro content collections with Zod).
- **Components by responsibility**: `ui/` (generic: Button, Card), `sections/` (Hero, Pricing),
  `layouts/`, `pages/`, `lib/` (pure logic), `services/` (external APIs behind adapters).
- **One way to do each thing**: one data-fetching helper, one form handler, one image component.
- **Extensibility test**: "Add a new service page", "add a language", "swap the email provider".
  Each should touch ≤ 3 files and no unrelated ones. If not, refactor before launch.

## Content model example (local business)

`services` (title, slug, summary, price_from, duration, body, image) · `team` (name, role, photo,
bio) · `hours` (day, open, close, exceptions) · `faq` (question, answer, topic) · `settings`
(phone, email, address, social links).

## Sources

- The plugin's `skills/architecture/references/structure-*.md`; Astro content collections docs.
