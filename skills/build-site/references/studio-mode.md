# Studio mode

For professionals and client work. Every decision has evidence, every phase a gate, every technical
choice an ADR, every page a critique. Theory is read when needed:

| When | Read |
|---|---|
| requirements and goals | `../../../shared/theory/nonfunctional-requirements.md`, knowledge `software-engineering/process-and-requirements` |
| architecture, code, tests, review | `../../../shared/theory/software-engineering.md`, `../../../shared/design-patterns.md`, `../../../shared/code-standards.md` |
| concepts, direction, critique | `../../../shared/theory/modern-design.md`, `../../cinematic-ui/references/creative-engine.md` |
| design system | `../../../shared/theory/design-system.md` |
| design tool choice | `../../../shared/theory/design-tools.md` |
| security | `../../secure-site/SKILL.md`, knowledge `security/` |

## Collaboration setting

Ask once: **gated** (approval at every gate; Recommended with a client) or **autonomous**
(recommended choices become assumptions in `docs/decisions.md`; stop only for spending,
irreversible decisions and gates 5, 7S and 8).

## Agent mandates

Each request to an agent is a bounded mandate: the exact question, the files, what it may do, the
report format, when to stop and flag uncertainty. Never "fix everything". Reviewers do not see the
conversation. Run independent reviews in parallel (design and code at phase 7). You arbitrate:
fix blocking and material findings, justify rejections, save reports in `docs/reviews/`.

## Phase additions

- **0–1**: client ≠ users: record who approves, who maintains, budget and deadlines. Brief ends
  with the one-sentence site statement.
- **2**: NFR section with numbers (performance budget, WCAG 2.2 AA, ASVS level, availability,
  maintainability, SEO, costs). Every requirement testable. `ux-expert` checks that Must stories
  have testable acceptance criteria and full scenarios (errors, empty states).
- **3**: `ux-expert` writes `docs/ux.md`: personas, top tasks, sitemap and navigation, page mode
  (Persuade, Operate, Read, Experience), flow diagrams, component states, heuristics, voice.
- **4**: an ADR per significant decision (`../../../shared/templates/adr.md` → `docs/adr/NNN-title.md`);
  component diagram (Mermaid) with provided and required interfaces; sequence diagram per critical
  flow incl. errors; each content type as an abstract data type (schema = representation invariant);
  service contracts (TypeScript interfaces with preconditions and effects) before implementations.
  Gate: `engineering-reviewer`.
- **5**: `design` with the Cinematic UI creative engine and Anti-Template Lock, Superdesign,
  frontend-design and Impeccable; `design-system-architect` builds the system. Gate: `design-critic`.
- **7**: test before code for logic and services (`qa-tester` prepares equivalence classes and
  boundary values). Each vertical page closes with: no open hook ERROR, `npm run check`,
  `npm run lint`, green tests, screenshots at 1440 and 390 looked at,
  `node ../../../shared/scripts/code-metrics.mjs site/src`. Every 2–3 pages: `engineering-reviewer`
  and `design-critic` in parallel. A defect becomes a failing test first, then a fix.
- **7S**: `secure-site` with `security-reviewer`; ASVS level from the NFRs.
- **8**: `verify` run by `qa-tester` (E2E of Must stories, accessibility, performance against
  NFRs, visual regression, AI-tells check) plus final `design-critic`; `impeccable-finish-reviewer`
  if the Impeccable build flow was used.
- **9**: automatic deploy from the main branch with checks that block release; preview per change;
  `qa-tester` smoke tests on the public URL; headers verified; rollback rehearsed.
- **10**: maintenance plan (corrective, adaptive, perfective, preventive) with a calendar.

## Deliverables

Site online; repository with code, tests and CI; complete `docs/` (brief, goals with NFRs, ux,
site type, architecture with ADRs and diagrams, design and DESIGN.md, assets, security, verify,
deploy, reviews, decisions); design system page `/system` when there are more than 5 components;
owner manual and maintenance plan; recipe saved.
