---
name: knowledge
description: "Searches the cinematic-web-builder knowledge base and answers with citations: modern web and visual design, typography, colour, UX, accessibility (WCAG 2.2, EAA), CSS 2026, motion, design systems, architecture, software engineering, API design, Supabase and Postgres, web security (OWASP Top 10:2025, ASVS 5, CSP), performance (Core Web Vitals), SEO, maps, trends. Use when a person asks a question about these topics, and inside any other plugin skill that needs a rule, a number or a checklist. Triggers: \"what is\", \"how do I\", \"best practice\", \"what does WCAG say\", \"che cos'è\", \"come si fa\"."
metadata:
  version: "3.0.0"
---

# Knowledge: search, read, answer with sources

Reply in the user's language.

1. Search: `node ${CLAUDE_PLUGIN_ROOT}/knowledge/kb.mjs search "<question in English keywords>" --top 8`
   (from inside the plugin you can use the relative path `../../knowledge/kb.mjs`). The first search after a
   change to the notes rebuilds the index (about 1 s); later ones take about 0.1 s. Partial words work too.
   Narrow with `--tier topics` (original syntheses), `--tier open` (full open courses and OWASP),
   `--tier library` (reading guides), `--tier private` (the owner's local library, if present).
2. Read the best 1–3 sections: `node …/kb.mjs show <path>:<line>` or open the file.
3. Answer: the direct answer first, then the rule or number, then a short example if useful.
4. Cite the files you used (`knowledge/topics/…`) and, for open material, its source and licence.
   For anything that changes often (versions, prices, laws, browser support) say the knowledge
   date and check the web when tools allow.
5. If the base has nothing, say so and answer from general knowledge or a web search, marked as such.

Index of everything: `knowledge/INDEX.md`. Never paste long passages from `open/` into deliverables
without keeping their licence notice (CC BY-SA material stays CC BY-SA).
