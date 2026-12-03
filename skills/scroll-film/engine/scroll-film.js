// scroll-film.js: the engine's entry point. One function, createScrollFilm(), that
// receives a readable configuration and assembles all the pieces.
//
// Facade pattern: whoever builds the page does not need to know the loader, the decode window,
// the renderer and the observers; they call createScrollFilm({...}) and that is all.
// Mediator pattern: this module is the only one that knows all the pieces and coordinates them
// with a single draw loop. The pieces do not know each other, so they can be replaced one at a time.
//
// The draw loop (once per screen frame):
//   1. reads the scroll progress (ScrollProgressTracker notifies the observers)
//   2. the playhead moves towards the progress (smoothly, or in steps with reduced motion)
//   3. the decode window moves around the frame to show
//   4. the best available source is chosen and drawn only if it changed
//   5. the adaptive header samples the colour at the top

import { FrameSequence } from './frame-sequence.js';
import { FrameLoader, LOADER_STATES } from './frame-loader.js';
import { DecodedFrameWindow } from './decoded-frame-window.js';
import { createFitStrategy, DEFAULT_MAX_CROP_RATIO } from './fit-strategies.js';
import { FilmRenderer } from './film-renderer.js';
import { SmoothedPlayhead, SteppedPlayhead, evenlySpacedStops } from './playheads.js';
import { ScrollProgressTracker } from './scroll-progress-tracker.js';
import { StoryBeats, ChapterIndicator, AdaptiveHeader, SeamFade } from './overlays.js';
import { announceDevContract, readJumpTarget, markReady } from './dev-contract.js';

const DEFAULT_OPTIONS = Object.freeze({
  fit: 'adaptive',
  maxCropRatio: DEFAULT_MAX_CROP_RATIO,
  maxDevicePixelRatio: 1,
  smoothingFactor: 0.14,
  mobileMediaQuery: '(max-width: 768px) and (orientation: portrait)',
  memoryBudgetMb: { desktop: 160, mobile: 96 },
  maxConcurrentRequests: 8,
  initialRunFrames: 24,
  reducedMotionStops: 5,
  nearbyBitmapTolerance: 4,     // frames of distance accepted to avoid a synchronous decode
  readyTimeoutMs: 4000,
});

const PRIORITIZE_AGAIN_AFTER_FRAMES = 12;

/**
 * @param {object} options
 * @param {HTMLElement} options.section          the tall film section (e.g. height: 850vh)
 * @param {HTMLCanvasElement} options.canvas     the canvas inside the sticky stage
 * @param {string} options.filmInfoUrl           film.json of the desktop variant
 * @param {string} [options.mobileFilmInfoUrl]   film.json of the vertical variant (optional)
 * @param {Iterable<HTMLElement>} [options.beats]          overlaid texts with data-beat-*
 * @param {HTMLElement} [options.header]                   header to adapt to the film colour
 * @param {{labelElement?:HTMLElement, barElement?:HTMLElement, chapters:{title:string,startsAt:number}[]}} [options.chapterIndicator]
 * @param {(snapshot:object) => void} [options.onLoadingProgress]  for a visible loading bar
 * @returns {Promise<{ destroy:Function, readonly progress:number, readonly loadingState:string, readonly variant:string }>}
 */
export async function createScrollFilm(options) {
  const settings = { ...DEFAULT_OPTIONS, ...options,
    memoryBudgetMb: { ...DEFAULT_OPTIONS.memoryBudgetMb, ...(options.memoryBudgetMb ?? {}) } };
  if (!settings.section || !settings.canvas || !settings.filmInfoUrl) {
    throw new Error('createScrollFilm: section, canvas and filmInfoUrl are required');
  }

  announceDevContract();
  const jumpTarget = readJumpTarget();
  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobileQuery = settings.mobileFilmInfoUrl ? window.matchMedia(settings.mobileMediaQuery) : null;

  // --- the pieces ----------------------------------------------------------------------------
  const tracker = new ScrollProgressTracker(settings.section);
  const renderer = new FilmRenderer(settings.canvas, {
    fitStrategy: createFitStrategy(settings.fit, { maxCropRatio: settings.maxCropRatio }),
    maxDevicePixelRatio: settings.maxDevicePixelRatio,
  });
  const chapterStops = settings.chapterIndicator?.chapters?.map((chapter) => chapter.startsAt);
  const playhead = isReducedMotion
    ? new SteppedPlayhead({ stopPositions: chapterStops?.length ? chapterStops : evenlySpacedStops(settings.reducedMotionStops) })
    : new SmoothedPlayhead({ smoothingFactor: settings.smoothingFactor });

  const seamFade = new SeamFade(settings.section);
  tracker.subscribe((progress) => seamFade.update(progress));
  if (settings.beats) {
    const storyBeats = new StoryBeats(settings.beats, { isReducedMotion });
    tracker.subscribe((progress) => storyBeats.update(progress));
  }
  if (settings.chapterIndicator) {
    const chapterIndicator = new ChapterIndicator(settings.chapterIndicator);
    tracker.subscribe((progress) => chapterIndicator.update(progress));
  }
  const adaptiveHeader = settings.header ? new AdaptiveHeader(settings.header, settings.canvas) : null;

  // --- draw state ------------------------------------------------------------------------------
  const drawState = { sourceIndex: -1, sourceIsBitmap: false, needsRedraw: true, lastPrioritizedIndex: -Infinity };
  let activeFilm = null;
  let animationFrameId = 0;
  let isDestroyed = false;

  function pickFilmInfoUrl() {
    return mobileQuery?.matches ? settings.mobileFilmInfoUrl : settings.filmInfoUrl;
  }

  async function loadFilm(filmInfoUrl) {
    const sequence = await FrameSequence.load(filmInfoUrl);
    const loader = new FrameLoader(sequence, {
      maxConcurrentRequests: settings.maxConcurrentRequests,
      initialRunFrames: settings.initialRunFrames,
    });
    const decodedWindow = new DecodedFrameWindow(loader, sequence, {
      memoryBudgetMb: settings.memoryBudgetMb[sequence.variant] ?? settings.memoryBudgetMb.desktop,
    });
    const unsubscribeProgress = settings.onLoadingProgress ? loader.subscribe(settings.onLoadingProgress) : () => {};
    seamFade.setSeamColor(sequence.seamColor);
    renderer.setBackgroundColor(sequence.seamColor);
    loader.start();
    return { sequence, loader, decodedWindow, unsubscribeProgress };
  }

  function disposeFilm(film) {
    film.unsubscribeProgress();
    film.decodedWindow.dispose();
    film.loader.dispose();
  }

  function frameIndexForPosition(filmPosition) {
    return Math.round(filmPosition * (activeFilm.sequence.frameCount - 1));
  }

  /** The best source available now for the frame, in order of preference. */
  function chooseSource(frameIndex) {
    const { loader, decodedWindow } = activeFilm;
    const exactBitmap = decodedWindow.get(frameIndex);
    if (exactBitmap) return { source: exactBitmap, sourceIndex: frameIndex, isBitmap: true };
    // A frame already decoded a few steps away avoids a synchronous decode (the "jank").
    const nearbyIndex = decodedWindow.nearestDecodedIndex(frameIndex, settings.nearbyBitmapTolerance);
    if (nearbyIndex >= 0) return { source: decodedWindow.get(nearbyIndex), sourceIndex: nearbyIndex, isBitmap: true };
    const nearestLoadedIndex = loader.nearestLoadedIndex(frameIndex);
    if (nearestLoadedIndex >= 0) return { source: loader.getImage(nearestLoadedIndex), sourceIndex: nearestLoadedIndex, isBitmap: false };
    return null;
  }

  function drawFrame(frameIndex) {
    const choice = chooseSource(frameIndex);
    if (!choice) return;
    const isSameAsDrawn = choice.sourceIndex === drawState.sourceIndex && choice.isBitmap === drawState.sourceIsBitmap;
    if (isSameAsDrawn && !drawState.needsRedraw) return;
    renderer.draw(choice.source);
    drawState.sourceIndex = choice.sourceIndex;
    drawState.sourceIsBitmap = choice.isBitmap;
    drawState.needsRedraw = false;
  }

  function prioritizeIfMissing(frameIndex) {
    if (activeFilm.loader.getImage(frameIndex)) return;
    if (Math.abs(frameIndex - drawState.lastPrioritizedIndex) < PRIORITIZE_AGAIN_AFTER_FRAMES) return;
    drawState.lastPrioritizedIndex = frameIndex;
    activeFilm.loader.prioritize(frameIndex);
  }

  function renderCurrentPosition(now = performance.now()) {
    const progress = tracker.update();
    playhead.setTarget(progress);
    playhead.step();
    const frameIndex = frameIndexForPosition(playhead.position);
    activeFilm.decodedWindow.recenter(frameIndex);
    prioritizeIfMissing(frameIndex);
    drawFrame(frameIndex);
    adaptiveHeader?.update(progress, now);
  }

  function tick(now) {
    if (isDestroyed) return;
    renderCurrentPosition(now);
    animationFrameId = requestAnimationFrame(tick);
  }

  /** Waits (at most timeoutMs) for the frame to be decoded, so the first image is sharp. */
  function waitForDecodedFrame(frameIndex, timeoutMs) {
    return new Promise((resolve) => {
      const deadline = performance.now() + timeoutMs;
      const check = () => {
        activeFilm.decodedWindow.recenter(frameIndex);
        if (activeFilm.decodedWindow.get(frameIndex) || performance.now() > deadline) resolve();
        else requestAnimationFrame(check);
      };
      check();
    });
  }

  async function switchVariantIfNeeded() {
    const wantedUrl = pickFilmInfoUrl();
    if (!activeFilm || new URL(wantedUrl, document.baseURI).href === new URL(activeFilm.filmInfoUrl, document.baseURI).href) return;
    const previousFilm = activeFilm;
    const nextFilm = await loadFilm(wantedUrl);
    nextFilm.filmInfoUrl = wantedUrl;
    await nextFilm.loader.whenInitialRunLoaded();
    if (isDestroyed) { disposeFilm(nextFilm); return; }
    activeFilm = nextFilm;
    disposeFilm(previousFilm);          // frees the old set's bitmaps: otherwise memory leaks on every rotation
    drawState.sourceIndex = -1;
    drawState.needsRedraw = true;
  }

  // --- start ---------------------------------------------------------------------------------
  const initialUrl = pickFilmInfoUrl();
  activeFilm = await loadFilm(initialUrl);
  activeFilm.filmInfoUrl = initialUrl;

  if (jumpTarget !== null) {
    window.scrollTo(0, jumpTarget);
    await activeFilm.loader.whenFullyLoaded();
    tracker.update();
    playhead.jumpTo(tracker.progress);
    await waitForDecodedFrame(frameIndexForPosition(playhead.position), settings.readyTimeoutMs);
  } else {
    await activeFilm.loader.whenInitialRunLoaded();
    tracker.update();
    playhead.jumpTo(tracker.progress);  // whoever reloads mid-page does not see the film "rewind"
    await waitForDecodedFrame(frameIndexForPosition(playhead.position), settings.readyTimeoutMs);
  }
  renderCurrentPosition();
  tracker.notifyAll();
  markReady();
  animationFrameId = requestAnimationFrame(tick);

  const handleResize = () => { if (renderer.resize()) drawState.needsRedraw = true; };
  window.addEventListener('resize', handleResize);
  mobileQuery?.addEventListener('change', switchVariantIfNeeded);

  return {
    destroy() {
      isDestroyed = true;
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      mobileQuery?.removeEventListener('change', switchVariantIfNeeded);
      disposeFilm(activeFilm);
    },
    get progress() { return tracker.progress; },
    get loadingState() { return activeFilm?.loader.state ?? LOADER_STATES.IDLE; },
    get variant() { return activeFilm?.sequence.variant; },
  };
}
