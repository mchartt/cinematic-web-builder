---
name: build-site
description: "Director of cinematic-web-builder: takes an idea to a complete, working website online, or resumes one, coordinating the phase skills in order (setup, interview, goals, site type, architecture, design, assets, build, secure, verify, deploy, recipes) with quality gates, independent reviewer agents and a project notebook in docs/ so work resumes anywhere. Two modes: guided (plain words, for non-experts) and studio (ADRs, NFRs with numbers, test-first, reviewers at every gate, for professionals and client work). Usually reached through the start skill. Triggers: \"build me a website\", \"from idea to online\", \"professional site for a client\", \"do it properly\", \"resume the site\", \"creami un sito\", \"sito professionale\"."
metadata:
  version: "3.6.1"
---

# Build site: from idea to online

This skill does not build by itself: it holds the thread. It calls the phase skills in the right
order, checks that each phase is really closed before opening the next, and keeps the project
notebook (`docs/`) current so work can resume in any conversation.

"Run skill X" means: read `../X/SKILL.md` and follow its steps without skipping, plus the additions
for the current mode written in `references/guided-mode.md` or `references/studio-mode.md`.

Reply in the user's language.

## Step 0: rules, state, mode

1. Read `../../shared/common-rules.md`, `../../shared/question-protocol.md`,
   `../../shared/project-folder.md`, `../../shared/quality-gates.md`. They apply throughout.
2. **Existing project?** If `docs/state.md` (or v2 `docs/stato.md`) exists: show the phase map
   with the current phase, then resume from the **next action** written there.
3. **New project**: ask together (AskUserQuestion): provisional project name; **mode**:
   - **guided** (Recommended for first-timers and business owners): plain words, one decision
     at a time, recommended options, short explanations;
   - **studio** (Recommended for developers, designers, agencies, client work): ADRs,
     non-functional requirements with numbers, test-first logic, reviewer agents at every gate;
   - in either mode, **speed**: normal or fast (only mandatory questions; recommended choices
     accepted as "approved assumptions" listed once for confirmation).
4. Create the project folder per `project-folder.md`, copy templates from `../../shared/templates/`
   into `docs/`, write `docs/state.md` with mode, speed and date. Initialise Git.
5. **Recipe?** Once the site type is known (or immediately if asked), run `recipes` in search mode:
   "You built a similar site before; start from that recipe?"

## Phase map

Show it at the start of each phase with the current one highlighted.

```
 0 Setup → 1 Interview → 2 Goals → 3 Site type & UX → 4 Architecture → 5 Design
   → 6 Assets → 7 Build → 7S Security → 8 Verify → 9 Online → 10 Handover & recipe
```

| Phase | Skill | Output | Closes when |
|---|---|---|---|
| 0 Setup | `setup` | `docs/tools.md`, environment ready | what the next phases need is ready or has an agreed alternative |
| 1 Interview | `interview` | `docs/brief.md` | no mandatory item "to clarify", no contradictions, one-sentence site statement |
| 2 Goals | `goals` | `docs/goals.md` | one measurable main goal; prioritised stories with acceptance criteria; NFRs with numbers incl. performance budget |
| 3 Site type & UX | `site-type` (+ `ux-expert`) | `docs/site-type.md`, `docs/ux.md` | sitemap, navigation, page modes, legal and accessibility duties approved |
| 4 Architecture | `architecture` | `docs/architecture.md`, `docs/adr/` | stack, structure, patterns, extensibility test approved |
| 5 Design | `design` (+ `cinematic-ui` creative engine, Impeccable, design-system-architect) | `docs/design.md`, tokens, `DESIGN.md`, mockups | concepts critiqued, direction approved, design system ready |
| 6 Assets | `assets` | `assets/manifest.json`, `docs/assets.md` | every needed asset exists with source, licence, alt text, optimised versions |
| 7 Build | `build` (+ `scroll-film` / `cinematic-ui` kit if motion-led, `model-3d` if the site shows 3D models) | `site/` working | every Must story works locally; checks green |
| 7S Security | `secure-site` (gate mode) | `docs/security.md` | no open blocking findings for the chosen ASVS level |
| 8 Verify | `verify` | `docs/verify.md` | zero blocking defects; budgets met |
| 9 Online | `deploy` | `docs/deploy.md`, public URL | site answers over HTTPS, headers set, post-deploy checks green, rollback tested |
| 10 Handover | `recipes` (save) | recipe, `docs/owner-manual.md`, `docs/maintenance.md` | owner has the manual and a maintenance plan; recipe saved |

Static brochure sites with no forms or accounts run 7S as a short checklist (headers, secrets,
dependencies, forms provider); it never disappears.

## Director's rules

1. **A phase opens only when the previous one is closed** by its gate. The person may skip or
   reorder: state the concrete risk in one sentence, record it in `docs/decisions.md`, proceed.
2. **End of each phase**: three-part summary (*what we decided*, *what comes next*, *what you can
   check yourself*: a file, a link, a picture), one question ("Go on, change something, or explain a
   point?"), update `docs/state.md` (phase box, next action, open questions, spent so far), commit
   ("Phase 2: goals approved") and push if GitHub is connected. Fast speed: three-line summary.
3. **Going back is normal.** When a later phase changes an earlier decision, reopen that phase,
   update its file and mark in `docs/state.md` which later phases need a recheck.
4. **Cheap previews early**: wireframes before code, film draft before final film, one complete
   page before the rest.
5. **Costs**: keep "spent so far" in `docs/state.md`; every paid call needs a yes first.
6. **Knowledge**: when a rule, number or checklist is needed, search `knowledge` and cite it in
   the phase file, so the person can read why. Split each phase into sub-tasks, one per facet of the
   brief, and search the notes for a sub-task when you start it, not all at the start (`build` §1b).
   For facts that change (laws, prices, versions) or gaps in the notes, also search the web and cite
   official sources with their date.

## Gates, reviewers, hooks

- Each phase ends at its **gate** (`../../shared/quality-gates.md`): verifiable conditions, who
  checks, which evidence stays in `docs/`.
- **Agents** review with a clean context (they receive files and criteria, not the conversation):
  `ux-expert` (phases 2–3), `engineering-reviewer` (phase 4 and code), `design-system-architect` and
  `design-critic` (phase 5), `security-reviewer` (7S), `qa-tester` (7–9). In guided mode use them at
  least at gates 5, 7S and 8, and summarise their reports in plain words.
- **Inspection** (did the work really happen?): at gates 5, 7, 8 and before deploy, open a review with
  `node ../../hooks/scripts/review-ledger.mjs open <root> <gate>`, run `inspector` (claims against
  evidence), let the person's site be fixed, run `inspector` once more on the fixes, then
  `counter-inspector` once. The ledger refuses extra rounds, rejects repeated findings, settles disputes
  by evidence and sends ties to the person; the end-of-turn hook reminds you of anything waiting for them.
  Not every turn: the hook already does the cheap checks each turn for free.
- **Hooks** run by themselves in projects with `docs/state.md`: after each edit (tokens, contrast,
  alt, focus, file size, Impeccable detector on UI files) and at the end of each turn
  (placeholders, checks not re-run, state not updated). Fix the site, not the check.

## Safe parallelism

While the person thinks, prepare without deciding for them: during phase 1 list possible tools;
during phase 6 build parts that do not depend on missing assets, with visible placeholders
`[TO PROVIDE: …]` that the copy check blocks. Never two writers on one file.

## Handover

1. Write `docs/owner-manual.md` from the template: step-by-step edits for non-programmers (change
   opening hours, add a photo, publish a post), where things live, who to call.
2. Write `docs/maintenance.md` from the template (weekly, monthly, quarterly, yearly) and offer
   `maintain-site` for later.
3. Run `recipes` in save mode.
4. Final summary: URL, recurring costs and renewal dates, how to request changes (say "add …" to
   `start`), lessons learned.

## Mode details

- Guided: `references/guided-mode.md`.
- Studio: `references/studio-mode.md` (incremental cycle, ADRs, contracts, test-first, reviewer
  schedule, deliverables).
