// frame-loader.js: downloads the film frames with a limited number of parallel requests.
//
// State pattern: the loader moves through idle -> loading -> ready (or error), and users can ask
// for the state or wait for one. Observer pattern: whoever wants a progress bar
// subscribes with subscribe().
//
// Loading strategy:
//   1. first a short "initial run" (the first frames), so the film appears at once;
//   2. then all the rest, in order;
//   3. if the visitor jumps far (or arrives with ?jump), prioritize() moves the frames near
//      their position to the front of the queue.
// A frame that does not arrive never blanks the screen: nearestLoadedIndex() finds the nearest one.

export const LOADER_STATES = Object.freeze({
  IDLE: 'idle',
  LOADING: 'loading',
  READY: 'ready',
  ERROR: 'error',
});

const DEFAULT_MAX_CONCURRENT_REQUESTS = 8;
const DEFAULT_INITIAL_RUN_FRAMES = 24;          // one second of film at 24 frames per second
const DEFAULT_PRIORITY_RUN_FRAMES = 36;
const MAX_ATTEMPTS_PER_FRAME = 2;

export class FrameLoader {
  #sequence;
  #images;
  #queue = [];
  #queued;
  #attempts;
  #requestsInFlight = 0;
  #loadedCount = 0;
  #failedCount = 0;
  #state = LOADER_STATES.IDLE;
  #listeners = new Set();
  #maxConcurrentRequests;
  #initialRunFrames;
  #isDisposed = false;

  constructor(sequence, {
    maxConcurrentRequests = DEFAULT_MAX_CONCURRENT_REQUESTS,
    initialRunFrames = DEFAULT_INITIAL_RUN_FRAMES,
  } = {}) {
    this.#sequence = sequence;
    this.#images = new Array(sequence.frameCount);
    this.#queued = new Uint8Array(sequence.frameCount);
    this.#attempts = new Uint8Array(sequence.frameCount);
    this.#maxConcurrentRequests = maxConcurrentRequests;
    this.#initialRunFrames = Math.min(initialRunFrames, sequence.frameCount);
  }

  get state() { return this.#state; }
  get loadedCount() { return this.#loadedCount; }
  get failedCount() { return this.#failedCount; }
  get totalCount() { return this.#sequence.frameCount; }

  /** Starts loading. Can be called only once. */
  start() {
    if (this.#state !== LOADER_STATES.IDLE) return;
    for (let frameIndex = 0; frameIndex < this.#sequence.frameCount; frameIndex += 1) this.#enqueue(frameIndex);
    this.#setState(LOADER_STATES.LOADING);
    this.#pump();
  }

  /** Moves frames from `frameIndex` onwards (and a few before) to the front of the queue. */
  prioritize(frameIndex, framesAround = DEFAULT_PRIORITY_RUN_FRAMES) {
    const firstIndex = Math.max(0, frameIndex - Math.floor(framesAround / 4));
    const lastIndex = Math.min(this.#sequence.frameCount - 1, frameIndex + framesAround);
    const urgent = [];
    for (let index = firstIndex; index <= lastIndex; index += 1) {
      if (!this.#images[index] && this.#queued[index]) urgent.push(index);
    }
    if (urgent.length === 0) return;
    const urgentSet = new Set(urgent);
    this.#queue = [...urgent, ...this.#queue.filter((index) => !urgentSet.has(index))];
    this.#pump();
  }

  /** The loaded image at the index, or undefined if it has not arrived yet. */
  getImage(frameIndex) {
    return this.#images[frameIndex];
  }

  /** The nearest loaded index (searching outwards), or -1 if there is none. */
  nearestLoadedIndex(frameIndex) {
    if (this.#images[frameIndex]) return frameIndex;
    for (let distance = 1; distance < this.#sequence.frameCount; distance += 1) {
      if (this.#images[frameIndex - distance]) return frameIndex - distance;
      if (this.#images[frameIndex + distance]) return frameIndex + distance;
    }
    return -1;
  }

  /** Resolves when the first frames are ready: the film can be shown. */
  whenInitialRunLoaded() {
    return this.#waitFor(() => {
      for (let index = 0; index < this.#initialRunFrames; index += 1) {
        if (!this.#images[index] && this.#attempts[index] < MAX_ATTEMPTS_PER_FRAME) return false;
      }
      return true;
    });
  }

  /** Resolves when every frame has arrived or definitively failed. */
  whenFullyLoaded() {
    return this.#waitFor(() => this.#state === LOADER_STATES.READY || this.#state === LOADER_STATES.ERROR);
  }

  /** Subscribes a listener: it receives { state, loadedCount, failedCount, totalCount }. Returns the unsubscribe function. */
  subscribe(listener) {
    this.#listeners.add(listener);
    listener(this.#snapshot());
    return () => this.#listeners.delete(listener);
  }

  dispose() {
    this.#isDisposed = true;
    this.#queue = [];
    this.#listeners.clear();
  }

  // ------------------------------------------------------------------------------------------

  #enqueue(frameIndex) {
    if (this.#queued[frameIndex]) return;
    this.#queued[frameIndex] = 1;
    this.#queue.push(frameIndex);
  }

  #pump() {
    while (!this.#isDisposed && this.#requestsInFlight < this.#maxConcurrentRequests && this.#queue.length > 0) {
      const frameIndex = this.#queue.shift();
      this.#queued[frameIndex] = 0;
      if (this.#images[frameIndex]) continue;
      this.#requestFrame(frameIndex);
    }
  }

  #requestFrame(frameIndex) {
    this.#requestsInFlight += 1;
    this.#attempts[frameIndex] += 1;
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      this.#requestsInFlight -= 1;
      if (this.#isDisposed) return;
      this.#images[frameIndex] = image;
      this.#loadedCount += 1;
      this.#afterRequestFinished();
    };
    image.onerror = () => {
      this.#requestsInFlight -= 1;
      if (this.#isDisposed) return;
      if (this.#attempts[frameIndex] < MAX_ATTEMPTS_PER_FRAME) this.#enqueue(frameIndex);
      else this.#failedCount += 1;
      this.#afterRequestFinished();
    };
    image.src = this.#sequence.urlForIndex(frameIndex);
  }

  #afterRequestFinished() {
    const finishedCount = this.#loadedCount + this.#failedCount;
    if (finishedCount === this.#sequence.frameCount) {
      this.#setState(this.#loadedCount === 0 ? LOADER_STATES.ERROR : LOADER_STATES.READY);
    } else {
      this.#notify();
    }
    this.#pump();
  }

  #setState(nextState) {
    this.#state = nextState;
    this.#notify();
  }

  #snapshot() {
    return { state: this.#state, loadedCount: this.#loadedCount, failedCount: this.#failedCount, totalCount: this.totalCount };
  }

  #notify() {
    const snapshot = this.#snapshot();
    for (const listener of this.#listeners) listener(snapshot);
  }

  #waitFor(condition) {
    return new Promise((resolve) => {
      if (condition()) { resolve(); return; }
      const unsubscribe = this.subscribe(() => {
        if (condition()) { unsubscribe(); resolve(); }
      });
    });
  }
}
