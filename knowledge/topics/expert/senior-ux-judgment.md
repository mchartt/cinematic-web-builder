---
title: Senior UX judgment: designing the decision, not the page
area: expert
aliases: [senior ux, expert ux, conversion, user journey, decision making, friction, trust, persuasion, information at the right moment, ux esperto, esperienza utente, conversione, percorso utente, attrito, fiducia, decisione d'acquisto, ux di alto livello]
---
# Senior UX judgment

Juniors design pages; seniors design the visitor's decision. Every page is a sequence of small
decisions (stay, understand, trust, choose, act), and expert UX puts the right information, and only
that, at each of those moments.

## Principles
1. **Map the decision before the layout.** For the main task, list the questions the visitor has, in
   order, and the doubt that would stop them. Each section of the page answers one question; sections
   that answer none are removed.
2. **Information at the moment of doubt.** Shipping cost and returns next to the buy button, not in the
   footer; price next to the booking action; "what happens next" under every form. Trust signals sit where
   the commitment is made.
3. **Reduce decisions, not just clicks.** Sensible defaults (most common variant preselected when honest),
   one recommended option, progressive disclosure for experts. Fewer, clearer choices beat fewer steps.
4. **Prevent errors, then explain them.** Constrained inputs, inline validation after blur, messages that
   say how to fix ("Inserisci 5 cifre, es. 20121"), never data loss on error.
5. **Feedback for every action within 100 ms**, progress for anything over 1 s, and a clear end state
   (confirmation, next step, a way back).
6. **Accessible is the baseline of expert UX**, not an extra: keyboard, screen reader, zoom 200 %,
   reduced motion and touch targets are part of every interaction design.
7. **Evidence over opinion.** Five quick user tests find most usability problems; analytics show where,
   tests show why; A/B tests only with enough traffic (`3d/measuring-3d-impact` for the statistics).

## Do
- Write the main task as a flow with its unhappy paths (`ux/interaction-states-and-feedback`).
- Put one primary action per view; secondary actions visibly secondary.
- Read the page as a sceptical first-time visitor on a phone with one thumb.

## Don't
- Don't use dark patterns: fake urgency, confirmshaming, pre-ticked add-ons, hidden costs (also unlawful in the EU).
- Don't hide navigation behind gestures nobody knows, or information behind hover on touch devices.

## Checklist
- [ ] Visitor questions listed in order; every section answers one.
- [ ] Doubt-removing information placed at the commitment point.
- [ ] Defaults honest; one recommended option; errors prevented and explained.
- [ ] Feedback < 100 ms; progress > 1 s; clear end state.
- [ ] Keyboard, screen reader, 200 % zoom, reduced motion, 44 px targets tested.

## Numbers
- Response-time limits: 0.1 s feels instant, 1 s keeps flow, 10 s loses attention (Nielsen).
- About five users uncover most usability problems in a qualitative test (Nielsen).

## Sources
- Jakob Nielsen, "Response Times: The 3 Important Limits": https://www.nngroup.com/articles/response-times-3-important-limits/
- Jakob Nielsen, "Why You Only Need to Test with 5 Users": https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/
- Directive 2005/29/EC on unfair commercial practices (dark patterns), as amended by Directive (EU) 2019/2161.
- `ux/usability-heuristics`, `ux/forms-design`, reading guide `library/roots-of-ui-ux-design.md`.
