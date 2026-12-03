---
title: Accessibility law in the EU and beyond
area: accessibility
aliases: [eaa, european accessibility act, en 301 549, ada, accessibility statement, legge stanca, legge accessibilita, obblighi accessibilita, dichiarazione di accessibilita, sanzioni]
---
# Accessibility law in the EU and beyond

Not legal advice. Use this to know which questions to ask and which standard to build to.

## European Accessibility Act (EAA)

- Directive (EU) 2019/882, applied by national laws **since 28 June 2025**.
- Covers consumer-facing services including **e-commerce**, banking, e-books, transport ticketing
  and communications, plus their websites and apps. Public-sector sites were already covered by
  the Web Accessibility Directive (2016/2102).
- **Micro-enterprises** providing services (fewer than 10 staff and ≤ €2 M turnover or balance
  sheet) are exempt from the service obligations. Check national transposition.
- Transition: services already offered before 28 June 2025 have until **28 June 2030** in some
  cases; anything new must comply from launch.
- Technical standard: **EN 301 549**. v3.2.1 references WCAG 2.1 AA; v4.1.1 moves to **WCAG 2.2 AA**.
  Build to WCAG 2.2 AA and you are covered for both.
- Obligations beyond the code: an **accessibility statement** (conformance, known gaps, contact for
  feedback), information on how the service meets the requirements, and a way to report problems.

## Italy

Legge 4/2004 ("Legge Stanca") and AgID guidelines apply to public bodies and, since the EAA
transposition (D.lgs. 82/2022), to covered private services. AgID requires the accessibility
statement to be published and updated.

## United States

ADA Title III lawsuits use WCAG 2.1 AA as the de facto benchmark; the DOJ rule for state and local
governments (2024) adopts WCAG 2.1 AA with deadlines in 2026–2027.

## What the plugin does

- `site-type` marks EAA scope (e-commerce and other covered services) in `docs/site-type.md`.
- `verify` adds the accessibility statement to the launch checklist when in scope.
- `audit-site` reports WCAG 2.2 AA conformance with evidence.

## Sources

- Directive (EU) 2019/882; EN 301 549 v3.2.1 and v4.1.1; W3C WAI policy pages.
- Industry summaries consulted 2026 (Acquia, Siteimprove, Deque) for transition dates.
