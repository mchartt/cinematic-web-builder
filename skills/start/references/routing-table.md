# Routing table

Examples are in English and Italian; match meaning, not exact words. "State" is what
`docs/state.md` says (none = no project found).

| # | Request | State | Lane | Note |
|---|---|---|---|---|
| 1 | "Make me a website for my gym" | none | build-site (guided) | ask mode only if the person seems professional |
| 2 | "Build a site for my client, do it properly, with ADRs" | none | build-site (studio) | |
| 3 | "Creami un sito per il mio ristorante" | none | build-site (guided) | |
| 4 | "Let's continue" / "riprendiamo" | phase N | build-site | resume from next action |
| 5 | "Where are we?" / "a che punto siamo?" | any | (answer from state) | show phase map, next action, open questions |
| 6 | "Add a blog to my site" | online | change-site | content model + pages |
| 7 | "Change the opening hours" | online | change-site | content-only change, fast path |
| 8 | "The menu breaks on iPhone" | any | change-site (bug) | reproduce, test, fix |
| 9 | "Redesign the menu only" | online | change-site | small scope wins |
| 10 | "Our site looks old, redo it" | online or URL | redesign-site | audit first |
| 11 | "Rifai il sito del cliente" | URL | redesign-site | |
| 12 | "How good is my site?" / "audit https://…" | URL | audit-site | read-only |
| 13 | "Is my site secure?" | any | secure-site | |
| 14 | "Add login and accounts" | online | change-site + secure-site gate | feature with security impact |
| 15 | "Put it online" | phase ≥ 8 | deploy | via build-site if gates not passed |
| 16 | "Put it online" | phase < 8 | build-site | explain which gates remain |
| 17 | "Choose a palette and fonts" | any | design | single phase |
| 18 | "Make a scroll film hero" | none | scroll-film | alone, or inside build if project |
| 19 | "Make it feel like a film, Awwwards level" | project | build-site → design with cinematic-ui | |
| 20 | "Build an admin dashboard" | none | build-site (studio), site type web-app | cinematic-ui App Mode |
| 21 | "Monthly check" / "update dependencies" | online | maintain-site | |
| 22 | "Save this site as a template" | online | recipes (save) | |
| 23 | "I did a similar site before" | none | recipes (search) then build-site | |
| 24 | "What's INP?" | any | knowledge | answer + cite |
| 25 | "Write me a privacy policy" | project | change-site (content) with knowledge privacy topic | not legal advice |
| 26 | "Translate my site into English" | online | change-site (i18n) | architecture check for routing |
| 27 | "Speed up my site" | online | audit-site (performance) then change-site | |
| 28 | "Check before launch" | phase 8 | verify | |
| 29 | "Set up tools / API keys" | any | setup | never print keys |
| 30 | "Make a logo" | any | assets (or design if no direction yet) | |
| 31 | "Add a 3D model of my product" / "crea un modello 3D ultra realistico" | any | model-3d | inside build if a project is in phase 7 |
| 32 | "This GLB is too heavy on phones" / "il modello 3D scatta sul telefono" | any | model-3d (phases 6–8) | measure with check-3d-budget first |
