# Profile: web app, dashboard or admin

Logged-in tools: SaaS products, dashboards, admin panels, booking back-offices, internal tools. The
visitor is an **operator with a job**; success is a task done quickly and correctly. Built with
Cinematic UI **App Mode** (`skills/cinematic-ui/references/app-mode.md`,
`references/saas-archetypes.md`) and studio mode of `build-site`.

## Derive the workspace, do not pick a template
Phase 0 of App Mode: the operator's physical desk artifact, the true geometry of the core object, the
worst-minute bottleneck. Reject the obvious "sidebar + chart + table" clone; compare two spatial
hypotheses; invent one domain-native instrument on the primary screen. Five critique axes: spatial
shell, material temperament, primary information paradigm, bespoke micro-visuals, App Anti-Template Lock.

## Typical structure
Sign-in → primary workspace (exceptions first, then trends, then detail) → object list with filters,
search and saved views → record inspector (slide-over or page) → create/edit flows → settings, team and
roles → billing (if SaaS) → help.

## Features
| Feature | Priority | Notes |
|---|---|---|
| Authentication and roles | Must | passkeys or OIDC preferred; ASVS L2 (`secure-site`) |
| Authorisation per object | Must | server checks + RLS (Supabase) |
| All states designed | Must | default, loading, empty, filtered, done, error, denied, huge |
| Keyboard and command search (Cmd+K) | Should | focus and list position kept across inspector transitions |
| URL reflects state (filters, selection) | Should | shareable, back button works |
| Inline AI inside the workflow | Could | no floating chatbot; show sources; allow edit and undo |
| Audit log | Should (L2) | who did what, when |
| Mobile task views | Should | the phone's key jobs, not the full dashboard |

## Technology
Next.js (App Router) or SvelteKit + Supabase/Postgres; server components for data; client islands for
instruments. Instrument settles 120–240 ms; no theatrical entrances.

## Duties
GDPR for personal data (processor agreements, retention, rights), security level L2 at least, EAA if the
app is a consumer service in the EU.

## Typical mistakes
Template dashboard with fake metrics; charts without drill-down; filters lost on navigation; no empty or
error states; roles enforced only in the UI.

## Questions
1. Who operates it, doing what, how often? What is their worst minute?
2. What is the core object (ticket, booking, order, shipment) and its lifecycle?
3. Roles and permissions? Multiple organisations (tenants)?
4. Data sources and integrations? Real-time needs?
5. Separate marketing site? (Two productions.)
