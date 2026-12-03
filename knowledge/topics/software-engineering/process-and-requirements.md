---
title: Process models and requirements engineering for websites
area: software-engineering
aliases: [sdlc, agile, waterfall, incremental, requirements, user stories, moscow, nfr, requisiti, storie utente, processo di sviluppo]
---
# Process models and requirements engineering for websites

## Process

- **Waterfall** fails on websites because clients discover what they want by seeing it.
- **Incremental and iterative** fits: vertical slices (one complete page or flow at a time), shown
  early, reviewed at gates. The plugin's 11 phases are gates, not a waterfall: going back is normal.
- **Agile ceremonies** scale down: a weekly demo and a living backlog in `docs/state.md` suffice.

## Requirements

- **Functional**: user stories with acceptance criteria.
  "As a returning customer I want to rebook my last treatment so that I save time.
  Given I am logged in, when I open Book, then my last treatment and therapist are preselected."
- **Prioritise** with MoSCoW (Must, Should, Could, Won't-this-time).
- **Non-functional with numbers**: performance (LCP ≤ 2.5 s p75 mobile), accessibility (WCAG 2.2
  AA), security (OWASP ASVS L1), availability, browser support (Baseline target), privacy (GDPR),
  maintainability (editor can change hours without a developer).
- **Elicitation**: interviews, observation, existing material, competitor analysis, prototypes.
- **Validation**: walk through stories with the client using wireframes; every Must has a test.

## Sources

- Moreb (software process models for websites, requirements engineering). See reading guide.
- The plugin skills `goals` and the template `shared/templates/goals.md`.
