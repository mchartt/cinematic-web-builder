---
title: Reduced motion and accessible animation
area: motion
aliases: [prefers-reduced-motion, motion sensitivity, vestibular, still cut, animazioni che danno fastidio, mal di mare, nausea, ridurre le animazioni]
---
# Reduced motion and accessible animation

Ship **two cuts**: the full motion cut and a composed **still cut** for
`prefers-reduced-motion: reduce`.

The still cut removes pinning, travel, parallax, zoom, loops and autoplay video; keeps opacity or
colour transitions under 200 ms; keeps the reading order, visible controls and the same useful state
change on action; shows each scene's key frame as a composed image.

```js
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
function setup() { reduce.matches ? mountStill() : mountFilm(); }
reduce.addEventListener('change', setup); setup();
```

Also offer an on-page "pause motion" control on heavy sites (some people never change OS settings).

## Sources

- W3C Understanding 2.3.3 Animation from Interactions; Cinematic UI "two cuts ship".
