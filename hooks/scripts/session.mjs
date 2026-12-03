// session.mjs: per-session memory of cwb-hook (files edited, last verification), kept in the
// plugin data folder. Files older than 7 days are removed.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function sessionDirectory() {
  const directory = path.join(process.env.CLAUDE_PLUGIN_DATA || os.tmpdir(), 'cwb-hook');
  fs.mkdirSync(directory, { recursive: true });
  return directory;
}

function sessionFile(sessionId) {
  const safeId = String(sessionId || 'no-session').replace(/[^\w-]/g, '_');
  return path.join(sessionDirectory(), `${safeId}.json`);
}

export function cleanOldSessions() {
  try {
    const directory = sessionDirectory();
    for (const name of fs.readdirSync(directory)) {
      const file = path.join(directory, name);
      if (Date.now() - fs.statSync(file).mtimeMs > SESSION_MAX_AGE_MS) fs.rmSync(file, { force: true });
    }
  } catch {
    // cleaning is best effort
  }
}

export function loadSession(sessionId) {
  try {
    const data = JSON.parse(fs.readFileSync(sessionFile(sessionId), 'utf8'));
    return { edits: data.edits ?? {}, lastVerificationAt: data.lastVerificationAt ?? 0 };
  } catch {
    return { edits: {}, lastVerificationAt: 0 };
  }
}

export function saveSession(sessionId, session) {
  fs.writeFileSync(sessionFile(sessionId), JSON.stringify(session));
}
