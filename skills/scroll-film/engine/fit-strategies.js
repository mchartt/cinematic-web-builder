// fit-strategies.js: how to fit a frame to the screen size.
//
// Strategy pattern: three interchangeable ways with the same shape. Each receives the source and
// canvas sizes and returns the rectangle to draw into.
//
//   cover     fills the whole screen, cropping the edges that overflow
//   contain   shows the whole frame, with bars at the sides if the proportions differ
//   adaptive  fills while the crop is modest; past the threshold it shows everything with bars
//
// Why "adaptive" is the default: a 16:9 film on a portrait phone, with "cover", shows only the
// central 26% of the image and magnifies every camera move. The threshold is on the share of
// image lost, not on a screen width: it works for every device.

export const DEFAULT_MAX_CROP_RATIO = 0.22;

function coverScale(source, target) {
  return Math.max(target.width / source.width, target.height / source.height);
}

function containScale(source, target) {
  return Math.min(target.width / source.width, target.height / source.height);
}

function centeredBox(source, target, scale) {
  const width = source.width * scale;
  const height = source.height * scale;
  return { x: (target.width - width) / 2, y: (target.height - height) / 2, width, height };
}

/** Share of the image that "cover" would crop (0 = none, 0.74 = three quarters lost). */
export function coverCropRatio(source, target) {
  const scale = coverScale(source, target);
  const visibleShare = Math.min(target.width / (source.width * scale), target.height / (source.height * scale));
  return 1 - visibleShare;
}

export const FIT_STRATEGIES = Object.freeze({
  cover: () => (source, target) => centeredBox(source, target, coverScale(source, target)),
  contain: () => (source, target) => centeredBox(source, target, containScale(source, target)),
  adaptive: ({ maxCropRatio = DEFAULT_MAX_CROP_RATIO } = {}) => (source, target) => {
    const scale = coverCropRatio(source, target) > maxCropRatio ? containScale(source, target) : coverScale(source, target);
    return centeredBox(source, target, scale);
  },
});

/** Creates the strategy from its name ("cover", "contain", "adaptive"). */
export function createFitStrategy(name = 'adaptive', options = {}) {
  const factory = FIT_STRATEGIES[name];
  if (!factory) throw new Error(`Unknown fit strategy: ${name}. Use: ${Object.keys(FIT_STRATEGIES).join(', ')}`);
  return factory(options);
}
