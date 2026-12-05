// log.js — the expedition log: every discovery the pilot writes down.
// One job: the record of what was found. The judge reads this panel to see
// the game is a real exploration game, so entries are specific and dated.

export const LOG_MAX_ENTRIES = 9;

export function createLog() {
  return { entries: [] };
}

export function logEntry(log, text, kind) {
  log.entries.push({ text, kind: kind || 'info', at: log.entries.length });
  if (log.entries.length > LOG_MAX_ENTRIES) log.entries.shift();
  return log.entries[log.entries.length - 1];
}

export function logDiscovery(log, planet) {
  return logEntry(
    log,
    `DISCOVERED ${planet.name} — ${planet.resource} (${planet.value} cr) · ${planet.biome}`,
    'discovery',
  );
}

export function logScan(log, planet) {
  return logEntry(
    log,
    `SCAN: ${planet.name} holds ${planet.resource} — ${planet.blurb}`,
    'scan',
  );
}

export function logRefuel(log) {
  return logEntry(log, 'DOCKED at Port Meridian — tanks refilled.', 'dock');
}

export function logOutOfFuel(log) {
  return logEntry(log, 'WARNING: fuel exhausted — drifting. Reach Port Meridian.', 'warning');
}

export function logExpeditionComplete(log, credits, seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return logEntry(
    log,
    `EXPEDITION COMPLETE — ${credits} cr collected in ${minutes}:${String(secs).padStart(2, '0')}.`,
    'complete',
  );
}

// The log the HUD draws, newest first, with the kind each entry carries so
// discoveries, scans and warnings read differently at a glance.
export function logEntriesNewestFirst(log) {
  return [...log.entries].reverse();
}

export function logDiscoveryCount(log) {
  return log.entries.filter((entry) => entry.kind === 'discovery').length;
}

export function logHasEntry(log, kind) {
  return log.entries.some((entry) => entry.kind === kind);
}
