---
title: Senior design judgment: the decisions that separate expert work from competent work
area: expert
aliases: [senior designer, expert design, design craft, craft details, polish, refinement, art direction, premium, high end, award winning, professional look, designer esperto, design di alto livello, cura dei dettagli, rifinitura, sito premium, sito professionale, scelte creative, qualita visiva]
---
# Senior design judgment

Competent work follows rules; expert work knows which rule matters most *here* and spends the budget
of attention, contrast and motion on it. These are the judgments seniors make that templates and
first drafts do not.

## Principles
1. **Hierarchy is a budget.** One dominant element per view, one secondary, the rest quiet. If two things
   shout, neither is heard. Contrast (size, weight, colour, space, motion) is spent, not sprinkled.
2. **Type does most of the design.** Choose one family with real range (or a deliberate pair), set a
   scale with few steps, tighten large headings (negative tracking around −1 % to −3 %), loosen small
   caps and labels (+5 % to +10 %), keep body measure 45–75 characters, line height 1.4–1.6 for body and
   1.0–1.2 for display. Use real typographic characters: curly quotes, en/em dashes, true ellipses,
   non-breaking spaces before units ("40 min", "6,90 €").
3. **Space is structure.** One spacing scale (e.g. 4/8 based), larger gaps between groups than inside
   them (proximity), generous outer margins on large screens. Expert pages feel calm because the space is
   consistent, not because there is a lot of it.
4. **Colour from the subject, contrast from the rules.** Sample brand colours from real photos of the
   product or place, build tonal scales in OKLCH, keep one accent, check every pair against WCAG
   (`color/color-theory-and-palettes`). Neutrals are tinted towards the brand hue, never dead grey.
5. **Images are art-directed, not inserted.** Crop for the composition at every breakpoint
   (`<picture>` with different crops), consistent light and colour grade across the set, alt text that
   says what matters. One great photo beats a grid of average ones.
6. **Motion has a choreography.** Things move for a reason (continuity, feedback, focus), in one
   direction language, with one easing family; entrances 200–400 ms, small UI feedback 100–200 ms, and
   staggered no more than 30–60 ms per item. Reduced motion gets composed stills, not nothing.
7. **Optical, not mathematical.** Align to what the eye sees: icons and play triangles nudged to look
   centred, round shapes slightly larger than squares, caps height aligned with icons, hanging
   punctuation in large quotes.
8. **Details carry the brand.** Focus rings in the brand accent, a designed 404, custom selection colour,
   favicon and OG image designed with the page, empty and error states written in the brand voice.

## Do
- Decide the one memorable thing per page (`visual-foundations/concept-driven-design`) and protect it.
- Review at 390 px first, then 1440 px; design the in-between (container queries, `clamp()`).
- Critique against the brief with an independent reviewer before polishing.

## Don't
- Don't use more than two typefaces or more than one accent colour without a reason you can say.
- Don't centre long text, justify text without hyphenation, or set body text below 16 px on phones.
- Don't add effects (glass, glow, parallax) that do not serve the concept or a visitor question.

## Checklist
- [ ] One dominant element per viewport; hierarchy readable when blurred (squint test).
- [ ] Type scale ≤ 6 steps; tracking adjusted for display and caps; measure 45–75 ch; real punctuation.
- [ ] One spacing scale used everywhere; no one-off margins.
- [ ] Palette sampled from the subject, tinted neutrals, all pairs pass contrast.
- [ ] Art-directed crops per breakpoint; consistent grade.
- [ ] Motion: purpose, one easing family, durations in range, reduced-motion version designed.
- [ ] Details: focus ring, 404, OG image, selection colour, empty and error states.

## Numbers
- Body measure 45–75 characters (66 ideal); body line height 1.4–1.6.
- Display tracking −1 % to −3 %; caps/labels +5 % to +10 %.
- Motion: micro 100–200 ms, entrances 200–400 ms, stagger 30–60 ms.

## Sources
- Robert Bringhurst, *The Elements of Typographic Style* (measure, rhythm, typographic characters).
- Matthew Butterick, *Practical Typography*: https://practicaltypography.com/
- Material Design 3, motion: duration and easing: https://m3.material.io/styles/motion/easing-and-duration
- Reading guides `library/fundamentals-graphic-design.md`, `library/white-space-is-not-your-enemy.md`.
- `typography/type-scale-and-rhythm`, `motion/motion-principles`, `visual-foundations/visual-hierarchy-and-focal-point`.
