# Modern design theory for the web

Working synthesis of the project's sources: *The Fundamentals of Graphic Design* (grid, hierarchy,
typography), *How To Website Design 2026* (purpose, audience, trust, speed), the Portobello 2026
trendbook (aesthetic directions), Anthropic's **frontend-design** skill (distinctive direction, two
passes, template signals), **Impeccable** (modes, quality floor, critique) and **Cinematic UI**
(creative engine, Anti-Template Lock). Read before deciding a direction and before critiquing it.
Deeper material: knowledge `visual-foundations/`, `typography/`, `color/`, `motion/`, `trends-ai/`.

The rule above all others: **the brief wins**. If the person fixed an aesthetic, era, font or palette,
follow it even when it contradicts this file. These rules apply on the axes the brief leaves free.

## 1. Foundations that do not change

A professional site is judged in 5–7 seconds. In that time it must give:

1. **Clarity**: who you are and what you offer, without reading everything.
2. **Credibility**: cared-for details, real contacts, real proof (real photos, real reviews).
3. **Usability**: what is needed is found in three clicks or fewer, without thinking about how.
4. **Relevance**: current content useful to that audience.
5. **Speed and access**: fast on phones, readable by everyone.
6. **Consistency**: same look, tone and message on every page and channel.
7. **Engagement**: a reason to stay or return.

Two tests, always:
- **One-sentence test**: purpose, audience and outcome of the site in one sentence. If it does not
  come, you are not ready to design. That sentence becomes the basis of the home headline.
- **Five-second test**: show the home for 5 seconds and ask: what is it about? what would you click?
  how does it make you feel? Slow or wrong answers = redesign.

## 2. Mode first, then ambition

The **mode** says what "success" means for the visitor on that surface (not for the company). Chosen
per page, not per project.

| Mode | The visitor… | Examples | Where boldness is spent |
|---|---|---|---|
| **Persuade** | decides and acts | home, landing, pricing, campaigns | everywhere: design is the product |
| **Operate** | completes a task | booking, cart, account, dashboards | in precise details; known patterns respected |
| **Read** | understands something | blog, guides, FAQ, legal | in reading quality |
| **Experience** | is inside the work | portfolio, gallery, cinematic site | the work leads from the first screen, the UI steps back |

A portfolio's pricing page is still Persuade; a luxury brand's blog is still Read.

## 3. Anchor the design in the subject

Distinctive choices come from the **subject's world**: materials, craft, jargon, places, typical
objects. A climbing gym and a law firm cannot end up with the same site in different colours. Before
designing write: concrete subject, audience, the page's main task, and three elements of the
subject's world that could become form (a texture, a way of laying out, a gesture, an object). The
Cinematic UI creative engine adds: physical media premise, type–subject depth, lighting as layout,
1-second poster, 1-beat tactile payoff, pacing.

The first screen (hero) opens with the most characteristic thing of that world, in the best form: a
headline, an image, an animation, a live demo. "Big number, small label, stats and gradient accent"
is the default: use it only if it is truly best for the brief. Run the **competitor swap** test.

## 4. Visual hierarchy

Every page has a decided reading order: **first, second, third**, built with size, weight, colour and
contrast, position, surrounding space, motion (sparingly). Rules:
- one element dominates per screen; if two shout, neither is heard;
- the primary action has the highest contrast in its area and a label that says what happens;
- secondary elements are lightened (smaller, lighter, less space), not removed;
- visual structure is information: borders, numbers, dividers and labels must say something about the
  content. Numbers 01/02/03 only if the content really is a sequence.

## 5. The grid

The grid is the scaffolding: columns, margins, gutters, baseline, modules. It gives consistency and
speeds up decisions.
- **Symmetric**: calm, balance, focused reading (Tschichold, 2:3 proportions).
- **Asymmetric**: left-to-right movement, a narrow column for notes, captions, icons; more dynamic.
- **Modular** (fields or cells): galleries, catalogues, mixed content.
- On the web: CSS Grid with columns and gutters from tokens (`--grid-columns`, `--grid-gutter`); 4
  columns on phone, 8 on tablet, 12 on desktop is a starting point, not a rule.
- Break the grid **on purpose** (an image that bleeds, a headline spanning two columns) to create
  tension in one place; never by accident.

## 6. Typography

Typography carries the page's personality.
1. **One or two families**; if two, clearly different (display and text). Chosen for character, not
   the usual ones used for any project.
2. **Scale** with a constant ratio (1.2–1.333 for interfaces, up to 1.5 for editorial pages) and fluid
   sizes with `clamp()` (always including a rem term).
3. **Measure**: 60–75 characters per line for running text (never over 80).
4. **Line height**: 1.4–1.6 for text, 1.05–1.2 for large headings.
5. **Tracking**: never below −0.04em; large headings tighten a little, small caps open a little.
6. Headings `text-wrap: balance`, paragraphs `text-wrap: pretty`; tabular numbers
   (`font-variant-numeric: tabular-nums`) in tables and prices.
7. Weights and widths as a system (Frutiger's grid), not at random.
8. Open-licence fonts (Google Fonts, Fontshare) or the brand's, self-hosted. A system font as the
   display voice is a renunciation, not a choice (unless speed or neutrality is the concept).
9. Avoid when the axis is free: a single italic or coloured word in the headline, all-caps labels
   above every heading, useless typographic labels.

## 7. Colour

1. Design colour by **roles** (background, surface, text, secondary text, action, accent, border,
   success, error), not by hue: changing palette does not break the names.
2. Base palette of **4–6 values**; neutrals slightly tinted with the brand hue instead of pure greys.
3. Use a perceptual space (OKLCH) for light/dark ramps: equal steps look equal.
4. **Measured contrast**, never by eye: normal text ≥ 4.5:1, large text and icons ≥ 3:1. On coloured
   surfaces secondary text is tinted from the surface colour, not grey.
5. Colour psychology is a conversation starter, not a rule: the subject's world decides.
6. **Light or dark** is chosen from the use scene (who, where, what light), not from the category
   ("tech = dark").
7. Never rely on colour alone for information: add text or shape.

## 8. Space, rhythm, Gestalt

- Spacing scale on 4 or 8 (4, 8, 12, 16, 24, 32, 48, 64, 96, 128).
- **Proximity**: what belongs together sits together; tight groups, generous separations; more space
  above a heading than below (it belongs to what follows).
- **Similarity**: same function, same look; what behaves differently looks different.
- **Common region, figure–ground, continuity, closure**: group without boxes.
- White space is not empty: it is breath, elegance and easier reading. Crowded pages cause anxiety.
- Balance is not symmetry: a heavy side is balanced with space or a strong image.

## 9. Depth, surfaces, shapes

- Shadows with offset and soft blur, in few coherent levels (elevation L0–L3). A coloured glow with no
  offset is decoration.
- Corner radii follow hierarchy (large containers differ from controls), not one value everywhere.
- Cards are the lazy container: use them when content really is separable objects. Cards inside cards:
  always wrong.

## 10. Motion

- **One orchestrated moment** (a page entrance, a reveal) is worth more than scattered effects. The
  same fade-up on every section and hover on every card is the generic default.
- Motion that **answers an action** (opens, expands, confirms) is welcome when it shows what changed.
- Exponential ease-out curves, starting from an already-visible state; 150–300 ms for UI, 400–800 ms
  for entrances.
- Beyond position and opacity: blur, `clip-path`, masks, shadows, as long as they stay smooth.
- With `prefers-reduced-motion: reduce`: no travel, short fades only, full content (the still cut).

## 11. Images

Original photos first (they build trust); authentic stock if needed; generated images only where they
do not fake real products, people or places, checked pixel by pixel. Every image has `alt` (empty if
decorative), declared dimensions, modern formats and multiple sizes. Photo direction (light, framing,
what NOT to use) is part of the design.

## 12. Words are design

- Write from the user's point of view, in their words.
- Active voice; the button says exactly what happens ("Book the class", not "Submit"). An action keeps
  its name throughout the flow ("Publish" → "Published").
- Errors say what happened and how to fix it, without apologies or vagueness. An empty state is an
  invitation to act.
- Sentence case, no filler, one job per text. A heading stands alone: no label above it, no line
  below that explains it.

## 13. Signals of "made with a stencil" (avoid when the axis is free)

Generated design today falls into these defaults. Allowed if the brief asks; forbidden as lazy choices:
1. warm cream background with high-contrast display serif and terracotta accent;
2. near-black background with one acid accent (green or vermilion);
3. newspaper layout with hairline rules, zero radii, dense columns;
4. the SaaS kit: everything in equal cards, same radius, same grey shadow, gradients as decoration;
5. template chrome: spaced uppercase label above every heading (**absolute ban**), dot-separated
   metadata, "WORD — fragment" labels, tinted black instead of black, monospace for labels that are
   not data, "→" after every link;
6. gradient text, glass and blur as decoration, a coloured bar on one side of a rounded box, hard
   unblurred shadows outside a neo-brutalist world, purple-blue glow;
7. emoji or Unicode characters instead of an icon system;
8. geometric masks instead of organic outlines;
9. a modal for a task that does not need to interrupt;
10. fake metrics, invented logos, bento sprawl (Cinematic UI `references/ai-tells.md`).

**Chanel's rule**: before delivering, remove one accessory. Spend boldness in one place and keep the
rest disciplined.

## 14. Browser surfaces

The parts you do not draw still carry the design: text selection colour, caret, scrollbars, focus
rings, underline offset, table numerals. Theming them from the palette is the cheapest signal of a
site built rather than assembled.

## 15. 2026 directions

Two currents coexist (trend reports for 2026 and award sites):
- **expressive maximalism**: intense colours, bold shapes, textures, typography that defies order,
  symbols and play; chaos used as language;
- **return to the real**: matter, touch, imperfection, craft, tactile objects on the page, experiences
  that feel true after excess stimulation.

They are vocabulary for named concepts, not defaults. Choose one when the subject's world and the
audience justify it, never both by halves. More: knowledge `trends-ai/trends-2026`.

## 16. Trust and ethics

No dark patterns (misleading buttons, hidden opt-outs, fake urgency), real testimonials, consistent
contact data everywhere (name, address, phone), transparency about data and generated content,
WCAG 2.2 AA. Trust is the site's currency.

## 17. Quality floor (checked on the result, never announced)

- measured contrasts; visible focus; full keyboard; reduced motion honoured;
- states: hover, focus, pressed, disabled, loading, error, empty, success;
- real content (or visible placeholders `[TO PROVIDE: …]`), working controls;
- responsive composition tested with real text at every width (no overflow);
- themed browser surfaces;
- every brief requirement present and findable in seconds.

With all green, spend the rest of the page on the chosen direction: between "refined" and "bold",
choose bold.
