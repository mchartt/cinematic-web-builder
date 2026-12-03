# Design patterns in websites: which, where, and when not

Reference: the Refactoring.Guru catalogue (https://refactoring.guru/design-patterns/catalog), which
groups the 22 classic patterns into **creational** (how objects are created), **structural** (how
they are composed) and **behavioural** (how they communicate). More: knowledge
`software-engineering/modelling-and-patterns`.

A design pattern is a proven solution to a recurring design problem, with a shared name. The name
matters: if the code says "Adapter", the reader already knows its shape and purpose.

## 0. The rule before patterns

**Use a pattern when it solves a problem the project really has, now or very likely soon.** A
one-page photographer site does not need layered architecture: it needs content separated from code
and clear components. A pattern without its problem only adds complexity.

Each adopted pattern is written in `docs/architecture.md` with: problem it solves, where it lives,
how it extends.

Three principles hold everything up:

- **Single responsibility**: each module has one reason to change.
- **Open for extension, closed for modification**: to add a section, a payment method or a video
  engine you **add** a file, you do not rewrite what works.
- **Depend on interfaces, not vendors**: the site talks to "a payment service", not to Stripe.
  Changing vendor means changing an adapter.

## 1. The core patterns (most medium sites)

### Composite: the page as a tree of sections
- **Problem**: a page has sections containing blocks containing elements; we want to treat them
  alike (render, reorder).
- **In the site**: the page is a list of sections in content (`src/content/pages/home.json`); each
  section is a component that may contain others. The natural shape of Astro/React components.
- **Extends**: add a section to the list without touching the page.

### Factory Method (section registry)
- **Problem**: content says "a `pricing` section goes here"; one place must turn the type into the
  right component.
- **In the site**: `src/sections/registry.ts` maps each type (`hero`, `pricing`, `gallery`,
  `testimonials`, `contact`) to its component; the page asks the registry.
- **Extends**: new section type = new component + one registry line.

### Adapter: external services behind our interface
- **Problem**: payments (Stripe, Shopify, Snipcart), forms (Formspree, Netlify Forms, our API),
  analytics (Plausible, Umami, GA4), bookings have different interfaces and may change.
- **In the site**: `src/services/payments/payment-provider.ts` defines what we need
  (`createCheckout(cart)`); `stripe-adapter.ts` and `snipcart-adapter.ts` implement it. The vendor
  choice lives in `site.config.ts`. Liskov: every adapter honours the same contract.
- **Extends**: new vendor = new adapter. Components do not change.

### Facade: one simple entrance to services
- **Problem**: a "Book" component must not know about validation, privacy consent, sending and tracking.
- **In the site**: `src/services/index.ts` exposes a few domain-named functions
  (`submitContactRequest`, `startCheckout`, `trackConversion`) that orchestrate adapters.

### Strategy: interchangeable behaviours
- **Problem**: the same job done differently by context.
- **In the site**: image fit (`cover`, `contain`, `adaptive`); motion engine (code animations or
  frame film); image loading (eager or lazy).
- **In plugin scripts**: which provider generates images (`generate-image.py`) or video (`generate-film.py`).

## 2. Patterns used when needed

| Pattern | Family | Typical site problem | Where we use it |
|---|---|---|---|
| **Observer** | behavioural | Many parts react to one event (scroll, cart change) | scroll-film engine: `ScrollProgressTracker` notifies header, overlays, chapter indicator |
| **State** | behavioural | An object behaves differently by phase | film loading (`idle → loading → ready → error`), cart, form submission |
| **Mediator** | behavioural | Many components coordinate without knowing each other | `ScrollFilm` coordinates loader, renderer, overlays and header |
| **Proxy** | structural | Load late, cache or guard a costly object | decoded-frame window (cache); analytics that waits for cookie consent |
| **Decorator** | structural | Add behaviour without changing the component | entrance animation or click tracking added to a section |
| **Template Method** | behavioural | Many variants, same skeleton | base section layout (title, content, call to action) with variants |
| **Builder** | creational | Build a complex object step by step | page SEO metadata (`buildPageMeta`), animation timelines |
| **Chain of Responsibility** | behavioural | A request through a series of checks | form validation; the `verify` check chain |
| **Memento** | behavioural | Save and restore state | form draft, cart saved in the browser |
| **Command** | behavioural | Undoable, queued or logged actions | cart actions with undo, only if asked |
| **Flyweight** | structural | Thousands of similar objects use memory | particles sharing one sprite |
| **Prototype** | creational | Create by copying an existing object | **recipes**: a new project is cloned from a recipe and adapted |
| **Abstract Factory** | creational | Families of objects that belong together | complete interchangeable themes, only for multi-brand sites |
| **Bridge** | structural | Two dimensions varying independently | components (abstraction) and themes (implementation) via tokens |

## 3. Patterns usually NOT needed in a site

- **Singleton**: a global unique object is a global variable in disguise and hard to test. If one
  instance is needed (the page's scroll engine), create it once at the entry point and pass it.
- Explicit **Visitor**, **Iterator**: modern languages already provide them (loops, `map`).
- **Abstract Factory** and **Bridge** on a single-theme site: complexity without benefit.

## 4. Documenting in `docs/architecture.md`

```markdown
## Adopted patterns
| Pattern | Problem it solves here | Where | How it extends |
|---|---|---|---|
| Adapter | We might move from Stripe to Shopify | src/services/payments/ | New *-adapter.ts + one line in site.config.ts |
```

## 5. Extensibility test (run in `verify`)

Before handover, for each change ask **how many files must I touch**. The good answer is in brackets.

1. Change phone number and opening hours (1 content file).
2. Add an "FAQ" section to the home page (1 new component + 1 registry line + content).
3. Change the main brand colour (1 tokens file).
4. Switch form provider (1 new adapter + 1 config line).
5. Add a second language (translated content + configuration, no component rewritten).

If an answer requires changing several components, fix the architecture before handover.
