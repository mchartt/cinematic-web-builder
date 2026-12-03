---
title: Mobile-first and touch design
area: ux
aliases: [mobile first, responsive, touch targets, thumb zone, viewport, telefono, pulsanti piccoli, uso con il pollice]
---
# Mobile-first and touch design

More than half of web traffic is mobile; for local businesses often 70–80 %. Design the phone
layout first, then add.

## Rules

- **Touch targets** ≥ 44 × 44 px comfortable (WCAG 2.2 minimum 24 × 24 px with spacing).
- **Thumb zone**: primary actions bottom or centre; destructive actions away from them.
- **Sticky primary action** on long pages (Book, Call) if it does not cover content or focus.
- **Inputs**: font-size ≥ 16 px (prevents iOS zoom), correct `inputmode` and `autocomplete`.
- **Viewport**: `<meta name="viewport" content="width=device-width, initial-scale=1">`; never disable zoom.
- **Content parity**: mobile users need the same information; reorder, don't remove.
- **Performance is UX**: mid-range Android on 4G is the reference device.
- **Safe areas**: `env(safe-area-inset-*)` for notches and home indicators.
- **Hover is optional**: nothing essential on hover; pointer effects never gate touch.
- **Foldables and wide phones**: test 280 px, 360 px, 390 px, 430 px and landscape.

## Sources

- Păduraru (mobile adoption, mobile design guide); `open/webdev-learn/design/` (responsive design).
