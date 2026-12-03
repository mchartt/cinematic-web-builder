// scroll-progress-tracker.js: measures how much of the film section has been travelled (0 to 1).
//
// Observer pattern: it is the "subject". Whatever must react to the scroll (overlaid texts, header,
// chapter indicator, final fade) subscribes with subscribe() instead of listening to the scroll
// on its own. One calculation per draw, many listeners, none knowing the others.
//
// It does not listen to the "scroll" event: the draw loop queries it (update()), so it works
// the same with native scrolling and with Lenis (smooth scrolling), which moves the real page.
//
// The film section is tall (e.g. 850vh) and contains a "stage" stuck to the top of the screen
// (position: sticky). Progress is 0 when the section reaches the top, 1 when it is about to leave.

export class ScrollProgressTracker {
  #section;
  #listeners = new Set();
  #progress = 0;

  /** @param {HTMLElement} section the tall section that contains the film */
  constructor(section) {
    this.#section = section;
  }

  get progress() { return this.#progress; }

  subscribe(listener) {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  /** Recomputes the progress and notifies subscribers if it changed. Returns the progress. */
  update() {
    const sectionBox = this.#section.getBoundingClientRect();
    const scrollableDistance = sectionBox.height - window.innerHeight;
    const travelled = -sectionBox.top;
    const progress = scrollableDistance > 0 ? Math.min(1, Math.max(0, travelled / scrollableDistance)) : 0;
    if (progress !== this.#progress) {
      this.#progress = progress;
      for (const listener of this.#listeners) listener(progress);
    }
    return progress;
  }

  /** Notifies everyone even if the progress did not change (after a variant change or on the first draw). */
  notifyAll() {
    for (const listener of this.#listeners) listener(this.#progress);
  }
}
