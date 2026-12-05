# Knowledge base index

Three tiers. Search them all with `node knowledge/kb.mjs search "<question>"` (add `--tier topics|open|library`).

- **topics/**: original, current syntheses written for this plugin (MIT). Start here.
- **open/**: complete open-licensed courses and standards, unchanged except formatting: web.dev Learn (CC BY 3.0, 2023 snapshot: 130 modules), OWASP Cheat Sheet Series (CC BY-SA 4.0: 143 sheets), OWASP ASVS 5.0 (CC BY-SA 4.0). See each `LICENSE-NOTE.md`.
- **library/**: reading guides for the owner's reference books (no book text).
- **private/library/** (optional, outside `knowledge/`, never committed): your own notes or texts; searched with `--tier private`.

## Topics

### 3d
- [Lighting and rendering 3D for photoreal results](topics/3d/lighting-and-rendering.md)
- [The expert modelling process: from reference to photoreal, with a render-and-fix loop](topics/3d/expert-modelling-process.md)
- [Measuring whether 3D helps: experiments and metrics](topics/3d/measuring-3d-impact.md)
- [Modelling for the web in Blender: form, topology, scale](topics/3d/modelling-and-topology.md)
- [Optimising 3D assets as a decision problem](topics/3d/optimising-3d-assets.md)
- [PBR materials, UV unwrapping and texture baking](topics/3d/pbr-materials-and-textures.md)
- [Putting a 3D model in a page with three.js (and React, Next.js, Astro)](topics/3d/threejs-integration.md)
- [The glTF web pipeline: export, compression, variants, budgets](topics/3d/gltf-web-pipeline.md)
- [The mathematics behind 3D on the web](topics/3d/math-for-3d.md)
- [When a website needs 3D, and which kind](topics/3d/when-to-use-3d.md)
- [Where a 3D model comes from: build, generate or license](topics/3d/sourcing-3d-models.md)

### accessibility
- [Accessible images, media and motion](topics/accessibility/accessible-media-and-motion.md)
- [Accessibility law in the EU and beyond](topics/accessibility/eu-accessibility-law.md)
- [Keyboard access and focus management](topics/accessibility/keyboard-and-focus.md)
- [Semantic HTML and ARIA](topics/accessibility/semantic-html-and-aria.md)
- [WCAG 2.2 essentials for websites](topics/accessibility/wcag-2-2-essentials.md)

### api
- [API design process: capabilities before endpoints](topics/api/api-design-process.md)
- [API security, efficiency and evolution](topics/api/api-security-efficiency-evolution.md)
- [API data modelling, OpenAPI and JSON Schema](topics/api/data-modelling-and-openapi.md)
- [REST resources and HTTP semantics](topics/api/rest-and-http.md)

### architecture
- [Choosing a stack in 2026](topics/architecture/choosing-a-stack.md)
- [Architecture decision records (ADR)](topics/architecture/decision-records.md)
- [Internationalisation and localisation](topics/architecture/i18n-and-localisation.md)
- [Project structure, content modelling and extensibility](topics/architecture/project-structure-and-content.md)
- [Rendering strategies: static, server, islands, edge](topics/architecture/rendering-strategies.md)

### backend-data
- [Authentication flows and sessions](topics/backend-data/auth-and-sessions.md)
- [Relational database design for web apps](topics/backend-data/database-design.md)
- [Row Level Security and multi-tenancy](topics/backend-data/row-level-security-and-multitenancy.md)
- [File storage, realtime and serverless functions](topics/backend-data/storage-realtime-functions.md)
- [Supabase architecture for production web apps](topics/backend-data/supabase-architecture.md)

### color
- [Colour meaning, emotion and culture](topics/color/color-meaning-and-culture.md)
- [Colour theory and building palettes](topics/color/color-theory-and-palettes.md)
- [Dark mode and theming](topics/color/dark-mode-and-theming.md)
- [Gradients, shadows and surface materials](topics/color/gradients-shadows-and-materials.md)

### css-platform
- [Layout techniques: flex, grid, container queries, intrinsic design](topics/css-platform/layout-techniques.md)
- [Modern CSS and platform features (Baseline, 2026)](topics/css-platform/modern-css-2026.md)
- [Responsive design checklist](topics/css-platform/responsive-design.md)
- [View transitions, popover, dialog and anchor positioning](topics/css-platform/view-transitions-and-popovers.md)

### design-systems
- [Component specs, documentation and governance](topics/design-systems/components-and-documentation.md)
- [Design tokens in three tiers](topics/design-systems/design-tokens.md)

### imagery
- [Illustration, icons and AI-generated images](topics/imagery/illustration-icons-and-generated-images.md)
- [Image formats and responsive delivery](topics/imagery/image-delivery.md)
- [Photography and image direction](topics/imagery/photography-and-art-direction.md)

### maps
- [LLM-assisted map and data-visual workflows](topics/maps/llm-assisted-map-workflow.md)
- [Interactive web map design](topics/maps/web-map-design.md)

### motion
- [Motion principles, timing and easing](topics/motion/motion-principles.md)
- [Reduced motion and accessible animation](topics/motion/reduced-motion.md)
- [Scroll storytelling and scroll-driven animation](topics/motion/scroll-storytelling.md)

### operations
- [Ready to publish: no placeholders, real content, legal pages, working basics](topics/operations/launch-readiness.md)
- [Hosting, domains, DNS and deployment](topics/operations/hosting-domains-deploy.md)
- [Maintenance routines and monitoring](topics/operations/maintenance-and-monitoring.md)

### patterns
- [The e-commerce product page: what it must answer, and the EU rules it must follow](topics/patterns/ecommerce-product-page.md)
- [Content components: features, cards, stats, testimonials, team, logos, FAQ](topics/patterns/content-components.md)
- [Tables, charts, timelines and widgets](topics/patterns/data-display.md)
- [Hero sections](topics/patterns/hero-sections.md)
- [Page templates: about, product, blog, pricing, contact, auth, checkout, legal](topics/patterns/page-templates.md)

### performance
- [Core Web Vitals and how to pass them](topics/performance/core-web-vitals.md)
- [Loading strategy, JavaScript cost and caching](topics/performance/loading-and-caching.md)
- [Performance budgets](topics/performance/performance-budget.md)

### security
- [Using OWASP ASVS 5.0 on website projects](topics/security/asvs-for-websites.md)
- [Protecting forms and endpoints from abuse](topics/security/forms-abuse-and-rate-limiting.md)
- [Backups, incident response and recovery](topics/security/incident-response-and-backups.md)
- [OWASP Top 10:2025 for website builders](topics/security/owasp-top-10-2025.md)
- [Privacy, GDPR and cookie consent](topics/security/privacy-gdpr-cookies.md)
- [Secrets and the software supply chain](topics/security/secrets-and-supply-chain.md)
- [Security headers and Content Security Policy](topics/security/security-headers-and-csp.md)
- [Lightweight threat modelling for websites](topics/security/threat-modelling-lite.md)
- [XSS, injection and safe rendering](topics/security/xss-injection-and-output-encoding.md)

### seo-content
- [Content strategy, blogging, analytics and conversion](topics/seo-content/content-strategy-and-analytics.md)
- [Email capture, social integration and monetisation](topics/seo-content/email-social-monetisation.md)
- [Keyword and search intent research](topics/seo-content/keyword-and-intent-research.md)
- [Local SEO, reviews, reputation and links](topics/seo-content/local-seo-reviews-links.md)
- [On-page and technical SEO checklist](topics/seo-content/on-page-and-technical-seo.md)
- [SEO fundamentals in 2026](topics/seo-content/seo-fundamentals.md)

### software-engineering
- [Code quality: contracts, ADTs, SOLID, Liskov, coupling, metrics](topics/software-engineering/code-quality-principles.md)
- [Modelling (UML) and design patterns for web code](topics/software-engineering/modelling-and-patterns.md)
- [Process models and requirements engineering for websites](topics/software-engineering/process-and-requirements.md)
- [Testing strategy for websites and web apps](topics/software-engineering/testing-strategy.md)

### trends-ai
- [AI in the product and in the design workflow](topics/trends-ai/ai-in-product-and-design-workflow.md)
- [Escaping the template look (anti AI-slop)](topics/trends-ai/anti-template-and-ai-slop.md)
- [Web and visual design trends for 2026](topics/trends-ai/trends-2026.md)

### typography
- [Choosing and pairing fonts](topics/typography/choosing-and-pairing-fonts.md)
- [Expressive and kinetic typography](topics/typography/expressive-and-kinetic-type.md)
- [Type anatomy and classification](topics/typography/type-anatomy-and-classification.md)
- [Type scale, line length and vertical rhythm](topics/typography/type-scale-and-rhythm.md)
- [Loading web fonts fast and stably](topics/typography/web-font-loading.md)

### ux
- [Specific content and real proof: writing a page that could only be this business](topics/ux/specific-content-and-proof.md)
- [Form design](topics/ux/forms-design.md)
- [Information architecture and navigation](topics/ux/information-architecture-and-navigation.md)
- [Interaction states and feedback](topics/ux/interaction-states-and-feedback.md)
- [Microcopy, voice and writing for the web](topics/ux/microcopy-and-voice.md)
- [Mobile-first and touch design](topics/ux/mobile-and-touch.md)
- [Usability heuristics for review](topics/ux/usability-heuristics.md)
- [UX foundations: UI vs UX, research, personas](topics/ux/ux-foundations.md)

### visual-foundations
- [Concept-driven design: deriving a distinctive direction from the subject](topics/visual-foundations/concept-driven-design.md)
- [Brand identity, logo and brand standards on the web](topics/visual-foundations/brand-identity.md)
- [Common amateur layout mistakes and their fixes](topics/visual-foundations/common-layout-mistakes.md)
- [Design process from brief to delivery](topics/visual-foundations/design-process-brief-to-delivery.md)
- [Elements and principles of visual design](topics/visual-foundations/elements-and-principles.md)
- [Grids and layout structure](topics/visual-foundations/grid-and-layout.md)
- [Visual hierarchy and focal point](topics/visual-foundations/visual-hierarchy-and-focal-point.md)
- [White space and density](topics/visual-foundations/white-space-and-density.md)

## Open courses and standards

- [web.dev Learn: Accessibility, CSS, Design, Forms, HTML, Images, Privacy](open/webdev-learn/LICENSE-NOTE.md)
- [OWASP Cheat Sheet Series](open/owasp-cheatsheets/LICENSE-NOTE.md) (start with `Index.md` there)
- [OWASP ASVS 5.0](open/owasp-asvs-5/LICENSE-NOTE.md)

## Reading guides

- [All reading guides](library/README.md)

### site-types
- [E-commerce store: size the solution, sell completely, stay lawful](topics/site-types/ecommerce-store.md)
- [Local business: what, where, when, how much, how to reach you](topics/site-types/local-business.md)
- [Portfolio: win the commission in the first ten seconds, prove it in the case study](topics/site-types/portfolio.md)
- [Landing page: one goal, complete argument, a reason to remember it](topics/site-types/landing-page.md)

### expert
- [Senior UX judgment: designing the decision, not the page](topics/expert/senior-ux-judgment.md)
- [Senior engineering judgment for websites: choosing technology like someone who has to maintain it](topics/expert/senior-engineering-judgment.md)
- [Senior design judgment: the decisions that separate expert work from competent work](topics/expert/senior-design-judgment.md)

## Aliases

Query words on the left are expanded with the words on the right.

- cwv: core web vitals lcp inp cls
- a11y: accessibility wcag
- csp: content security policy
- xss: cross site scripting injection
- rls: row level security policies
- seo: search engine optimisation ranking
- i18n: internationalisation localisation hreflang
- ux: user experience usability
- ui: interface components
- auth: authentication login sessions
- tokens: design tokens variables
- dark: dark mode theme
- font: typography typeface
- fonts: typography typeface
- colour: color palette
- colors: color palette
- spacing: white space density
- whitespace: white space density
- animation: motion easing
- scrollytelling: scroll storytelling
- gdpr: privacy consent cookies
- cookies: consent privacy gdpr
- api: rest http openapi
- deploy: hosting deployment
- speed: performance core web vitals
- slow: performance core web vitals
- map: maps cartography
- trends: trends 2026
- generic: template slop anti
- eaa: european accessibility act
- supabase: postgres auth rls
- passkeys: webauthn authentication
- 3d: three.js webgl model gltf blender
- webgl: three.js 3d
- gltf: glb 3d model pipeline
- glb: gltf 3d model
- blender: modelling 3d bake
- pbr: materials roughness metallic normal
- ktx2: texture compression basisu gpu memory
- draco: compression gltf geometry
- meshopt: compression gltf geometry
- r3f: react three fiber three.js
- ab: experiment a/b test conversion

### Everyday words

How people describe a problem, mapped to the words the notes use.

- hacker: security attack injection breach
- hackers: security attack injection breach
- hacked: incident breach compromised recovery
- stolen: breach incident leak
- leak: breach incident data protection
- spam: bots abuse honeypot rate limiting
- bots: abuse anti automation captcha
- crowded: density white space clutter
- messy: clutter hierarchy layout mistakes
- cluttered: density white space hierarchy
- ugly: aesthetics hierarchy typography pairing
- boring: expressive distinctive hierarchy
- readable: legibility contrast line length
- unreadable: legibility contrast
- dizzy: vestibular reduced motion
- nausea: vestibular reduced motion
- phone: mobile touch responsive
- phones: mobile touch responsive
- mobile: touch responsive viewport
- tiny: tap target size
- menu: navigation information architecture
- confusing: usability navigation information architecture
- lost: navigation wayfinding backup restore
- photos: images photography
- pictures: images photography
- heavy: image weight compression performance budget
- google: search seo
- found: search seo indexing
- ranking: seo search
- maps: local seo business profile
- shop: local business ecommerce
- online: hosting deploy domain
- cost: pricing hosting budget
- down: uptime outage monitoring incident
- crash: errors monitoring incident
- template: generic slop anti
- trust: credibility brand colour meaning
- language: internationalisation localisation translation
- languages: internationalisation localisation translation
- translate: internationalisation localisation
- form: forms validation fields
- contact: forms leads call to action
- leave: bounce conversion call to action
- convert: conversion call to action

### Italiano

Italian query words, mapped to the English words the notes use.

- sito: website site
- pagina: page
- pagine: pages
- lento: slow performance speed loading core web vitals
- lenta: slow performance speed loading
- lentamente: slow loading performance
- velocita: speed performance core web vitals
- veloce: fast performance
- caricamento: loading
- caricano: loading
- caricare: loading upload
- pesante: heavy weight performance budget
- pesanti: heavy weight compression
- immagine: image
- immagini: images
- foto: photography photos images
- fotografia: photography
- video: video media
- colore: colour color
- colori: colours color palette
- tavolozza: palette
- scuro: dark
- chiaro: light
- tema: theme
- contrasto: contrast
- testo: text body copy
- testi: text copy content
- leggibile: readable legibility
- leggibilita: legibility readability
- carattere: font typeface
- caratteri: fonts typefaces
- titolo: heading headline title
- titoli: headings
- griglia: grid layout
- colonne: columns grid
- spazio: space spacing
- spazi: spacing white space
- bianco: white
- impaginazione: layout
- disposizione: layout
- gerarchia: hierarchy
- marchio: brand
- identita: identity brand
- logo: logo brand identity
- tastiera: keyboard focus
- accessibilita: accessibility wcag
- disabili: disability accessibility
- ciechi: blind screen reader
- lettore: reader
- schermo: screen
- animazione: animation motion
- animazioni: animations motion
- movimento: motion
- mal: vestibular reduced motion
- mare: vestibular reduced motion
- scorrimento: scroll
- scroll: scroll scrolling
- menu: navigation menu
- navigazione: navigation
- pulsante: button
- pulsanti: buttons tap targets
- bottone: button
- bottoni: buttons
- telefono: phone mobile touch
- cellulare: mobile phone touch
- smartphone: mobile touch
- piccolo: small tiny
- piccoli: small tiny tap target
- modulo: form
- moduli: forms
- campo: field
- campi: fields
- errore: error
- errori: errors
- messaggio: message microcopy
- messaggi: messages microcopy
- contatto: contact
- contatti: contacts contact
- prenotazione: booking reservation
- recensioni: reviews
- recensione: review
- attivita: business local
- locale: local
- negozio: shop store local ecommerce
- posizionamento: ranking seo
- parole: words keywords
- chiave: key keyword
- ricerca: search research
- motore: engine
- indicizzazione: indexing seo
- dominio: domain dns
- pubblicare: publish deploy hosting
- pubblicazione: deploy hosting launch
- ospitare: hosting
- hosting: hosting deploy
- costo: cost pricing
- costi: costs pricing
- sicurezza: security
- sicuro: secure security
- attacco: attack
- attacchi: attacks
- password: password authentication credentials
- accesso: login access authentication
- registrazione: signup registration
- utenti: users
- utente: user
- dati: data
- database: database postgres
- backup: backup restore
- ripristino: restore recovery backup
- violato: breach hacked incident
- violazione: breach incident
- privacy: privacy gdpr
- consenso: consent cookies
- cookie: cookies consent
- legge: law legal
- obblighi: obligations legal
- multilingua: multilingual internationalisation localisation
- lingua: language localisation
- lingue: languages localisation translation
- traduzione: translation localisation
- framework: framework stack
- tecnologia: technology stack
- scegliere: choose choosing
- architettura: architecture
- struttura: structure
- cartelle: folders project structure
- test: testing tests
- prove: tests testing
- manutenzione: maintenance updates monitoring
- aggiornamenti: updates maintenance
- monitoraggio: monitoring uptime
- prestazioni: performance
- obiettivi: goals objectives
- requisiti: requirements
- storie: stories user stories
- persone: personas users
- utilizzabilita: usability heuristics
- usabilita: usability heuristics
- tendenze: trends
- mappa: map
- mappe: maps
- tabella: table data display
- prezzi: pricing table
- vetrina: brochure landing page
- copertina: hero
- tipografia: typography
- modello: model 3d
- modelli: models 3d
- tridimensionale: 3d three.js
- realistico: photoreal pbr materials lighting
- fotorealistico: photoreal pbr materials lighting
- materiali: materials pbr textures
- illuminazione: lighting environment hdri
- luci: lighting lights
- cuocere: bake baking textures
- esportare: export gltf
- pesante: heavy budget performance
- rotazione: rotation quaternion
- quaternioni: quaternion rotation
- matrici: matrix transform
- esperimento: experiment a/b test
- conversioni: conversion experiment metrics
- ottimizzazione: optimisation trade-off pareto
- compromesso: trade-off pareto
- realta: reality ar vr webxr
- pubblicare: publish launch ready legal
- segnaposto: placeholder launch
- negozio: shop ecommerce store
- esperto: expert senior judgment
- innovativo: innovative concept distinctive
- originale: original concept distinctive
- generico: generic template specific
