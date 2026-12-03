---
title: XSS, injection and safe rendering
area: security
aliases: [xss, cross site scripting, sql injection, sanitize, dangerouslySetInnerHTML, markdown rendering, iniezione di codice, script malevoli, attacchi xss, sql injection]
---
# XSS, injection and safe rendering

- Frameworks escape text by default; danger is the escape hatches: `innerHTML`, `set:html` (Astro),
  `dangerouslySetInnerHTML` (React), `v-html`, unsanitised Markdown with HTML enabled.
- Rich text from a CMS or users: sanitise on output with DOMPurify (or the Sanitizer API where
  available) using an allow-list; never trust CMS content blindly if many people can edit it.
- URLs from data: allow only `https:`/`mailto:`/`tel:`; block `javascript:`.
- JSON in HTML: serialise safely (escape `</script>`).
- SQL: parameterised queries or the query builder; never string concatenation. Same for shell commands.
- Templates in emails and PDFs need escaping too.
- CSP is the second line of defence, not the first.

## Sources

- `open/owasp-cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.md`, `DOM_based_XSS_Prevention_Cheat_Sheet.md`, `SQL_Injection_Prevention_Cheat_Sheet.md`, `Injection_Prevention_Cheat_Sheet.md`.
