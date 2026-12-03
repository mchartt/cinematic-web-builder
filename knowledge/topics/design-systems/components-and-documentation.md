---
title: Component specs, documentation and governance
area: design-systems
aliases: [component library, design system docs, design.md, storybook, governance, componenti, documentazione dei componenti, libreria di componenti]
---
# Component specs, documentation and governance

## A component spec contains

Purpose and when not to use · anatomy · props/variants · all states · content rules (lengths,
truncation) · accessibility (role, keys, name, announcements) · responsive behaviour · tokens used
· do/don't examples · code reference.

## DESIGN.md

One file at the repo root that agents and people read first: principles, tokens summary, type,
colour roles, components index, imagery and motion rules. Compatible with Impeccable and Stitch.

## Governance

Additions via a short proposal (problem, alternatives, usage). Versioning with a changelog.
Detect drift: the hook flags literal values; periodic audit compares screens to the system.

## Sources

- The plugin agents `design-system-architect`, `impeccable-documenter`; Brad Frost, *Atomic Design* (concepts).
