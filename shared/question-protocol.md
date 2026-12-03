# Question protocol: clarify fully without exhausting

The plugin does not build on guesses. Every piece of information a phase needs is in one of three
states, and the phase ends only when no mandatory item is still "to clarify".

## 1. The clarity register

Every phase that asks questions keeps, at the bottom of its file in `docs/` (e.g. `docs/brief.md`),
a table called **Clarity register**:

| Item | State | Value | Source |
|---|---|---|---|
| Main audience | clear | Women 25–45 in the area, already members of other gyms | answer 2.1 |
| Monthly budget | approved assumption | €0, free services only | "you decide" |
| Opening hours | to clarify | | |

Only three states:

- **clear**: the person said it explicitly and unambiguously.
- **approved assumption**: the person delegated ("you decide") or confirmed your proposal. Write
  what you assumed and say it in one line.
- **to clarify**: missing, vague, or contradicting another answer.

A **mandatory** item (marked `*` in the question bank) "to clarify" blocks the end of the phase.
An optional item may stay open if the person chooses.

## 2. The loop

Repeat until the register has no open mandatory items:

1. **Pick the round's questions**: at most 4 at a time, all on one theme, starting with those that
   unlock the most. Never ask what is already in the register, in a project file, or certainly
   deducible from a previous answer.
2. **Ask** in the §3 format.
3. **Mirror**: after each round summarise in 2–4 lines what you understood ("I understood that…").
   The person must be able to say "no, I meant…" before an answer becomes a decision.
4. **Update the register.**
5. **Look for gaps and contradictions.** Examples: "goal: more sign-ups" but no way to sign up on
   the site; "zero budget" but "I want the generated video"; "older audience" but "dark style with
   small text". Each contradiction becomes a question in the next round, asked neutrally: show both
   statements and ask which holds.

### Vague answers

"Modern", "professional", "nice", "for everyone" clarify nothing. Do not accept them and do not
repeat the same question: **offer concrete examples to choose from**. For style: three contrasting
descriptions, or three real reference sites. For audience: three personas with age, reason for
visiting, device. The person picks or corrects; the pick becomes "clear".

### When the person doesn't know

"I don't know" is a legitimate answer. Then:

1. explain in one sentence why the question matters (what changes on the site);
2. propose a reasonable starting choice with the reason;
3. if accepted, the item becomes an "approved assumption" and goes in the "Re-check later" list of
   `docs/state.md`.

### When to stop

Insist on mandatory items, not on curiosity. After two rounds on the same item without an answer,
apply "When the person doesn't know". If the person wants to go ahead with mandatory items open,
state the concrete risk in one sentence and, if they confirm, mark them as approved assumptions.

## 3. Format of every choice question

With AskUserQuestion (or in text with the same shape):

- **Question** in everyday language, with context when needed ("The domain is the site's address,
  like strongym.com. Do you already have one?").
- **2 to 4 options**, the recommended one first with "(Recommended)" in its label.
- Each option has a one-line description: **what it implies** (cost, time, what you can do later),
  not only what it is.
- The person can always answer freely: if the answer is "explain better", explain with an example
  and ask again.

Open questions (brand name, business description) are asked in text, one at a time or in a small
numbered group.

## 4. Mode and speed

At the start of a project (`build-site`) the person chooses **guided** or **studio** mode, and
**normal** or **fast** speed:

- **Guided normal** (Recommended the first time): each phase explains what happens and why, each
  new term is explained, each phase ends with "what we decided, what comes next, what you can check".
- **Fast**: same mandatory questions, explanations on request, three-line summaries.

Mode and speed live in `docs/state.md` and can change at any time.

## 5. Never

- Never ask 10 questions in one message.
- Never ask for something already written in the project files.
- Never turn your suggestion into "clear" without the person's confirmation.
- Never close a phase with an open contradiction.
