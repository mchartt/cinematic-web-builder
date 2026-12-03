---
title: Code quality: contracts, ADTs, SOLID, Liskov, coupling, metrics
area: software-engineering
aliases: [solid, liskov, lsp, abstract data type, invariants, coupling, cohesion, cyclomatic complexity, metrics, qualita del codice, principi solid, codice pulito]
---
# Code quality principles

- **Procedural abstraction and contracts**: each function states requires (preconditions),
  modifies, effects (postconditions). Validate at boundaries (forms, APIs), trust inside.
- **Abstract data types with invariants**: e.g. `Booking` always has `start < end` and a capacity
  ≥ 0; constructors and mutators preserve it; tests check it (`repOk`).
- **SOLID**: single responsibility (one reason to change per module); open/closed (extend sections
  via registry, not by editing a switch); Liskov substitution (any `PaymentProvider` honours the same
  contract: no stronger preconditions, no weaker postconditions); interface segregation (small
  interfaces); dependency inversion (depend on `EmailSender`, not on a vendor SDK).
- **Coupling low, cohesion high**: modules talk through narrow interfaces.
- **Metrics with thresholds**: file ≤ 300 lines, function ≤ 50 lines, cyclomatic complexity ≤ 10,
  nesting ≤ 3, no duplicated blocks > 10 lines. The plugin script `shared/scripts/code-metrics.mjs` measures them.
- **Antipatterns**: god component, prop drilling through 5 levels, copy-paste variants, magic
  numbers instead of tokens, business logic in UI components, swallowed errors.

## Sources

- Course material (Software Engineering 2: procedural abstraction, ADT, substitution principle, metrics);
  Liskov and Guttag, *Program Development in Java* (concepts).
