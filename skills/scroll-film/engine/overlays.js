// overlays.js: the elements that sit ABOVE the film and react to progress.
// Each is an observer (Observer pattern) of ScrollProgressTracker: it receives the progress and
// updates itself. None knows the others. To add a new reactive element, write a new class with
// an update(progress) method and subscribe it: nothing else changes.
//
//   StoryBeats        the overlaid texts that appear and disappear (the "beats")
//   ChapterIndicator  chapter label and progress bar
//   AdaptiveHeader    the header that changes colour when the film below is light or dark
//   SeamFade          the final fade towards the colour of the next section

// ---------------------------------------------------------------------------------------------
// Beats: overlaid texts
// ---------------------------------------------------------------------------------------------

const HOLDS_UNTIL_END = 1.5;     // data-beat-out greater than this: the text stays until the end

/**
 * Opacity of a beat at a given position: rises from `fadeInStart` to `peak`, falls until `fadeOutEnd`.
 * @param {{ fadeInStart:number, peak:number, fadeOutEnd:number }} beat
 * @param {number} progress
 */
export function beatOpacity({ fadeInStart, peak, fadeOutEnd }, progress) {
  if (progress < fadeInStart || progress > fadeOutEnd) return 0;
  if (progress < peak) return (progress - fadeInStart) / Math.max(1e-4, peak - fadeInStart);
  if (fadeOutEnd > HOLDS_UNTIL_END) return 1;
  return 1 - (progress - peak) / Math.max(1e-4, fadeOutEnd - peak);
}

export class StoryBeats {
  #beats;
  #liftPixels;

  /**
   * Each element declares its window with data attributes:
   *   <div class="beat" data-beat-in="0.16" data-beat-peak="0.23" data-beat-out="0.31">...</div>
   * The opening beat must be visible at scroll 0: data-beat-in="-0.1" data-beat-peak="0".
   */
  constructor(elements, { liftPixels = 24, isReducedMotion = false } = {}) {
    this.#liftPixels = isReducedMotion ? 0 : liftPixels;
    this.#beats = [...elements].map((element) => ({
      element,
      fadeInStart: Number(element.dataset.beatIn),
      peak: Number(element.dataset.beatPeak),
      fadeOutEnd: Number(element.dataset.beatOut),
    }));
    for (const beat of this.#beats) {
      if ([beat.fadeInStart, beat.peak, beat.fadeOutEnd].some(Number.isNaN)) {
        console.warn('Beat without valid data-beat-in/peak/out:', beat.element);
      }
    }
  }

  update(progress) {
    for (const beat of this.#beats) {
      const opacity = beatOpacity(beat, progress);
      beat.element.style.opacity = opacity.toFixed(3);
      beat.element.style.transform = `translateY(${((1 - opacity) * this.#liftPixels).toFixed(1)}px)`;
      beat.element.style.visibility = opacity > 0 ? 'visible' : 'hidden';
      beat.element.toggleAttribute('aria-hidden', opacity === 0);
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Chapter indicator
// ---------------------------------------------------------------------------------------------

export class ChapterIndicator {
  #labelElement;
  #barElement;
  #chapters;
  #currentChapterIndex = -1;

  /** @param {{ labelElement?: HTMLElement, barElement?: HTMLElement, chapters: {title:string, startsAt:number}[] }} options */
  constructor({ labelElement, barElement, chapters }) {
    this.#labelElement = labelElement;
    this.#barElement = barElement;
    this.#chapters = [...chapters].sort((first, second) => first.startsAt - second.startsAt);
  }

  update(progress) {
    let chapterIndex = 0;
    this.#chapters.forEach((chapter, index) => { if (progress >= chapter.startsAt) chapterIndex = index; });
    if (chapterIndex !== this.#currentChapterIndex && this.#labelElement) {
      this.#currentChapterIndex = chapterIndex;
      this.#labelElement.textContent = this.#chapters[chapterIndex]?.title ?? '';
    }
    if (this.#barElement) this.#barElement.style.transform = `scaleX(${progress.toFixed(4)})`;
  }
}

// ---------------------------------------------------------------------------------------------
// Adaptive header
// ---------------------------------------------------------------------------------------------

const DEFAULT_SAMPLE_INTERVAL_MS = 180;
const DEFAULT_LIGHT_LUMINANCE_THRESHOLD = 138;   // out of 255: above it, the top of the film is "light"
const SAMPLE_STRIP_HEIGHT_RATIO = 0.12;
const SAMPLE_WIDTH = 16;
const SAMPLE_HEIGHT = 4;

export class AdaptiveHeader {
  #header;
  #canvas;
  #lightClassName;
  #luminanceThreshold;
  #sampleIntervalMs;
  #lastSampleTime = 0;
  #sampleContext;
  #isDisabled = false;

  constructor(header, canvas, {
    lightClassName = 'site-header--on-light',
    luminanceThreshold = DEFAULT_LIGHT_LUMINANCE_THRESHOLD,
    sampleIntervalMs = DEFAULT_SAMPLE_INTERVAL_MS,
  } = {}) {
    this.#header = header;
    this.#canvas = canvas;
    this.#lightClassName = lightClassName;
    this.#luminanceThreshold = luminanceThreshold;
    this.#sampleIntervalMs = sampleIntervalMs;
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = SAMPLE_WIDTH;
    sampleCanvas.height = SAMPLE_HEIGHT;
    this.#sampleContext = sampleCanvas.getContext('2d', { willReadFrequently: true });
  }

  /** Samples the top strip of the film (not on every draw: every ~180 ms is enough). */
  update(_progress, now = performance.now()) {
    if (this.#isDisabled || now - this.#lastSampleTime < this.#sampleIntervalMs) return;
    this.#lastSampleTime = now;
    try {
      const stripHeight = Math.max(1, Math.round(this.#canvas.height * SAMPLE_STRIP_HEIGHT_RATIO));
      this.#sampleContext.drawImage(this.#canvas, 0, 0, this.#canvas.width, stripHeight, 0, 0, SAMPLE_WIDTH, SAMPLE_HEIGHT);
      const pixels = this.#sampleContext.getImageData(0, 0, SAMPLE_WIDTH, SAMPLE_HEIGHT).data;
      let luminanceSum = 0;
      for (let offset = 0; offset < pixels.length; offset += 4) {
        luminanceSum += 0.2126 * pixels[offset] + 0.7152 * pixels[offset + 1] + 0.0722 * pixels[offset + 2];
      }
      const averageLuminance = luminanceSum / (pixels.length / 4);
      this.#header.classList.toggle(this.#lightClassName, averageLuminance > this.#luminanceThreshold);
    } catch {
      // Frames from another domain without CORS permission: the canvas cannot be read.
      // The header keeps its default style (which must be readable everywhere).
      this.#isDisabled = true;
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Seam fade towards the content
// ---------------------------------------------------------------------------------------------

const DEFAULT_FADE_STARTS_AT = 0.92;

export class SeamFade {
  #section;
  #fadeStartsAt;

  /**
   * Writes two CSS variables on the film section, free for the styles to use:
   *   --film-progress   0 to 1
   *   --film-seam-fade  0 to 1 in the last moments of the film (for fades, grain, vignetting)
   * and on the page ROOT --film-seam-color, the colour sampled by assemble-film.py.
   * On the root because the section after the film is a "sibling" of the film section, not a
   * "child": CSS variables inherit only towards children (a defect found by looking at screenshots).
   */
  constructor(section, { fadeStartsAt = DEFAULT_FADE_STARTS_AT, seamColor = null } = {}) {
    this.#section = section;
    this.#fadeStartsAt = fadeStartsAt;
    this.setSeamColor(seamColor);
  }

  setSeamColor(seamColor) {
    if (seamColor) document.documentElement.style.setProperty('--film-seam-color', seamColor);
  }

  update(progress) {
    const fade = Math.min(1, Math.max(0, (progress - this.#fadeStartsAt) / (1 - this.#fadeStartsAt)));
    this.#section.style.setProperty('--film-progress', progress.toFixed(4));
    this.#section.style.setProperty('--film-seam-fade', fade.toFixed(4));
  }
}
