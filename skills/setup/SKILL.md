---
name: setup
description: "Prepares tools, accounts and connectors for building a website with cinematic-web-builder, and advises case by case which MCP connector or service fits (Figma, Canva, Google Drive, Higgsfield, fal, OpenAI images, Superdesign, GitHub, Vercel, Netlify, Cloudflare, Supabase, Stripe). Checks installed programs, guides safe API-key setup without ever showing keys, creates the recipe library on GitHub. Triggers: \"setup\", \"what do I need to build the site\", \"which tools\", \"connect fal\", \"where do I put the API key\", \"which MCP should I use\", \"configure the environment\". Phase 0 of build-site."
metadata:
  version: "3.6.1"
---

# Setup

Goal: at the end the person knows **which tools we will use, why, what they cost**, and the needed
ones are ready. No installs or accounts "just in case": only what this project needs, when it needs it.

Reply in the user's language. Read `../../shared/common-rules.md` first (especially §3 on money and keys).

## 1. Where we work

Explain the options (`../../shared/project-folder.md`, "Where the work happens") and ask:

- **Claude's cloud workspace (Recommended to start)**: nothing to install; push to GitHub at the end
  of every phase because the workspace is tied to the session.
- **Your computer** (Claude desktop app linked to a folder, or Claude Code locally): files remain
  after the session. If computer file tools are missing, explain how to connect the folder.

Write the choice in `docs/state.md`.

## 2. Check programs

`bash ../../shared/scripts/environment.sh` (add `--film` for a cinematic site). Explain in plain words
what is missing and why it matters, then guide installation one command at a time, waiting for
confirmation. On the person's computer give commands to copy; in the cloud workspace install them
yourself (`pip install --break-system-packages …`, `npm install …`).

Once: `cd ../../shared/scripts && npm install` (verification tools).

Media and 3D tools, only when the site needs them (film, video, image grading, 3D):

| Tool | Why | Windows | macOS | Linux | Check |
|---|---|---|---|---|---|
| ffmpeg | film frames, video encode, posters from video | `winget install --id Gyan.FFmpeg -e` | `brew install ffmpeg` | `sudo apt install ffmpeg` | `ffmpeg -version` |
| Pillow | image grading and contact sheets in Python | `python -m pip install --user Pillow` | same | same | `python -c "import PIL"` |
| KTX-Software | KTX2 textures for 3D (`optimize-model.mjs --textures ktx2`) | installer from github.com/KhronosGroup/KTX-Software releases (no winget package) | .pkg from github.com/KhronosGroup/KTX-Software releases | release package from github.com/KhronosGroup/KTX-Software | `ktx --version` |

Open a new terminal after an install so PATH picks it up. Without KTX-Software the 3D lane
falls back to WebP textures, which is fine for one or two models.

## 3. Which tools we need, case by case

Read `references/choosing-tools.md`: for each need (logo, mockups, photos, video, content, payments,
analytics, hosting, security) it says what fits and why. Then:

1. **See what is already connected.** Search connector tools with ToolSearch (Figma, Canva, Google
   Drive, Higgsfield, Vercel, Supabase, Notion…) and available-but-unconnected ones with
   SearchMcpRegistry. Never say "not available" before searching.
2. **Build the project's needs table** (if there is no brief yet, use typical needs and come back after
   phase 3): for each need the recommended tool, the alternative, the cost, whether it is ready.
3. **Present one choice per need**, real needs only, in the protocol format (recommended first, what it
   implies). Example:
   > **Page mockups.** Figma is already connected: I can draw the screens there and you can edit them
   > yourself (Recommended). Alternatively I make a clickable HTML preview: faster, less easy to retouch.
4. If a useful connector is not connected, show it with SuggestConnectors and say in one sentence what it
   unlocks. Do not insist if the person does not want it.
5. Write everything in `docs/tools.md`.

## 4. API keys, safely

An API key is a password that lets a program use a paid service in the person's name. Needed only for
services used through scripts (e.g. fal for film, OpenAI for images). Connectors are authorised from
Claude's screen, without keys.

One step at a time:

1. **Create `.env`** in the project folder (if missing) and check that `.env` is in `.gitignore`. Also
   create `.env.example` with names only (`FAL_KEY=`), shareable.
2. **Guide key creation** on the service's site (fal: fal.ai → account → Keys; OpenAI:
   platform.openai.com → API keys). Recommend setting a spending limit on the provider's site.
3. **The person pastes the key into `.env` themselves**:
   - on their computer: open `.env` in a text editor and add `FAL_KEY=…`;
   - in the cloud workspace there is no editor for them, so **do not ask for the key in chat**. Prefer a
     connector if one exists; otherwise explain the risk (the key would be in the conversation) and let
     them decide: if they accept, write the line into `.env` without repeating it in replies, and suggest
     revoking and regenerating it at the end of the project.
4. **Verify without showing it**: `bash ../../shared/scripts/key-present.sh FAL_KEY` answers only
   "present" or "absent".
5. Record the key's name (never the value) in `docs/tools.md`.

## 5. GitHub and the recipe library

1. Check access: `gh auth status`. If missing, on the person's computer: `gh auth login` (explain it opens
   the browser to authorise); in the cloud workspace use the session's GitHub link if present (tool to
   add repositories), otherwise explain how to connect it in Claude's settings.
2. **Project repository**: private, same name as the folder. Created with
   `gh repo create <name> --private --source . --push` only after confirmation. Enable secret scanning
   and push protection.
3. **Recipe library**: one private repository for all recipes, suggested name `site-library`. If missing,
   create it with the structure in `../recipes/SKILL.md` §1. Write its address in `docs/tools.md`.

## 6. Closing the phase

Summary: what is ready, what will be connected later (and in which phase), costs expected so far.
Update `docs/state.md`.
