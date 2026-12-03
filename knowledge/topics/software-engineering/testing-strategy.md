---
title: Testing strategy for websites and web apps
area: software-engineering
aliases: [testing, unit tests, e2e, playwright, vitest, visual regression, equivalence classes, boundary values, test automatici, collaudo, test del sito]
---
# Testing strategy for websites and web apps

## Layers

| Layer | Tool | What |
|---|---|---|
| Static | TypeScript, ESLint, Stylelint | types, unsafe patterns |
| Unit | Vitest | pure logic: prices, dates, validation, invariants |
| Component | Testing Library | states, accessibility names |
| End-to-end | Playwright | every Must story on phone and desktop |
| Accessibility | axe-core (in Playwright) + manual keyboard | WCAG 2.2 AA |
| Visual regression | Playwright screenshots | layout drift |
| Performance | Lighthouse CI, field data (CrUX) | budgets |
| Security | dependency audit, header check, ZAP baseline | OWASP |
| Smoke after deploy | Playwright against production | site up, forms work |

## Designing test cases (black-box)

- **Equivalence classes**: valid/invalid partitions (guests 1–8 valid; 0 and 9 invalid).
- **Boundary values**: 0, 1, 8, 9; dates at midnight, DST changes, end of month.
- **Decision tables** for rule combinations (discount × membership × weekday).
- **State graphs** for lifecycles (booking: pending → confirmed → cancelled).

## White-box

Statement, decision and condition coverage for critical logic; aim ≥ 80 % decisions in `lib/`.

## Test first for logic

Write the failing test, watch it fail, implement, refactor. UI can be tested after slices stabilise.

## Sources

- Course material (testing: black-box, white-box); Moreb (deployment and testing the website);
  the plugin agent `qa-tester`.
