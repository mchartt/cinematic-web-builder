---
name: interview
description: "Turns a vague website idea into a clear, complete brief through a guided interview from general to specific (business, audience, problem, main action, content, style, references, constraints), insisting with concrete examples until every essential item is clear and free of contradictions. Triggers: \"I have an idea for a site\", \"help me figure out what I want\", \"ask me the right questions\", \"define the project\", \"site brief\", \"I don't know where to start\", \"ho un'idea per un sito\". Phase 1 of build-site; produces docs/brief.md."
metadata:
  version: "3.2.0"
---

# Interview: from idea to brief

Goal: `docs/brief.md` where every line comes from the person's answer or an assumption they approved,
with no gaps or contradictions. It is the base of everything: a vague brief produces a generic site.

Reply in the user's language. Read `../../shared/question-protocol.md` first: how many questions at a
time, how to handle vague answers and "I don't know", when to stop.

## How it goes

1. **Open question**, in text: "Tell me the idea in your own words, even messy: what it is, for whom,
   and what you would like to happen when someone opens the site." Listen to everything, then **mirror**
   in 3–4 lines and fill the register with everything the answer already clarifies. Never re-ask what
   was said.
2. **Question rounds** from the bank in `references/question-bank.md`, in level order (general to
   specific), skipping items already clear. At most 4 questions per round, one theme. Questions marked
   `*` are mandatory.
3. **After each round**: mirror, update the clarity register at the bottom of `docs/brief.md`, look for
   gaps and contradictions (typical list in question-bank §8).
4. **Close** when no mandatory item is "to clarify":
   - write the full brief (template `../../shared/templates/brief.md`) in plain language, with the
     "In one sentence" line on top;
   - show it and ask: "Is this your project? Anything wrong or missing?";
   - on yes, update `docs/state.md` and move to `goals`.

## Techniques for vague answers

- **Choose among examples**: instead of "what style?" offer three contrasting concrete descriptions
  ("warm and handmade, wood and daylight" / "essential and technical, black and white, lots of space" /
  "energetic and bold, strong colours, big type").
- **Reference sites**: ask for 2–3 sites they like and 1 they dislike, and **why**. If they have none,
  search the web for 3 real sites in the same sector with different styles and ask which is closest.
- **Personas**: propose 2–3 concrete profiles (age, reason for visiting, device, what convinces them)
  and ask which is main.
- **The "why" behind the "what"**: if they ask for a feature ("I want a blog"), ask what it is for
  ("to be found on Google or to keep customers updated?"): the goal changes the solution.
- **Subject's world**: ask for 3 objects, materials or rituals typical of their trade: they feed the
  creative engine in `design`.

## Short mode

When another skill (e.g. `scroll-film` alone, or `change-site` for a new feature) needs only the
essentials, ask only `*` questions of levels 1–4 and 6, then a half-page brief.

## Never

- Never fill a gap with a plausible invention (hours, prices, names, numbers, reviews).
- Never turn your suggestion into "clear" without explicit confirmation.
- Never close with an open contradiction.
