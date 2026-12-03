// index.js: what the engine offers to the outside. Whoever builds the site imports from here.
//
//   import { createScrollFilm, shouldSkipSmoothScroll } from './engine/index.js';
//
// Each piece is also exported on its own, for whoever wants to replace or extend one
// (for example a new fit strategy or a new overlay element).

export { createScrollFilm } from './scroll-film.js';
export { shouldSkipSmoothScroll } from './dev-contract.js';
export { FrameSequence } from './frame-sequence.js';
export { FrameLoader, LOADER_STATES } from './frame-loader.js';
export { DecodedFrameWindow } from './decoded-frame-window.js';
export { FIT_STRATEGIES, createFitStrategy, coverCropRatio } from './fit-strategies.js';
export { FilmRenderer } from './film-renderer.js';
export { SmoothedPlayhead, SteppedPlayhead, evenlySpacedStops } from './playheads.js';
export { ScrollProgressTracker } from './scroll-progress-tracker.js';
export { StoryBeats, ChapterIndicator, AdaptiveHeader, SeamFade, beatOpacity } from './overlays.js';
