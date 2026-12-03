# Quality gates: when a phase is really closed

Every phase ends at a **gate**: a list of verifiable conditions, who checks them, and which evidence
stays in the project notebook. A phase never closes "by feel". The director (`build-site`) opens
the next phase only when the gate passes, or with an owner's waiver written in `docs/decisions.md`
(concrete risk stated in one sentence).

Reviewer agents work with a **clean context**: they receive the files to judge and the criteria,
not the conversation, so they do not inherit the builder's optimism. Their report is saved in
`docs/reviews/<phase>-<date>.md`. If agents are unavailable in the session, the review is done in a
separate "sceptic" pass and declared as such in the report.

| Phase | The gate passes when | Who checks | Evidence |
|---|---|---|---|
| 1 Interview | brief with no mandatory item "to clarify" and no contradictions; one-sentence site statement written | director | `docs/brief.md` |
| 2 Goals | SMART goal, KPIs with baseline and target, Must stories with testable acceptance criteria, NFRs with numbers (performance budget, WCAG 2.2 AA, ASVS level) | director + `ux-expert` | `docs/goals.md` |
| 3 Site type & UX | sitemap, navigation (5–7 items), main flows as diagrams, page mode (Persuade/Operate/Read/Experience), legal and accessibility duties (EAA scope) | `ux-expert` | `docs/site-type.md`, `docs/ux.md` |
| 4 Architecture | stack with ADR, components and interfaces (diagram), data flow with schemas, patterns with their problem written, extensibility test on paper | `engineering-reviewer` | `docs/architecture.md`, `docs/adr/` |
| 5 Design | 2–3 critiqued concepts, competitor-swap and anti-template checks passed, direction approved, contrasts computed, mockup at 1440 and 390 approved | `design-critic` | `docs/design.md`, mockup images |
| 5b Design system | three-tier tokens, DESIGN.md, component specs with states, `design-tokens.json` aligned | `design-system-architect` then `design-critic` | `tokens.css`, DESIGN.md |
| 6 Assets | every needed asset exists with source, licence, alt text and optimised versions | director | `assets/manifest.json` |
| 7 Build | Must stories work locally; lint, types, tests and build clean; no open hook ERROR; metrics within thresholds or justified | `qa-tester` (tests) + `engineering-reviewer` (code) | `docs/reviews/`, test report |
| 7S Security | no open blocking finding for the chosen ASVS level; threat model and controls recorded | `security-reviewer` | `docs/security.md` |
| 8 Verify | `verify` chain without blockers; budgets met; final design critique with no open material fixes | `qa-tester` + `design-critic` (+ `impeccable-finish-reviewer` if the Impeccable flow was used) | `docs/verify.md` |
| 9 Online | public URL answers, HTTPS, security headers, post-deploy checks green, automatic deploy set up, rollback tested | director + `qa-tester` (production smoke) | `docs/deploy.md` |
| 10 Handover | owner manual, recipe saved, maintenance plan (monthly, quarterly, yearly) | director | `docs/owner-manual.md`, `docs/maintenance.md` |

Lanes reuse the gates they touch: `change-site` runs gates 7, 7S (if flagged) and 8 on the change;
`redesign-site` runs 5–9 plus parity checks; `audit-site` has no gate (read-only).

## Definition of Ready (before a phase starts)

A phase does not start if its inputs do not exist: build only on decisions taken. If an input is
missing, go back to the phase that produces it instead of inventing it.

## Severity of findings

- **Blocking**: violates a Must requirement, WCAG AA, security, the law, or breaks a function. The
  gate does not pass.
- **Material**: visibly worsens quality, maintainability or fidelity to the direction. Fix before
  closing, or the person accepts the risk in writing.
- **Minor**: recommended improvement. Goes into the future-work list in `docs/state.md`.

A reviewer that finds nothing blocking or material says so in one line; it does not invent problems
to look useful.
