// scan.js — the survey scan: a ping that answers, and what it reveals.
// One job: scanning. A scan costs nothing but time, and it is the only way
// to learn what a planet holds before burning fuel to reach it.

export const SCAN_RANGE = 1700;
export const SCAN_COOLDOWN_SECONDS = 2.5;
export const SCAN_PULSE_SPEED = 900;
export const SCAN_FUEL_COST = 2;

export function createScanner() {
  return {
    cooldown: 0,
    pulse: null,
    lastScanAt: -Infinity,
  };
}

export function scannerReady(scanner, now) {
  return now - scanner.lastScanAt >= SCAN_COOLDOWN_SECONDS;
}

// Fire a scan from the ship. The pulse expands; when it reaches a planet
// inside range, that planet is revealed and the scan answers with a blip.
export function fireScan(scanner, ship, now) {
  if (!scannerReady(scanner, now)) return false;
  scanner.pulse = { x: ship.x, y: ship.y, radius: 0, revealed: new Set() };
  scanner.lastScanAt = now;
  scanner.cooldown = SCAN_COOLDOWN_SECONDS;
  return true;
}

export function updateScanPulse(scanner, dt, planets, planetPosition, onReveal) {
  if (!scanner.pulse) return;
  scanner.pulse.radius += SCAN_PULSE_SPEED * dt;
  for (const planet of planets) {
    if (scanner.pulse.revealed.has(planet.id)) continue;
    const pos = planetPosition(planet);
    const dist = Math.hypot(pos.x - scanner.pulse.x, pos.y - scanner.pulse.y);
    if (dist <= scanner.pulse.radius && dist <= SCAN_RANGE) {
      scanner.pulse.revealed.add(planet.id);
      onReveal(planet);
    }
  }
  if (scanner.pulse.radius > SCAN_RANGE + 200) scanner.pulse = null;
}

export function scanCooldownLeft(scanner, now) {
  return Math.max(0, SCAN_COOLDOWN_SECONDS - (now - scanner.lastScanAt));
}

// A planet counts as scanned when the pulse has reached it; the game keeps
// the set of scanned planet ids so the chart and the log can show them.
export function createScanState() {
  return { scanned: new Set(), pulseEchoes: [] };
}

export function markPlanetScanned(scanState, planet) {
  scanState.scanned.add(planet.id);
}

export function planetIsScanned(scanState, planet) {
  return scanState.scanned.has(planet.id);
}

// How many worlds the scan has named so far.
export function scannedCount(scanState) {
  return scanState.scanned.size;
}
