---
title: Interaction states and feedback
area: ux
aliases: [states, loading, empty state, error state, skeleton, hover, focus, disabled, stati dei pulsanti, caricamento, messaggi di conferma]
---
# Interaction states and feedback

Designs fail in the states nobody drew. Specify each interactive component in all of them.

## Component states

default · hover · focus-visible · active/pressed · selected/current · disabled · loading · error · success.

## Screen and data states

| State | Show |
|---|---|
| Loading (< 1 s) | nothing or subtle spinner on the control |
| Loading (1–10 s) | skeleton matching final layout; progress for long tasks |
| Empty (first use) | what goes here, why it matters, one action to fill it |
| Empty (no results) | what was searched, how to widen, suggestions |
| Partial | what is missing and why |
| Error | plain cause, what to do, retry; keep user input |
| Offline | cached content, queued actions |
| Denied | why, and who to ask |
| Huge | pagination or virtualisation; truncation with full value on demand |
| Done | confirmation with next step ("Booked for Fri 20:00 · Add to calendar") |

## Response times

≤ 100 ms feels instant (give visual feedback within one frame for taps); ≤ 1 s keeps flow;
> 10 s needs progress and a way to leave. INP target ≤ 200 ms.

## Optimistic UI

For likely-successful actions (like, add to cart), update immediately and reconcile; roll back with
a clear message on failure.

## Sources

- Cinematic UI app mode (eight-state coverage, `skills/cinematic-ui/references/app-mode.md`).
- Nielsen, response time limits.
