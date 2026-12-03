# The project folder

Every site lives in a folder with this shape. All skills read and write it the same way, so work
can resume at any moment, even in a new conversation. The whole folder is a Git repository linked
to GitHub.

```
project-name/
├── docs/                         the project notebook, readable by the person
│   ├── state.md                  where we are, lane, next action, open questions, terms explained
│   ├── tools.md                  tools and connectors chosen for this project (setup)
│   ├── brief.md                  the clarified idea (interview)
│   ├── goals.md                  goals, KPIs, stories, non-functional requirements (goals)
│   ├── site-type.md              type, features, pages, duties (site-type)
│   ├── ux.md                     personas, tasks, navigation, flows, states (ux-expert)
│   ├── architecture.md           stack, structure, patterns and why (architecture)
│   ├── adr/NNN-title.md          architecture decision records
│   ├── design.md                 art direction, tokens summary, wireframes (design)
│   ├── assets.md                 asset plan and status (assets)
│   ├── security.md               ASVS level, threat model, controls (secure-site)
│   ├── verify.md                 latest verification report (verify)
│   ├── deploy.md                 where it is online, costs, how to update (deploy)
│   ├── decisions.md              every decision with alternatives and reason
│   ├── reviews/                  reviewer agent reports at the gates
│   ├── test-plan.md              test cases and coverage (qa-tester)
│   ├── audit.md                  audit report (audit-site, redesign-site)
│   ├── change-log.md             changes after launch (change-site)
│   ├── maintenance.md            maintenance plan and log (maintain-site)
│   ├── design-tokens.json        design tokens as data (W3C DTCG format)
│   └── owner-manual.md           how to edit texts and images without touching code
├── DESIGN.md                     design system for people and agents (design-system-architect)
├── .cwb/hook.json                optional: turns plugin hooks off for this project
├── assets/
│   ├── manifest.json             source, licence, prompt, alt text of every asset
│   ├── originals/                high-resolution sources (heavy ones excluded from Git)
│   └── optimised/                light versions ready for the web
├── film/                         cinematic sites only (scroll-film)
│   ├── storyboard.json
│   ├── keyframes/  clips/        heavy intermediates, excluded from Git
│   └── jobs.json                 generation job ids, so nothing is paid twice
├── site/                         the site code (Astro, Next.js or HTML project)
├── .env                          secret keys: NEVER on GitHub
├── .env.example                  key names without values
└── .gitignore
```

v2 projects (`docs/stato.md`, `sito/`, `asset/`) are still recognised by hooks and skills.

Templates for `docs/` files are in `shared/templates/`. When a skill creates a `docs/` file for the
first time, it starts from the template.

## Minimum .gitignore

```
.env
node_modules/
site/dist/
site/.next/
site/.astro/
film/keyframes/
film/clips/
assets/originals/**/*.mp4
assets/originals/**/*.mov
.DS_Store
```

## Where the work happens

- **In Claude's cloud workspace** (convenient, nothing to install; the folder lives as long as the
  session, so push to GitHub at the end of every phase);
- **on the person's computer**, through the Claude desktop app linked to a folder (files remain
  after the session; the app must be open), or in Claude Code locally.

`setup` asks which one and writes it in `docs/state.md`. Either way GitHub is the safety copy: at
the end of every phase, a commit (a "snapshot" of the project with a description) and a push.
