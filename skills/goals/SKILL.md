---
name: goals
description: "Defines measurable website goals from the brief: one SMART main goal, KPIs with baseline and target, personas, user stories with MoSCoW priority and acceptance criteria, step-by-step scenarios, how results will be measured, and non-functional requirements with numbers (performance budget, WCAG 2.2 AA, ASVS security level, availability, maintainability). Triggers: \"site goals\", \"what should the site achieve\", \"KPIs\", \"user stories\", \"how do I know the site works\", \"feature priorities\", \"obiettivi del sito\". Phase 2 of build-site; produces docs/goals.md."
metadata:
  version: "3.0.0"
---

# Site goals

Goal: know **what the site must achieve and how we will know it does**, before deciding how. Goals
set priorities for everything after: site type, sections, calls to action, analytics. Start from
`docs/brief.md` (if missing, run `interview` first).

Reply in the user's language. Read `../../shared/question-protocol.md`. Terms to explain the first
time: SMART goal, KPI, user story, MoSCoW priority, non-functional requirement.

## 1. The main goal (only one)

Explain: "A site can do many things, but it must be built for ONE. The others support it." Propose the
main goal deduced from the brief (main action, level 4) in **SMART** form (specific, measurable,
achievable, relevant, time-bound) and ask for confirmation.

> Example: "Receive at least 20 free-trial requests a month from the site within three months of launch."

If the person cannot give numbers: baseline "to measure in the first month" and target "+X% over the
first month". It is an approved assumption, to re-check later.

## 2. Secondary goals and KPIs

At most 3 (be found on Google locally, look professional, reduce repetitive phone calls…). For each:
KPI (the number that measures it), baseline, target, deadline. Typical KPIs:

| Site type | Useful KPIs |
|---|---|
| Local business | form requests, "call" and "directions" clicks, bookings |
| E-commerce | orders, conversion rate, average order value, abandoned carts |
| Portfolio | job contacts, time on projects, CV downloads |
| Photo gallery | print or service requests, shares |
| Event | registrations, tickets sold |
| Blog | visits from search, newsletter subscribers |
| Web app | activation, weekly active users, task completion time, retention |

Never vanity metrics as the only measure ("total visits").

## 3. Personas and user stories

1. From level 2 of the brief, write 1–3 **personas** (fictional name, age, situation, device, what they
   look for, what holds them back).
2. Write **user stories**: "As <persona>, I want <action>, so that <benefit>", with a testable
   **acceptance criterion** ("from my phone, within 3 taps from home, I see hours and can call").
   Studio mode: Given/When/Then with concrete values.
3. Give each story a **MoSCoW** priority: *Must* (without it the site is useless), *Should* (important
   but can launch without), *Could* (nice to have), *Won't* (not now, written so it is not forgotten).
4. **Have priorities approved** with one question for uncertain stories. Musts must be few; if
   everything is Must, nothing is.

## 4. Main scenarios

For the main goal, a **step-by-step scenario** of a real visitor: where they come from, what they see
first, what they click, where they might get stuck, how it ends, including errors and empty states.
Scenarios become the paths checked in `verify` and the E2E tests of `qa-tester`.

## 5. How we will measure

Choose the analytics tool with the person (`../setup/references/choosing-tools.md`, "Analytics") and
which events to track (main button click, form submit, purchase, call click). Explain the privacy
impact: Google Analytics needs a consent banner in the EU; Plausible or Umami usually do not.

## 6. Non-functional requirements (with numbers)

How well the site must work: performance (with a **performance budget**), accessibility (WCAG 2.2 AA),
security (ASVS 5.0 level: L1 for every public site, L2 with accounts, payments or personal data),
privacy, availability, maintainability, SEO, costs. Start from
`../../shared/theory/nonfunctional-requirements.md` and knowledge `performance/performance-budget`,
adapt them with the person (plainly: "the site must open in under two and a half seconds on a phone"),
and write them in `docs/goals.md` as requirement, target, how measured. A requirement without a number
or a way to measure it is not a requirement: rewrite it.

In studio mode `ux-expert` checks that every Must story has testable acceptance criteria and complete
scenarios, including errors and empty states.

## Close

Write `docs/goals.md` from the template, show it, ask for confirmation, update `docs/state.md`. Must
stories are the criterion with which `build` and `verify` close their phases.
