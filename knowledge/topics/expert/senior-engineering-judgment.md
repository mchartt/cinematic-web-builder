---
title: Senior engineering judgment for websites: choosing technology like someone who has to maintain it
area: expert
aliases: [senior engineer, expert developer, technology choice, tech stack, architecture decision, trade-off, progressive enhancement, platform first, maintainability, scalability, engineering quality, ingegnere esperto, scelta tecnologica, scelte tecnologiche, compromessi, architettura, manutenibilita, stack tecnologico, qualita del codice, senza framework, framework]
---
# Senior engineering judgment

Seniors choose the least technology that fully solves the problem, make the expensive decisions
reversible, and design for the failure cases first. Their sites are fast because they ship less, not
because they optimise more.

## Principles
1. **Platform first, library second, framework last.** HTML forms, `<dialog>`, popovers, CSS scroll-driven
   animations, View Transitions, container queries, `:has()` now cover what used to need JavaScript
   (`css-platform/modern-css-2026`). Add a library only for what the platform cannot do well (GSAP for
   complex timelines, three.js for real 3D), a framework only when the content or interactivity needs it.
2. **Progressive enhancement is the reliability strategy.** The core task (read, contact, buy) works with
   HTML and a server; JavaScript improves it. Then a failed script, a slow phone or a blocked CDN costs
   polish, not the sale.
3. **Ship less code.** JavaScript is the most expensive byte (parse, compile, execute on a mid-range
   phone). Budget it per page (`performance/performance-budget`), load per interaction (islands, dynamic
   `import()`), and prefer static output (`architecture/rendering-strategies`).
4. **Make the expensive decisions reversible.** Payments, CMS, search, analytics, email: each behind a
   small adapter interface, so changing provider touches one folder. Record each choice in an ADR with
   the alternatives rejected and the signal that would make you revisit it.
5. **Design the unhappy paths first.** Empty, loading, error, offline, slow network, no JavaScript,
   reduced motion, keyboard only, screen reader, very long names, zero results. The happy path is the easy part.
6. **Content is data.** Products, projects, hours, prices in content files or a CMS with a schema
   (types validated at build), never hard-coded in components. Editors change content without a developer.
7. **Measure, then optimise.** Field data (CrUX, RUM) over lab scores; fix the largest cost first (usually
   images, fonts, third-party scripts); keep a budget in CI so regressions fail the build.
8. **Security by default.** Strict CSP (no `unsafe-inline`), dependencies pinned and audited, secrets never
   in the client, forms rate-limited, webhooks verified (`security/`).

## Do
- Write the decision as a table: options, cost now, cost to change later, risk, what would make us switch.
- Prefer boring, well-documented tools with a large community for anything the client will maintain.
- Automate the checks that matter: types, lint, unit tests for logic, one end-to-end test per Must story, axe, budgets.

## Don't
- Don't add React/Next.js to a brochure site because it is familiar; don't add a CMS before content changes often.
- Don't load analytics, chat widgets and pixels "just in case": each costs speed, privacy and consent work.
- Don't optimise blind: no change without a before/after number.

## Checklist
- [ ] Stack chosen with an ADR; the simplest option that meets the requirements.
- [ ] Core task works without JavaScript or degrades clearly.
- [ ] JS, CSS, image and font budgets set and enforced in CI.
- [ ] Providers behind adapters; content in typed data files or CMS.
- [ ] Unhappy paths designed and tested; CSP strict; dependencies audited.

## Numbers
- JavaScript budget for brochure and landing pages: ≤ 100 KB compressed on first load (see `performance/performance-budget`).
- Core Web Vitals "good": LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 at the 75th percentile (web.dev).

## Sources
- web.dev, Core Web Vitals: https://web.dev/articles/vitals
- Jeremy Keith, *Resilient Web Design* (progressive enhancement): https://resilientwebdesign.com/
- Alex Russell, "The Performance Inequality Gap" (cost of JavaScript on real devices): https://infrequently.org/
- Michael Nygard, "Documenting Architecture Decisions" (ADR): https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions
- Reading guide `library/software-engineering-web-applications.md`; `architecture/choosing-a-stack`, `architecture/decision-records`.
