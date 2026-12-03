# Software engineering applied to websites

Working synthesis of a university Software Engineering course (lifecycle, requirements, UML to code,
procedural abstraction, abstract data types, substitution principle, concurrency, functional style,
metrics, testing, design-pattern catalogue) and of the **architecture-designer** skill, turned into
rules for sites and small web apps. Used by `architecture`, `build`, `verify` and the agents
`engineering-reviewer` and `qa-tester`. The pattern catalogue is in `../design-patterns.md`; the
knowledge base has more under `software-engineering/`.

Guiding idea: **code that works is not code that lasts**. A site spends more time being changed than
written (maintenance exceeds 50% of costs; "perfective" maintenance, i.e. new features and
improvements, is about half of it). We design to make **change safe**.

## 1. The right lifecycle for a site

| Model | When | In the plugin |
|---|---|---|
| Waterfall | stable, known requirements, high criticality | never pure: site requirements change |
| Agile (incremental, iterative) | vague or changing requirements | phased path with vertical pages: every page a demonstrable increment |
| DevOps | always-online service, continuous releases | after deploy: automatic publishing from GitHub, checks after each release, monitoring, `maintain-site` |
| Prototyping | risk of misunderstanding | moodboards, wireframes, mockups, film draft: throwaway prototypes |

Practical consequences:
- **Cost of late errors** (Boehm): a requirements error found in maintenance can cost 100–200× more
  than found early, because many decisions depend on it. Hence a fully clarified brief and early previews.
- **Verification vs validation**: verification = does the site meet the spec? validation = does it
  do what the person and visitors expect? Automatic tests verify; stories tried with the person validate.
- **Brooks's law**: adding writers to a late job makes it later. Parallel agents only on independent,
  bounded parts.

## 2. Requirements

- **Functional**: what the site does (stories with acceptance criteria, `goals`).
- **Non-functional**: how well (performance, accessibility, security, privacy, SEO, availability,
  maintainability), written with numbers: `nonfunctional-requirements.md`.
- **Constraints**: budget, time, imposed technologies, legal duties.
- A requirement is good if **verifiable**: "fast" is not; "LCP under 2.5 s at p75 on phones" is.

## 3. Quality: external and internal

- External (seen by users): correctness, reliability, usability, performance, accessibility, security.
- Internal (seen by maintainers): modifiability, understandability, reusability, testability,
  measured with §8 metrics.

## 4. Procedural abstraction: every function is a contract

A function is defined by its **specification**, not its code: what it requires (preconditions),
what it modifies, what it guarantees (effects). Any implementation meeting the spec is fine.

```ts
/**
 * Computes the membership price after discount.
 * @requires months is an integer between 1 and 24
 * @effects returns the price in cents, never negative; throws RangeError if months is out of
 *          range (total procedure: defined behaviour even outside the precondition)
 */
export function membershipPrice(months: number, priceList: PriceList): number { … }
```

- **Public** functions (used by several parts) are **total**: outside preconditions they throw a clear
  error instead of behaving randomly. Private functions may be partial.
- One function does one thing at one level of abstraction; its name says it.
- At most 3–4 parameters; beyond that, a named object (`Point`, `Address`, `TimeSlot`).

## 5. Abstract data types: content as types with rules

Each content type (Product, Class, OpeningHours, Event, Review) is an **abstract data type**:
possible values + operations, with the representation hidden.

- **Representation invariant** (which data is legal) = the content **schema** (Zod or content
  collections). Example: "opening is before closing, days not duplicated, price not negative".
  Checked at build: illegal data gives a clear error, not a broken page online. It is the site's `repOk()`.
- **Abstraction function** (what data means) = functions that turn raw data into the displayed model
  (`["mon","tue"]` means "Monday to Tuesday").
- **Do not expose the representation**: a module never returns references to its mutable arrays or
  objects; return copies or immutable values (`readonly`, `Object.freeze`, `as const`).
- **Prefer immutability**: immutable content, pure transformations (`map`, `filter`), mutable state
  only where really needed (interactive UI).

## 6. Liskov substitution and components with variants

A subtype (or component variant) must replace its base type without the caller noticing:
1. **Signature**: same methods or compatible props.
2. **Methods**: each operation behaves as the base promises (preconditions equal or weaker,
   guarantees equal or stronger).
3. **Properties**: the base's public invariants stay true.

On the web: all sections in the registry honour one contract (`SectionProps`); all adapters of a
service (Stripe or PayPal payments) honour the same interface, errors and timing included; a
`Button` "link" variant that ignores `disabled` breaks the methods rule. **Composition before
inheritance**.

## 7. SOLID, coupling and cohesion

| Principle | In the site |
|---|---|
| **S** Single responsibility | a component displays, a service communicates, a data file holds; one reason to change |
| **O** Open/closed | new section = new registered file, not an edited `switch` |
| **L** Substitution | §6 |
| **I** Interface segregation | minimal props per component; two small interfaces beat one general |
| **D** Dependency inversion | pages depend on `services/payments` (our interface), not on Stripe's SDK |

Module principles: dependencies **without cycles**; dependencies point toward what is more stable;
the more stable, the more abstract.

- **Low coupling**: communicate through parameters, not shared state; pass the minimum; no chains
  `a.getB().getC().getD()`; external services behind a "firewall" (Facade).
- **High cohesion**: everything in a module serves one concept; function groups using disjoint data
  are two modules.

## 8. Metrics: making quality measurable

`node shared/scripts/code-metrics.mjs site/src` measures per file: lines, cyclomatic complexity
(file and most complex function), longest function, props count, fan-out (imported modules: outgoing
coupling) and fan-in (who depends on it).

| Metric | Threshold | If exceeded |
|---|---|---|
| Lines per file | 300 | probably two responsibilities: split |
| Lines per function | 40 | extract well-named functions |
| Function complexity | 10 | polymorphism or a table instead of chained `if`/`switch` |
| Props per component | 7 | too generic: split or group into objects |
| Fan-out | 7 | depends on too much: introduce a facade |
| High fan-in | — | influential module: more tests and care, stable interface |

Metrics **signal, they don't decide**: an exceeded threshold is judged (reviewer) and fixed or justified.
Mapping to CK metrics: WMC ≈ sum of file complexities, CBO ≈ fan-out; NOC and DIT matter little
(inheritance is rare on the web); RFC and LCOM assessed by reading.

## 9. Signs of bad design and antipatterns

- **Rigidity** (each change drags others), **fragility** (breaks far from the change),
  **immobility** (cannot be reused), **viscosity** (the hack is easier than the right thing). Common
  cause: wrong dependencies.
- **God component / Blob**: one component or store that knows and does everything. Split by responsibility.
- `switch` on section or product type scattered around: replace with the registry (Factory) or
  polymorphism (Strategy).
- **Primitive obsession**: `r, g, b` instead of `Colour`, magic strings instead of types or enums,
  magic numbers instead of named constants.
- Duplicated code, long methods, long parameter lists, comments repeating the code, commented-out
  code, error codes returned instead of exceptions or result types.
- Refused bequest: a variant that throws "not supported" on half the base methods is the wrong type.

**Refactoring**: improve structure without changing behaviour, in small steps, with tests running at
each step. Best moment: just before adding a new feature (`safe-refactor` discipline).

## 10. Concurrency and asynchrony in the browser

- A late response must not overwrite a newer one: `AbortController` and request versioning.
- Double click on submit: button disabled while sending, **idempotent** operations server-side
  (idempotency key for payments and bookings).
- Shared mutable state = race conditions: prefer immutable data and one place that updates state.
- Timeouts and retries with backoff for external services, with a clear message if they fail.

## 11. Functional style where it simplifies

Pure functions (same input, same output, no side effects) for calculations and content
transformations: testable without a browser, composable. Composition (`pipe`), `map`/`filter`/`reduce`
instead of loops mutating variables, optional values handled explicitly (`T | undefined`, `?.`, `??`).
Effects (network, DOM, storage) stay at the edges, in services.

## 12. From model to code (UML 2)

- **Component diagram**: subsystems (content, presentation, services, film) with **provided and
  required interfaces**; each component a replaceable black box. Drawn in Mermaid in `docs/architecture.md`.
- **Sequence diagram** for critical flows (form submit, payment, booking), errors included.
- **State diagram** for stateful components (form: empty → filled → sending → success / error).
- Models are for reasoning and explaining: draw the minimum that clarifies a decision.

## 13. Documented architecture decisions (ADR)

Each significant decision (technology, hosting, CMS, payment service, state management) has an
**ADR**: context, decision, alternatives considered, positive and negative consequences, accepted
trade-off. Template `../templates/adr.md`; ADRs live in `docs/adr/NNN-title.md`, listed in
`docs/architecture.md`. From architecture-designer: weigh trade-offs not just benefits, consider
failure modes and operating costs, no technology without evaluated alternatives, **do not
over-engineer for hypothetical scale**, never skip security considerations.

## 14. Verification and testing

**Static verification** (without running): strict TypeScript, lint, code review, metrics, markup
accessibility analysis, dependency audit.

**Dynamic testing** by level:
1. **Unit**: pure functions and services (Vitest), cases chosen with the techniques below.
2. **Integration**: services with their adapters (fake providers), content schemas, components with real data.
3. **System / end-to-end**: stories in the browser (Playwright), phone and desktop.
4. **Acceptance**: the person tries the main scenarios.

**Black-box techniques** (from the spec):
- **Equivalence partitioning**: for each input, valid and invalid classes; one case per class
  (email: valid, no @, empty, too long).
- **Boundary values**: errors live at edges; test min, min−1, max, max+1 (1 and 24 months, 0 and 25).
- **Decision tables** for condition combinations (discount if student AND yearly plan).
- **State graph**: every form or cart transition at least once.

**White-box techniques** (from structure), by strength: **statement**, **decision** (each branch true
and false), **condition** (each elementary condition true and false), **path** coverage (limited to
independent paths). Practical target: 80% decision coverage on logic and services, not on markup.

**Regression**: every defect becomes a test before the fix (see it fail, then pass). **Visual
regression**: reference screenshots of main pages compared after important changes.

A test that cannot fail verifies nothing; a flaky test is fixed or removed, not ignored.

## 15. Style and comments

Names that state intent (`markedCells`, not `list1`), constants instead of magic numbers, own types
instead of primitive arrays. Comments say **why**; names say **what**. Team conventions:
`../code-standards.md`.
