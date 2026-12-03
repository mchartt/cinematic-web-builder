# Code standards: readable by whoever comes next

Every site's code must be readable and changeable by someone who did not write it, two years from
now. These rules apply to HTML, CSS, JavaScript, TypeScript, Python and shell.

## 1. Names

1. **Names say what something is or does, in full.** No obscure abbreviations, no single letters
   outside tiny loops.

   | No | Yes |
   |---|---|
   | `bmpCtr`, `B_AHEAD` | `windowCenterFrame`, `FRAMES_AHEAD_TO_DECODE` |
   | `p`, `r`, `t` | `scrollProgress`, `sectionRect`, `elapsedSeconds` |
   | `data`, `info`, `stuff`, `tmp` | `productList`, `openingHours`, `pendingDownloads` |
   | `handle()`, `doIt()` | `submitBookingForm()`, `drawFrameAt(index)` |
   | `flag`, `ok` | `isFilmReady`, `hasUserConsented` |

2. **Names in English**; comments in English too (the plugin's public language), or in the team's
   language if the person asks.
3. **Shape conventions**: variables and functions `camelCase`; classes and components
   `PascalCase`; configuration constants `UPPER_SNAKE_CASE`; JS/TS files `kebab-case.js`;
   Astro/React components `PascalCase.astro` / `PascalCase.tsx`; CSS classes `kebab-case`
   (`.pricing-card`, `.site-header--on-light`); Python `snake_case`; shell `kebab-case.sh`.
4. **Booleans answer a question**: `is…`, `has…`, `should…`, `can…`.
5. **Units in the name** when not obvious: `fadeDurationMs`, `secondsAhead`, `maxFileSizeMb`.

## 2. Magic numbers

No mysterious numbers in the middle of code. Every threshold has a name and a comment saying where
it comes from:

```js
// Beyond 22% of the image cropped at the sides the subject may leave the frame:
// below this threshold we fill the screen, above it we show the whole film with bars.
const MAX_CROP_RATIO = 0.22;
```

Thresholds shared by several files live in one place (a configuration file), never copied.

## 3. Small functions and files, one responsibility each

1. A function does one thing and its name says it. If describing it needs "and", it is two functions.
2. A function over ~40 lines or a file over ~300 lines is a signal (the hook warns at 300).
3. One file = one module with one job (`frame-loader.js` loads frames, nothing else).
4. **Separate three things that change for different reasons**:
   - **content** (texts, prices, hours, products): data files (`src/content/`), never inside
     components, so they change without touching code;
   - **presentation** (components and styles);
   - **logic and external services** (payments, forms, analytics): `src/services/`, behind our own
     interface (Adapter and Facade patterns).

## 4. Comments

1. A comment explains **why**; the code says **what**.
2. At the top of every file: two or three lines on what the module is for and who uses it.
3. Every pattern used is named in the class or module comment (`// Observer pattern: …`).
4. No commented-out code left "just in case": Git remembers.

## 5. Configuration instead of code

Everything the person might want to change (colours, fonts, number of sections, texts, social links,
prices, analytics key) lives in **configuration or content files**. Rule of thumb: "to change the
phone number you touch one file, and it is a data file".

## 6. Errors

1. An error is never swallowed: handle it (with a visible, sensible fallback) or report it with a
   message that says what happened and what to do. Fail closed on security decisions.
2. Script messages for people say the next step ("ffmpeg is missing. On Mac: brew install ffmpeg").
3. Scripts return clear exit codes: 0 all good, 1 error or failed check, 2 needs a human check.
   The meaning is written at the top of the script.

## 7. Style and automatic tools

1. Automatic formatting (Prettier for web, `black` for Python) and linting (ESLint) in framework
   projects; configuration is created in `build`.
2. TypeScript when the framework supports it without friction (Astro, Next.js).
3. No dependency added without a reason written in `docs/architecture.md`. Every extra library is
   code someone must update and a supply-chain risk (OWASP A03:2025).

## 8. Accessibility in code

Semantic HTML (`<header>`, `<nav>`, `<main>`, `<section>`, `<button>` for actions, `<a>` for links),
one `<h1>` per page, `alt` on every informative image (`alt=""` on decorative ones), labels on form
fields, visible focus, contrast at least 4.5:1 for normal text. Details: knowledge `accessibility/`.

## 9. Security in code

Escape output (no unsanitised `set:html` / `dangerouslySetInnerHTML`), parameterised queries,
server-side validation, secrets only in environment variables, server-side authorisation checks.
Details: `../skills/secure-site/SKILL.md` and knowledge `security/`.
