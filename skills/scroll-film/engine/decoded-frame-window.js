// decoded-frame-window.js: keeps the frames near the viewing point ready and already decoded.
//
// The problem: drawing a JPEG on a canvas forces the browser to decode it (from compressed file
// to pixels) at draw time, on the main thread. Those 10-80 ms are the "jank" you feel while
// scrolling. createImageBitmap decodes on another thread, ahead of time: at draw time only a
// fast copy is left.
//
// Proxy pattern (cache): the drawer asks get(index); the window answers with the ready bitmap if
// there is one. Keeping the whole film decoded would cost gigabytes, so it is a WINDOW that
// moves with the visitor: it decodes ahead and frees behind.
//
// The window size is not a fixed number of frames: it comes from a MEMORY BUDGET (megabytes),
// so the same rule works for large or small frames, desktop or phone.
// Two thirds of the window lie in the direction the visitor is scrolling.

const MEGABYTE = 1024 * 1024;
const MIN_WINDOW_FRAMES = 8;
const SHARE_OF_WINDOW_AHEAD = 2 / 3;
const RECENTER_STEP_FRAMES = 3;              // do not recompute the window on every single frame

export class DecodedFrameWindow {
  #loader;
  #bitmaps = new Map();
  #decoding = new Set();
  #framesAhead;
  #framesBehind;
  #windowStart = 0;
  #windowEnd = -1;
  #lastCenterIndex = -Infinity;
  #scrollDirection = 1;
  #onFrameDecoded;
  #isDisposed = false;
  #canDecodeOffThread = typeof createImageBitmap === 'function';

  /**
   * @param {FrameLoader} loader
   * @param {FrameSequence} sequence
   * @param {{ memoryBudgetMb?: number, onFrameDecoded?: (frameIndex:number) => void }} options
   */
  constructor(loader, sequence, { memoryBudgetMb = 160, onFrameDecoded = () => {} } = {}) {
    this.#loader = loader;
    this.#onFrameDecoded = onFrameDecoded;
    const windowFrames = Math.max(MIN_WINDOW_FRAMES, Math.floor((memoryBudgetMb * MEGABYTE) / sequence.decodedFrameBytes));
    this.#framesAhead = Math.round(windowFrames * SHARE_OF_WINDOW_AHEAD);
    this.#framesBehind = windowFrames - this.#framesAhead;
    this.totalFrames = sequence.frameCount;
  }

  /** How many frames the window holds (useful for checks). */
  get capacity() { return this.#framesAhead + this.#framesBehind; }

  /** The decoded bitmap at the index, or undefined. */
  get(frameIndex) {
    return this.#bitmaps.get(frameIndex);
  }

  /** The nearest decoded index within `maxDistance` frames, or -1. */
  nearestDecodedIndex(frameIndex, maxDistance) {
    if (this.#bitmaps.has(frameIndex)) return frameIndex;
    for (let distance = 1; distance <= maxDistance; distance += 1) {
      if (this.#bitmaps.has(frameIndex - distance)) return frameIndex - distance;
      if (this.#bitmaps.has(frameIndex + distance)) return frameIndex + distance;
    }
    return -1;
  }

  /** Moves the window around `centerIndex` and starts the missing decodes. */
  recenter(centerIndex) {
    if (this.#isDisposed || !this.#canDecodeOffThread) return;
    const isSmallMove = Math.abs(centerIndex - this.#lastCenterIndex) < RECENTER_STEP_FRAMES;
    if (isSmallMove) { this.#decodeMissingFrames(); return; }

    if (centerIndex !== this.#lastCenterIndex && Number.isFinite(this.#lastCenterIndex)) {
      this.#scrollDirection = centerIndex > this.#lastCenterIndex ? 1 : -1;
    }
    this.#lastCenterIndex = centerIndex;
    const framesForward = this.#scrollDirection > 0 ? this.#framesAhead : this.#framesBehind;
    const framesBackward = this.#scrollDirection > 0 ? this.#framesBehind : this.#framesAhead;
    this.#windowStart = Math.max(0, centerIndex - framesBackward);
    this.#windowEnd = Math.min(this.totalFrames - 1, centerIndex + framesForward);

    for (const [frameIndex, bitmap] of this.#bitmaps) {
      if (!this.#isInsideWindow(frameIndex)) { bitmap.close(); this.#bitmaps.delete(frameIndex); }
    }
    this.#decodeMissingFrames(centerIndex);
  }

  /** Frees all memory (film variant change or page closed). */
  dispose() {
    this.#isDisposed = true;
    for (const bitmap of this.#bitmaps.values()) bitmap.close();
    this.#bitmaps.clear();
  }

  // ------------------------------------------------------------------------------------------

  #isInsideWindow(frameIndex) {
    return frameIndex >= this.#windowStart && frameIndex <= this.#windowEnd;
  }

  /** Decodes from the centre outwards: what is needed now comes first. */
  #decodeMissingFrames(centerIndex = this.#lastCenterIndex) {
    const lastDistance = Math.max(centerIndex - this.#windowStart, this.#windowEnd - centerIndex);
    for (let distance = 0; distance <= lastDistance; distance += 1) {
      const forwardIndex = centerIndex + distance * this.#scrollDirection;
      const backwardIndex = centerIndex - distance * this.#scrollDirection;
      this.#decodeIfMissing(forwardIndex);
      if (distance > 0) this.#decodeIfMissing(backwardIndex);
    }
  }

  #decodeIfMissing(frameIndex) {
    if (!this.#isInsideWindow(frameIndex)) return;
    if (this.#bitmaps.has(frameIndex) || this.#decoding.has(frameIndex)) return;
    const image = this.#loader.getImage(frameIndex);
    if (!image) return;                        // not downloaded yet: we retry on the next pass
    this.#decoding.add(frameIndex);
    createImageBitmap(image)
      .then((bitmap) => {
        this.#decoding.delete(frameIndex);
        // Arrived late (window already moved or page closed): free it at once.
        if (this.#isDisposed || !this.#isInsideWindow(frameIndex)) { bitmap.close(); return; }
        this.#bitmaps.set(frameIndex, bitmap);
        this.#onFrameDecoded(frameIndex);
      })
      .catch(() => this.#decoding.delete(frameIndex));
  }
}
