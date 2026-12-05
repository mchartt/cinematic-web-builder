---
name: start
description: "Entry point of cinematic-web-builder. Use FIRST for any website request when no other plugin skill is already running: it reads the project state, understands what the person wants (new site, resume, change, redesign, audit, security, maintenance, deploy, one phase, a question) and sends them to the right lane or phase. Triggers: \"make me a website\", \"build a site for my business\", \"I have an idea for a site\", \"continue my site\", \"where are we\", \"add a page\", \"change the prices\", \"redesign my site\", \"is my site secure\", \"check my site\", \"put it online\", \"creami un sito\", \"riprendiamo il sito\", \"aggiungi una pagina\", \"rifai il sito\", \"modello 3D\", \"/cinematic-web-builder:start\"."
metadata:
  version: "3.3.0"
---

# Start: understand the request, then route

This skill never builds. It finds out **where the project is** and **what the person wants**,
announces the lane in one line, and hands off by reading that skill's `SKILL.md` and following it.

Reply in the user's language. Use plain words with non-experts.

## Step 1: find the project state

1. Look for `docs/state.md` (v3) or `docs/stato.md` (v2) in the working folder, then in folders
   the person connected, then in their GitHub repositories if connected.
2. If found, read it: current phase, lane, next action, open questions. If it is a v2 project,
   say once that it will be read as is; new files use English names (`docs/MIGRATION-v3.md` in the plugin).
3. If the person names a project you cannot find, ask where it is before creating a new one.
4. If the person gives a URL of a live site that is not a plugin project, note it: lanes `audit`,
   `redesign` and `change` can start from a URL or a code folder.

## Step 2: classify the request

Use `references/routing-table.md`. Pick exactly one lane. Rules:

- The **smallest lane that does the job** wins: "redesign the menu" is `change-site`, not `redesign-site`.
- **State beats words**: "build me a site" inside an existing project in phase 7 means resume `build-site`.
- A **question** about web design, security, SEO or the plugin is answered directly using
  `knowledge` (search, cite); no project is created.
- If two lanes still fit, ask **one** question with 2–3 options (AskUserQuestion when available).

## Step 3: announce and hand off

Say in one line: the lane, why, and what will happen first. Example:
"You have a live site and want to add a booking page: I'll use the **change** lane — impact
check first, then build, then a regression check."

Then read `../<lane>/SKILL.md` and follow it from its first step. Record the lane and the date in
`docs/state.md` (create the project folder only when the lane needs one).

## Lanes

| Lane | Skill | Use when |
|---|---|---|
| Build a new site, or resume one | `build-site` (modes: guided, studio) | idea → site online |
| Change an existing site | `change-site` | add/edit pages, sections, content, features, fix a bug |
| Redesign | `redesign-site` | new look or structure for an existing site, keeping its URLs and content value |
| Audit | `audit-site` | "how good is my site?", before a redesign, due diligence; read-only |
| Secure | `secure-site` | security review or hardening, at any time |
| Maintain | `maintain-site` | after launch: updates, backups, monitoring, monthly checks |
| One phase | the phase skill | the person asks for exactly one thing (palette, deploy, copy check) |
| Cinematic piece | `scroll-film` or `cinematic-ui` | a motion-led page or effect, alone |
| 3D model | `model-3d` | a 3D object or viewer: make it (Blender, AI, licensed), optimise it, put it on a page |
| Question | `knowledge` | "what is INP?", "how do I write a CSP?" |

Phase skills: `setup`, `interview`, `goals`, `site-type`, `architecture`, `design`, `assets`,
`build`, `model-3d`, `secure-site`, `verify`, `deploy`, `recipes`.

## Never

- Never start a new project on top of an existing one without asking.
- Never skip the lane's first step because the person sounds in a hurry: offer the lane's quick mode.
- Never route to a paid service or a deploy without the person's yes.
