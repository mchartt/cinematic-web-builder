// film-renderer.js: draws a source (bitmap or image) on the full-screen canvas.
// It knows nothing about frames, scroll or loading: it receives "what to draw" and draws it well.
//
// Pixel density: on Retina screens the browser would like a canvas twice as large. But a frame
// 1280 px wide drawn into a 2880 px canvas gets enlarged and looks grainy, and the larger canvas
// costs more on every draw. We keep a ceiling (default 1): sharpness comes from a source that
// matches the canvas, not from a larger canvas.

const DEFAULT_MAX_DEVICE_PIXEL_RATIO = 1;

export class FilmRenderer {
  #canvas;
  #context;
  #fitStrategy;
  #maxDevicePixelRatio;
  #backgroundColor;

  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{ fitStrategy: Function, maxDevicePixelRatio?: number, backgroundColor?: string }} options
   */
  constructor(canvas, { fitStrategy, maxDevicePixelRatio = DEFAULT_MAX_DEVICE_PIXEL_RATIO, backgroundColor = '#000' }) {
    this.#canvas = canvas;
    this.#context = canvas.getContext('2d', { alpha: false });
    this.#fitStrategy = fitStrategy;
    this.#maxDevicePixelRatio = maxDevicePixelRatio;
    this.#backgroundColor = backgroundColor;
    this.resize();
  }

  get canvas() { return this.#canvas; }

  setBackgroundColor(color) {
    if (color) this.#backgroundColor = color;
  }

  /** Aligns the canvas internal resolution with its size on screen. */
  resize() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, this.#maxDevicePixelRatio);
    const width = Math.max(1, Math.round(this.#canvas.clientWidth * pixelRatio));
    const height = Math.max(1, Math.round(this.#canvas.clientHeight * pixelRatio));
    if (this.#canvas.width !== width || this.#canvas.height !== height) {
      this.#canvas.width = width;
      this.#canvas.height = height;
      return true;
    }
    return false;
  }

  /** Draws the source, fitting it with the chosen strategy. */
  draw(source) {
    const sourceSize = { width: source.width || source.naturalWidth, height: source.height || source.naturalHeight };
    if (!sourceSize.width || !sourceSize.height) return;
    const targetSize = { width: this.#canvas.width, height: this.#canvas.height };
    const box = this.#fitStrategy(sourceSize, targetSize);
    const leavesUncoveredArea = box.x > 0 || box.y > 0;
    if (leavesUncoveredArea) {
      this.#context.fillStyle = this.#backgroundColor;
      this.#context.fillRect(0, 0, targetSize.width, targetSize.height);
    }
    this.#context.drawImage(source, box.x, box.y, box.width, box.height);
  }
}
