// dev-contract.js: the "development contract" that lets the automatic checks
// (shared/scripts/check-page.mjs) photograph and measure the page without being fooled.
//
//   ?jump=<pixel>        the page lands already scrolled to that point, with everything settled
//   window.__ready       false until the page is really ready, then true.
//                        With ?jump it means: film fully loaded and destination frame
//                        drawn (otherwise the photo would show a fallback).
//
// Nothing changes for normal visitors.

/** Declares at once that the page follows the contract: the checks will wait for __ready. */
export function announceDevContract() {
  window.__ready = false;
}

/** The position requested with ?jump, or null if absent. */
export function readJumpTarget() {
  const jumpValue = new URLSearchParams(window.location.search).get('jump');
  if (jumpValue === null) return null;
  history.scrollRestoration = 'manual';   // the browser must not restore the previous position
  return Math.max(0, Number(jumpValue) || 0);
}

export function markReady() {
  window.__ready = true;
}

/** With ?jump smooth scrolling (Lenis) must not start: the page must stay where we put it. */
export function shouldSkipSmoothScroll() {
  return new URLSearchParams(window.location.search).has('jump');
}
