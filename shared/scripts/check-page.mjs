#!/usr/bin/env node
// check-page.mjs: automatic checks of a page in a real headless Chrome.
// Mechanical work: no model involved.
//
// Usage:
//   node check-page.mjs photos <url> <output.png> [--width 1440] [--height 900] [--position 0.35]
//        --position: number between 0 and 1 = fraction of the page; number > 1 = pixels from the top.
//   node check-page.mjs jank <url> [--threshold-ms 50]
//        Scrolls with a simulated wheel and measures the time between draws.
//   node check-page.mjs checks <url> [--widths 1440,390] [--report report.json]
//        Console errors, broken resources and images, horizontal overflow, structure
//        (lang, title, description, one h1, alt) and automated accessibility (axe-core).
// v2 Italian names still work: foto, scatti, controlli, --larghezza, --altezza, --posizione,
// --soglia-ms, --larghezze, --rapporto.
//
// Development contract (optional, mandatory for scroll-film sites): if the page defines
// window.__ready, the script waits until it is true before shooting or measuring, and uses
// ?jump=<pixels> to land the page already scrolled and settled.
//
// One-time setup: in this script's folder, `npm install`.
// Exit codes: 0 = all good, 1 = problems, 2 = warnings only, 3 = wrong usage or no browser.

import { createRequire } from 'node:module';
import fs from 'node:fs';
import { findChromeExecutable } from './find-chrome.mjs';

const require = createRequire(import.meta.url);

const PAGE_LOAD_TIMEOUT_MS = 60_000;
const READY_TIMEOUT_MS = 90_000;
const SETTLE_AFTER_READY_MS = 1_200;      // time for damped animations and entrances to settle
const DEFAULT_JANK_THRESHOLD_MS = 50;     // over 50 ms between two draws the stutter is visible
const WARMUP_FRAMES_IGNORED = 5;
const WHEEL_STEP_PIXELS = 120;
const WHEEL_STEP_INTERVAL_MS = 16;
const MAX_WHEEL_STEPS = 2_000;
const SCROLL_IDLE_STOP_MS = 1_500;

// ---------------------------------------------------------------------------------------------
// Browser setup
// ---------------------------------------------------------------------------------------------

function loadPuppeteer() {
  try {
    return require('puppeteer-core');
  } catch {
    console.error('puppeteer-core is missing. In this script\'s folder run once: npm install');
    process.exit(3);
  }
}

async function launchBrowser() {
  const puppeteer = loadPuppeteer();
  let executablePath;
  try {
    executablePath = findChromeExecutable();
  } catch (error) {
    console.error(error.message);
    process.exit(3);
  }
  // Chrome refuses to start as root without this option (happens in containers).
  const isRootUser = typeof process.getuid === 'function' && process.getuid() === 0;
  const needsNoSandbox = isRootUser || process.env.CHROME_NO_SANDBOX === '1';
  return puppeteer.launch({
    executablePath,
    headless: true,
    args: ['--hide-scrollbars', ...(needsNoSandbox ? ['--no-sandbox'] : [])],
  });
}

function withJumpParameter(url, scrollY) {
  const parsedUrl = new URL(url);
  parsedUrl.searchParams.set('jump', String(Math.round(scrollY)));
  return parsedUrl.toString();
}

/** Opens the page and, if it follows the development contract, waits until it is really ready. */
async function openPage(browser, url, viewport) {
  const page = await browser.newPage();
  await page.setViewport({ ...viewport, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: 'load', timeout: PAGE_LOAD_TIMEOUT_MS });
  const followsDevContract = await page.evaluate(() => typeof window.__ready !== 'undefined');
  if (followsDevContract) {
    try {
      await page.waitForFunction('window.__ready === true', { timeout: READY_TIMEOUT_MS });
    } catch {
      throw new Error('window.__ready never became true: the page is not ready, nothing shot or measured.');
    }
  }
  return { page, followsDevContract };
}

async function readScrollableHeight(page) {
  return page.evaluate(() => Math.max(0,
    (document.scrollingElement || document.documentElement).scrollHeight - window.innerHeight));
}

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

// v2 (Italian) option names map to v3 names.
const OPTION_ALIASES = { larghezza: 'width', altezza: 'height', posizione: 'position', 'soglia-ms': 'threshold-ms', larghezze: 'widths', rapporto: 'report' };

function parseOptions(argumentList) {
  const options = {};
  for (let index = 0; index < argumentList.length; index += 1) {
    if (argumentList[index].startsWith('--')) {
      const name = argumentList[index].slice(2);
      options[OPTION_ALIASES[name] ?? name] = argumentList[index + 1];
    }
  }
  return options;
}

// ---------------------------------------------------------------------------------------------
// photos
// ---------------------------------------------------------------------------------------------

async function takeScreenshot(url, outputPath, options) {
  const viewport = { width: Number(options.width) || 1440, height: Number(options.height) || 900 };
  const requestedPosition = Number(options.position ?? 0);
  const browser = await launchBrowser();
  try {
    let { page, followsDevContract } = await openPage(browser, url, viewport);
    const scrollableHeight = await readScrollableHeight(page);
    const targetScrollY = requestedPosition <= 1 ? requestedPosition * scrollableHeight : requestedPosition;

    if (targetScrollY > 0 && followsDevContract) {
      await page.close();
      ({ page } = await openPage(browser, withJumpParameter(url, targetScrollY), viewport));
    } else if (targetScrollY > 0) {
      await page.evaluate((scrollY) => window.scrollTo(0, scrollY), targetScrollY);
    }
    await wait(SETTLE_AFTER_READY_MS);
    await page.screenshot({ path: outputPath });

    const diagnostics = await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      return {
        viewportWidth: window.innerWidth,
        scrollY: Math.round(window.scrollY),
        canvas: canvas ? `${canvas.width}x${canvas.height}` : 'none',
        horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      };
    });
    console.log(`Screenshot saved: ${outputPath}`);
    console.log(`  window width ${diagnostics.viewportWidth}px, scroll ${diagnostics.scrollY}px, canvas ${diagnostics.canvas}`);
    if (diagnostics.viewportWidth === 0) console.log('  WARNING: window 0 px wide: the page did not mount, it is not "black".');
    if (diagnostics.horizontalOverflow) {
      console.log('  WARNING: the page overflows horizontally (it scrolls sideways).');
      return 2;
    }
    return 0;
  } finally {
    await browser.close().catch(() => {});
  }
}

// ---------------------------------------------------------------------------------------------
// jank
// ---------------------------------------------------------------------------------------------

async function measureJank(url, options) {
  const thresholdMs = Number(options['threshold-ms']) || DEFAULT_JANK_THRESHOLD_MS;
  const viewport = { width: 1440, height: 900 };
  const browser = await launchBrowser();
  try {
    // With the development contract, ?jump=0 sets __ready only once the film is fully loaded:
    // so we measure scrolling, not the initial load.
    const probe = await openPage(browser, url, viewport);
    const urlToMeasure = probe.followsDevContract ? withJumpParameter(url, 0) : url;
    await probe.page.close();
    const { page } = await openPage(browser, urlToMeasure, viewport);
    await wait(SETTLE_AFTER_READY_MS);

    await page.evaluate(() => {
      window.__frameDeltas = [];
      let previousTimestamp = performance.now();
      const recordFrame = (timestamp) => {
        window.__frameDeltas.push(timestamp - previousTimestamp);
        previousTimestamp = timestamp;
        if (!window.__stopRecording) requestAnimationFrame(recordFrame);
      };
      requestAnimationFrame(recordFrame);
    });

    await page.mouse.move(viewport.width / 2, viewport.height / 2);
    const scrollableHeight = await readScrollableHeight(page);
    let lastScrollY = -1;
    let lastMovementTime = Date.now();
    for (let step = 0; step < MAX_WHEEL_STEPS; step += 1) {
      await page.mouse.wheel({ deltaY: WHEEL_STEP_PIXELS });
      await wait(WHEEL_STEP_INTERVAL_MS);
      const currentScrollY = await page.evaluate(() => window.scrollY);
      if (currentScrollY !== lastScrollY) { lastScrollY = currentScrollY; lastMovementTime = Date.now(); }
      const reachedBottom = currentScrollY >= scrollableHeight - 2;
      const stoppedMoving = Date.now() - lastMovementTime > SCROLL_IDLE_STOP_MS;
      if (reachedBottom || stoppedMoving) break;
    }

    const frameDeltas = await page.evaluate(() => { window.__stopRecording = true; return window.__frameDeltas; });
    const measured = frameDeltas.slice(WARMUP_FRAMES_IGNORED).sort((a, b) => a - b);
    if (measured.length < 10) { console.log('Too few frames measured: does the page scroll?'); return 1; }
    const percentile = (fraction) => measured[Math.min(measured.length - 1, Math.floor(measured.length * fraction))];
    const statistics = {
      framesMeasured: measured.length,
      scrolledPixels: lastScrollY,
      averageMs: Number((measured.reduce((sum, value) => sum + value, 0) / measured.length).toFixed(1)),
      p95Ms: Number(percentile(0.95).toFixed(1)),
      maxMs: Number(measured[measured.length - 1].toFixed(1)),
      framesOverThreshold: measured.filter((value) => value > thresholdMs).length,
    };
    console.log(JSON.stringify(statistics));
    console.log('Judge the 95th percentile and the maximum, never the average: the average hides spikes.');
    if (statistics.maxMs < thresholdMs) { console.log(`PASS: no draw over ${thresholdMs} ms.`); return 0; }
    console.log(`JANK: ${statistics.framesOverThreshold} draws over ${thresholdMs} ms. ` +
      'Check the decoded-frame window, frame resolution and DPR.');
    return 1;
  } finally {
    await browser.close().catch(() => {});
  }
}

// ---------------------------------------------------------------------------------------------
// checks (chain: each adds problems, none stops the others)
// ---------------------------------------------------------------------------------------------

async function scrollThroughPage(page) {
  // Scrolls to the bottom and back, so lazily loaded images are requested.
  await page.evaluate(async () => {
    const step = Math.max(200, Math.floor(window.innerHeight * 0.8));
    const bottom = (document.scrollingElement || document.documentElement).scrollHeight;
    for (let scrollY = 0; scrollY <= bottom; scrollY += step) {
      window.scrollTo(0, scrollY);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    window.scrollTo(0, 0);
  });
  await wait(500);
}

const PAGE_CHECKS = [
  {
    name: 'structure',
    async run(page) {
      return page.evaluate(() => {
        const problems = [];
        const htmlLanguage = document.documentElement.getAttribute('lang');
        if (!htmlLanguage) problems.push({ severity: 'error', message: 'Page language missing (<html lang="en">): screen readers use the wrong pronunciation.' });
        if (!document.title.trim()) problems.push({ severity: 'error', message: 'Page title missing (<title>): needed by search engines and browser tabs.' });
        const description = document.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';
        if (!description.trim()) problems.push({ severity: 'warning', message: 'Search description missing (<meta name="description">).' });
        const headingCount = document.querySelectorAll('h1').length;
        if (headingCount !== 1) problems.push({ severity: 'warning', message: `There are ${headingCount} main headings (h1): exactly one is needed.` });
        const imagesWithoutAlt = [...document.querySelectorAll('img:not([alt])')].map((image) => image.currentSrc || image.src);
        if (imagesWithoutAlt.length) problems.push({ severity: 'error', message: `${imagesWithoutAlt.length} images without alt text. Example: ${imagesWithoutAlt[0]}` });
        const emptyLinks = [...document.querySelectorAll('a')].filter((link) => !link.getAttribute('href') || link.getAttribute('href') === '#');
        if (emptyLinks.length) problems.push({ severity: 'warning', message: `${emptyLinks.length} links without destination (empty href or "#").` });
        if (!document.querySelector('meta[name="viewport"]')) problems.push({ severity: 'error', message: 'Meta viewport missing: on phones the page appears shrunk.' });
        return problems;
      });
    },
  },
  {
    name: 'layout',
    async run(page) {
      return page.evaluate(() => {
        const problems = [];
        if (document.documentElement.scrollWidth > window.innerWidth + 1) {
          const widestElement = [...document.querySelectorAll('body *')]
            .filter((element) => element.getBoundingClientRect().right > window.innerWidth + 1)
            .map((element) => element.tagName.toLowerCase() + (element.className && typeof element.className === 'string' ? '.' + element.className.split(' ')[0] : ''))[0];
          problems.push({ severity: 'error', message: `The page overflows horizontally (it scrolls sideways). First element sticking out: ${widestElement ?? 'unidentified'}.` });
        }
        const brokenImages = [...document.images].filter((image) => image.complete && image.naturalWidth === 0 && image.src);
        if (brokenImages.length) problems.push({ severity: 'error', message: `${brokenImages.length} broken images. Example: ${brokenImages[0].src}` });
        return problems;
      });
    },
  },
  {
    name: 'accessibility',
    async run(page) {
      let axeScriptPath;
      try {
        axeScriptPath = require.resolve('axe-core/axe.min.js');
      } catch {
        return [{ severity: 'warning', message: 'Automated accessibility check skipped: axe-core missing (npm install in the scripts folder).' }];
      }
      await page.addScriptTag({ path: axeScriptPath });
      const violations = await page.evaluate(async () => {
        const result = await window.axe.run(document, { resultTypes: ['violations'] });
        return result.violations.map((violation) => ({
          impact: violation.impact, id: violation.id, help: violation.help, count: violation.nodes.length,
          example: violation.nodes[0]?.target?.join(' ') ?? '',
        }));
      });
      return violations.map((violation) => ({
        severity: violation.impact === 'serious' || violation.impact === 'critical' ? 'error' : 'warning',
        message: `Accessibility [${violation.id}, impact ${violation.impact}]: ${violation.help} (${violation.count} elements, e.g. ${violation.example})`,
      }));
    },
  },
];

async function runPageChecks(url, options) {
  const widths = String(options.widths ?? '1440,390').split(',').map(Number).filter(Boolean);
  const report = { url, checkedAt: new Date().toISOString(), viewports: [] };
  const browser = await launchBrowser();
  try {
    for (const width of widths) {
      const viewport = { width, height: width < 700 ? 844 : 900 };
      const runtimeProblems = [];
      const page = await browser.newPage();
      page.on('console', (message) => {
        if (message.type() === 'error') runtimeProblems.push({ severity: 'error', message: `Console error: ${message.text()}` });
      });
      page.on('pageerror', (error) => runtimeProblems.push({ severity: 'error', message: `JavaScript error: ${error.message}` }));
      page.on('requestfailed', (request) => runtimeProblems.push({ severity: 'error', message: `Resource not loaded: ${request.url()} (${request.failure()?.errorText ?? 'error'})` }));
      page.on('response', (response) => {
        if (response.status() >= 400) runtimeProblems.push({ severity: 'error', message: `Response ${response.status()} for ${response.url()}` });
      });
      await page.setViewport({ ...viewport, deviceScaleFactor: 1 });
      await page.goto(url, { waitUntil: 'load', timeout: PAGE_LOAD_TIMEOUT_MS });
      const followsDevContract = await page.evaluate(() => typeof window.__ready !== 'undefined');
      if (followsDevContract) {
        await page.waitForFunction('window.__ready === true', { timeout: READY_TIMEOUT_MS })
          .catch(() => runtimeProblems.push({ severity: 'error', message: 'window.__ready never became true.' }));
      }
      await scrollThroughPage(page);

      const problems = [...runtimeProblems];
      for (const check of PAGE_CHECKS) {
        try {
          problems.push(...await check.run(page));
        } catch (error) {
          problems.push({ severity: 'warning', message: `Check "${check.name}" not run: ${error.message}` });
        }
      }
      report.viewports.push({ width, problems });
      await page.close();
    }
  } finally {
    await browser.close().catch(() => {});
  }

  let errorCount = 0;
  let warningCount = 0;
  for (const { width, problems } of report.viewports) {
    console.log(`\nWidth ${width}px: ${problems.length === 0 ? 'no problems' : `${problems.length} findings`}`);
    for (const problem of problems) {
      if (problem.severity === 'error') errorCount += 1; else warningCount += 1;
      console.log(`  ${problem.severity === 'error' ? 'ERROR' : 'WARNING'}  ${problem.message}`);
    }
  }
  if (options.report) fs.writeFileSync(options.report, JSON.stringify(report, null, 2));
  console.log(`\nResult: ${errorCount} errors, ${warningCount} warnings.`);
  if (errorCount > 0) return 1;
  return warningCount > 0 ? 2 : 0;
}

// ---------------------------------------------------------------------------------------------

const USAGE = `Usage:
  node check-page.mjs photos <url> <output.png> [--width 1440] [--height 900] [--position 0.35]
  node check-page.mjs jank <url> [--threshold-ms 50]
  node check-page.mjs checks <url> [--widths 1440,390] [--report report.json]`;
const COMMAND_ALIASES = { foto: 'photos', scatti: 'jank', controlli: 'checks' };

async function main() {
  const [rawCommand, url, ...rest] = process.argv.slice(2);
  const command = COMMAND_ALIASES[rawCommand] ?? rawCommand;
  if (!command || !url) { console.error(USAGE); return 3; }
  if (command === 'photos') {
    const [outputPath, ...optionList] = rest;
    if (!outputPath) { console.error(USAGE); return 3; }
    return takeScreenshot(url, outputPath, parseOptions(optionList));
  }
  if (command === 'jank') return measureJank(url, parseOptions(rest));
  if (command === 'checks') return runPageChecks(url, parseOptions(rest));
  console.error(USAGE);
  return 3;
}

main()
  .then((exitCode) => process.exit(exitCode))
  .catch((error) => { console.error(error.message); process.exit(1); });
