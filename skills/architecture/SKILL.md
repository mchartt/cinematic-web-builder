---
name: architecture
description: "Chooses the site's technology case by case (plain HTML, Astro, Next.js, SvelteKit, Shopify, WordPress, external services) explaining alternatives, and designs a readable, extensible architecture: rendering strategy per route, folder structure with each folder's responsibility, content separated from code with schemas, design patterns from the Refactoring.Guru catalogue where they solve a real problem, component and sequence diagrams, ADRs, i18n and security architecture, extensibility test. Triggers: \"which technology\", \"Astro or Next.js?\", \"how do I organise the code\", \"site architecture\", \"design patterns\", \"make it easy to extend\", \"folder structure\", \"che tecnologia uso\". Phase 4 of build-site; produces docs/architecture.md."
metadata:
  version: "3.6.1"
---

# Site architecture

Goal: choose the right technology for **this** site and design a structure where whoever comes next
(the person, a collaborator, Claude in another session) understands where everything is and can add
features **by adding files, not rewriting those that work**.

Reply in the user's language. Read, in order: `../../shared/tech-choice.md`,
`../../shared/design-patterns.md`, `../../shared/code-standards.md`,
`../../shared/theory/software-engineering.md` (contracts, ADTs with invariants, Liskov, SOLID,
coupling, ADR, UML). Knowledge: `architecture/` topics. Inputs: `docs/brief.md`, `docs/goals.md`,
`docs/site-type.md`.

## 1. Choose the technology

1. Answer the six questions of `tech-choice.md` §1 from the documents; ask only what is missing.
2. Check on the web the current state of candidate options (current version, create command, important
   changes): the rule is "the most modern and simple that covers the needs", and what is modern changes.
3. Choose the **rendering strategy** per route (static, islands, SSR, edge) with knowledge
   `architecture/rendering-strategies`: default static + islands.
4. Present **one question** with 2–3 options (recommended first), each with: what they can do later,
   cost to keep online, ease of editing, what it does NOT do.
5. Decide the same way, only if needed: who edits content (files on GitHub or CMS), external services
   (forms, payments, bookings, analytics), motion level, languages.
6. Record everything in `docs/decisions.md`, and for each significant decision (technology, hosting,
   content management, external services, auth, database) write an **ADR** from
   `../../shared/templates/adr.md` in `docs/adr/NNN-title.md`: context with NFRs, alternatives,
   consequences, failure modes, costs, security impact, trade-off. No technology without evaluated
   alternatives; no architecture for hypothetical scale.

## 2. Design the structure

Use the reference structure for the chosen technology:
- `references/structure-astro.md`
- `references/structure-nextjs.md`
- `references/structure-html.md`

Adapt it by **removing** what is not needed (a one-page site has no `src/services/payments/`). For each
remaining folder write one line on its responsibility in `docs/architecture.md`.

Explain the principle with a simple image:
> The site is split into three "rooms" that change for different reasons: **content** (texts, prices,
> hours: change often, you can touch them), **appearance** (components and styles: change when you
> renew the design), **services** (forms, payments: change if you switch provider). Separating them, a
> change in one room does not break the others.

## 3. Choose patterns

From `design-patterns.md`:

1. The **core** (Composite for pages, section registry with Factory Method, Adapter and Facade for
   services, Strategy where behaviours are interchangeable) is used in almost every multi-page site. A
   one-page landing only needs content separated from components.
2. Other patterns **only if the project has their problem**: write the concrete problem for each
   candidate. If you cannot write it, the pattern is not needed.
3. Fill the "Adopted patterns" table in `docs/architecture.md`.
4. Explain chosen patterns with an analogy each, not a definition: Adapter is "the travel plug adapter",
   Facade "the hotel reception", Strategy "choosing the means of transport", Observer "subscribing to a
   newsletter".

## 4. Components, interfaces, data flow, security boundaries

Draw in Mermaid the **component diagram** (content, presentation, services, film if any) with provided
and required interfaces: each component a replaceable black box. For each critical flow (form
submission, payment, booking, login) a **sequence diagram** including errors. Service contracts are
written before implementations, as TypeScript interfaces with preconditions and effects
(`software-engineering.md` §4); every adapter must honour the same contract (§6).

Mark **trust boundaries** on the diagram (browser, server/functions, database, third parties): they are
the input to the threat model in `secure-site`.

### Data flow

Draw the path: content file → loading and validation (schema) → page → section registry → components →
services (only via facade). With a film: `film.json` → engine → canvas.

**Content validation**: each content type is an abstract data type (`software-engineering.md` §5): the
schema is its representation invariant, the functions that transform it for the page are the
abstraction function. Astro content collections with Zod; Next.js with Zod. A badly written opening
hour must give a clear build error, not a broken page online.

### Languages

If the site has more than one language: URL per language, content per locale, `hreflang`, formatting
with `Intl` (knowledge `architecture/i18n-and-localisation`).

## 5. Extensibility test on paper

Before writing code, fill the "Extensibility test" table of the template (`design-patterns.md` §5): for
each typical change, which files would be touched. If an answer touches several components, fix the
structure now: it costs nothing now, a lot later.

## 6. Close

`docs/architecture.md` complete (technology and why with ADRs, structure with responsibilities,
component and sequence diagrams, trust boundaries, data flow, patterns, dependencies with reason,
extensibility test). Gate 4 (`../../shared/quality-gates.md`): `engineering-reviewer` examines the
documents with a clean context; fix blocking and material findings before closing. Show a short version
(choices and why in 6–8 lines), get approval, update `docs/state.md`.
