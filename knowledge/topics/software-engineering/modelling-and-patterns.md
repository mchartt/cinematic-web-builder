---
title: Modelling (UML) and design patterns for web code
area: software-engineering
aliases: [uml, class diagram, component diagram, design patterns, adapter, facade, strategy, observer, modellazione, diagrammi uml, design pattern]
---
# Modelling (UML) and design patterns for web code

## UML that pays off on websites

- **Component diagram**: pages, sections, services, external APIs and their interfaces.
- **Sequence diagram**: checkout, booking, login flows across browser, server and third parties.
- **Class diagram**: domain model of non-trivial data (booking, order, tenant, permission).
- **State diagram**: order or booking lifecycle; drives tests.
Draw them in Mermaid inside Markdown so they live with the code.

## Patterns that solve real web problems

| Problem | Pattern |
|---|---|
| Swap email/payment/analytics provider | **Adapter** behind an interface |
| Simplify a multi-step external API | **Facade** |
| Different pricing or shipping rules | **Strategy** |
| Many sections assembled from data | **Composite** + registry (**Factory**) |
| React to events (cart changed) | **Observer** / pub-sub |
| Chain of independent checks (verify site) | **Chain of Responsibility** |
| One configured client (DB, API) | module singleton, injected for tests |

Use a pattern only when its problem exists now (YAGNI).

## Sources

- Moreb (class and component diagrams), Baresi et al. "Da UML 2 al codice" (course material),
  Refactoring.Guru catalogue; the plugin `shared/design-patterns.md`.
