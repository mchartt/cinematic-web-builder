// find-chrome.mjs: finds the installed Chrome/Chromium the same way for every check script.

import fs from 'node:fs';
import { execSync } from 'node:child_process';

const CANDIDATE_PATHS_BY_PLATFORM = {
  darwin: [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  ],
  linux: [
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/snap/bin/chromium',
  ],
  win32: [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  ],
};

const COMMAND_NAMES = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'];

/** Returns the browser path, or throws an error with instructions. */
export function findChromeExecutable() {
  const fromEnvironment = process.env.CHROME_PATH;
  if (fromEnvironment && fs.existsSync(fromEnvironment)) return fromEnvironment;

  const candidates = CANDIDATE_PATHS_BY_PLATFORM[process.platform] ?? [];
  const foundPath = candidates.find((candidatePath) => fs.existsSync(candidatePath));
  if (foundPath) return foundPath;

  if (process.platform !== 'win32') {
    for (const commandName of COMMAND_NAMES) {
      try {
        const resolved = execSync(`command -v ${commandName}`, { stdio: ['ignore', 'pipe', 'ignore'] })
          .toString().trim();
        if (resolved) return resolved;
      } catch { /* command not found: try the next */ }
    }
  }

  throw new Error(
    'No Chrome/Chromium found. Install Google Chrome or set CHROME_PATH ' +
    'to the browser path.\nSearched in:\n' + candidates.map((p) => `  ${p}`).join('\n'),
  );
}
