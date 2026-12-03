// css-checks.mjs: colour parsing, WCAG contrast and CSS helpers used by cwb-hook.mjs.
// Pure functions, no file access: easy to test and reuse.

const MIN_CONTRAST_TEXT = 4.5;
const MIN_CONTRAST_LARGE = 3;
export const MAX_FINDINGS_PER_RULE = 5;

export function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

export function checkRuleContrast(styles, tokenValues) {
  const hits = [];
  for (const [, selector, body] of stripComments(styles).matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const foreground = readDeclaration(body, 'color');
    const background = readDeclaration(body, 'background-color') ?? readDeclaration(body, 'background');
    if (!foreground || !background) continue;
    const ratio = contrastRatio(resolveColor(foreground, tokenValues), resolveColor(background, tokenValues));
    if (ratio === null) continue;
    const isLarge = /font-size\s*:\s*(clamp|[3-9]\d?px|[2-9](\.\d+)?rem)/i.test(body);
    const minimum = isLarge ? MIN_CONTRAST_LARGE : MIN_CONTRAST_TEXT;
    if (ratio < minimum) hits.push(`${selector.trim().slice(0, 40)} ${ratio.toFixed(2)}:1 (minimum ${minimum}:1)`);
  }
  return limit(hits, (list) => `insufficient contrast between text and background: ${list}.`);
}

/** Foreground/background token pairs to check: text on the page background, and X-text / X-on on X. */
function tokenPairs(values, background) {
  const pairs = [];
  for (const name of Object.keys(values).filter((key) => key.startsWith('--color-'))) {
    if (background && /^--color-(text|foreground)(-|$)/.test(name)) pairs.push([name, '--color-background']);
    const base = name.match(/^(--color-.+)-(text|on)$/);
    if (base && values[base[1]]) pairs.push([name, base[1]]);
  }
  return pairs;
}

export function checkTokenPairs(values) {
  const background = values['--color-background'] ?? values['--color-bg'] ?? values['--color-surface'];
  const hits = [];
  for (const [foregroundName, backgroundName] of tokenPairs(values, background)) {
    const ratio = contrastRatio(resolveColor(`var(${foregroundName})`, values), resolveColor(values[backgroundName] ?? background, values));
    if (ratio !== null && ratio < MIN_CONTRAST_TEXT) hits.push(`${foregroundName} on ${backgroundName} ${ratio.toFixed(2)}:1`);
  }
  return limit(hits, (list) => `token pairs below 4.5:1 (normal text will not be readable): ${list}.`);
}

export function limit(hits, format) {
  if (!hits.length) return [];
  const shown = hits.slice(0, MAX_FINDINGS_PER_RULE).join('; ');
  const extra = hits.length > MAX_FINDINGS_PER_RULE ? ` (and ${hits.length - MAX_FINDINGS_PER_RULE} more)` : '';
  return [format(shown + extra)];
}

export function readDeclaration(body, property) {
  const match = body.match(new RegExp(`(?:^|;|\\s)${property}\\s*:\\s*([^;]+)`, 'i'));
  return match ? match[1].trim() : null;
}

export function resolveColor(value, tokenValues, depth = 0) {
  if (!value || depth > 8) return null;
  const reference = value.match(/^var\(\s*(--[\w-]+)\s*(?:,\s*([^)]+))?\)$/);
  if (reference) return resolveColor(tokenValues[reference[1]] ?? reference[2], tokenValues, depth + 1);
  return parseColor(value);
}

const NAMED_COLOURS = { white: [255, 255, 255], black: [0, 0, 0] };

function parseHex(value) {
  const hex = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})(?:[0-9a-f]{2})?$/i);
  if (!hex) return null;
  const digits = hex[1].length === 3 ? hex[1].split('').map((digit) => digit + digit).join('') : hex[1];
  return [0, 2, 4].map((index) => parseInt(digits.slice(index, index + 2), 16));
}

function parseRgb(value) {
  const rgb = value.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
  return rgb ? rgb.slice(1, 4).map(Number) : null;
}

function parseOklch(value) {
  const oklch = value.match(/^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?/i);
  if (!oklch) return null;
  const lightness = Number(oklch[1]) / (oklch[2] ? 100 : 1);
  return oklchToSrgb(lightness, Number(oklch[3]), Number(oklch[4]));
}

/** Returns [r, g, b] 0-255, or null for gradients, images and other colour spaces (left to Impeccable). */
export function parseColor(value) {
  for (const parse of [parseHex, parseRgb, parseOklch]) {
    const colour = parse(value);
    if (colour) return colour;
  }
  return NAMED_COLOURS[value.toLowerCase()] ?? null;
}

// OKLCH to sRGB (Björn Ottosson's OKLab matrices), clamped to the gamut.
function oklchToSrgb(l, c, hueDegrees) {
  const h = (hueDegrees * Math.PI) / 180;
  const a = c * Math.cos(h);
  const b = c * Math.sin(h);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
  return linear.map((channel) => {
    const v = Math.min(1, Math.max(0, channel));
    const encoded = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
    return Math.round(encoded * 255);
  });
}

function relativeLuminance([red, green, blue]) {
  const linear = [red, green, blue].map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

export function contrastRatio(foreground, background) {
  if (!foreground || !background) return null;
  const [lighter, darker] = [relativeLuminance(foreground), relativeLuminance(background)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}
