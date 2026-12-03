// playheads.js: decides which frame to show from the scroll position.
//
// Strategy pattern: two interchangeable "playheads".
//
//   SmoothedPlayhead  follows the scroll with a slight smooth lag (the "buttery" feel:
//                     a direct scroll -> frame mapping feels mechanical)
//   SteppedPlayhead   for people who asked the operating system for less motion (prefers-reduced-motion):
//                     no continuous scrubbing, the film goes from one still scene to the next
//                     at chapter boundaries
//
// Both work in "film position" from 0 to 1, not in frames: the same position holds for the
// desktop film and the vertical phone film even if their lengths differ.

const DEFAULT_SMOOTHING_FACTOR = 0.14;     // share of the distance recovered on each draw
const SETTLED_DISTANCE = 0.0005;          // below this distance the playhead has "arrived"

export class SmoothedPlayhead {
  #position = 0;
  #target = 0;
  #smoothingFactor;

  constructor({ smoothingFactor = DEFAULT_SMOOTHING_FACTOR } = {}) {
    this.#smoothingFactor = smoothingFactor;
  }

  get position() { return this.#position; }
  get isSettled() { return Math.abs(this.#target - this.#position) < SETTLED_DISTANCE; }

  setTarget(filmPosition) { this.#target = filmPosition; }

  /** Jumps straight to the position (used with ?jump and on the first draw). */
  jumpTo(filmPosition) { this.#target = filmPosition; this.#position = filmPosition; }

  /** Moves one step towards the target; call once per draw. */
  step() {
    if (this.isSettled) { this.#position = this.#target; return; }
    this.#position += (this.#target - this.#position) * this.#smoothingFactor;
  }
}

export class SteppedPlayhead {
  #position = 0;
  #stopPositions;

  /** @param {{ stopPositions: number[] }} options positions (0-1) of the still scenes, e.g. the start of each chapter */
  constructor({ stopPositions }) {
    this.#stopPositions = [...stopPositions].sort((first, second) => first - second);
    if (this.#stopPositions.length === 0) this.#stopPositions = [0];
  }

  get position() { return this.#position; }
  get isSettled() { return true; }

  setTarget(filmPosition) {
    // The last still scene already reached by the scroll.
    let chosen = this.#stopPositions[0];
    for (const stop of this.#stopPositions) if (stop <= filmPosition + 1e-6) chosen = stop;
    this.#position = chosen;
  }

  jumpTo(filmPosition) { this.setTarget(filmPosition); }

  step() {}
}

/** Still positions spread evenly, when no chapters are declared. */
export function evenlySpacedStops(count) {
  if (count <= 1) return [0];
  return Array.from({ length: count }, (_, index) => index / (count - 1));
}
