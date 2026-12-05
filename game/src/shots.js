// shots.js — deterministic staged scenes for screenshots (?shot=...).
// One job: put the game into a fixed, readable state for each screenshot so
// the images are real renders of the game's own code, staged, never edited.

import { PLANETS, planetPosition, stationPosition } from './starsystem.js';
import { logDiscovery, logScan, logRefuel, logExpeditionComplete, logEntry } from './log.js';

// Stage the explore scene: the ship mid-flight between the sun and Kestrel,
// the rust world in view, two worlds already found, the log telling a story.
export function stageExploreScene(state) {
  const kestrel = PLANETS[0];
  const veyra = PLANETS[1];
  state.ship.x = 480;
  state.ship.y = 300;
  state.ship.vx = 60;
  state.ship.vy = -30;
  state.ship.angle = 0.55;
  state.ship.fuel = 68;
  state.ship.thrusting = false;
  state.credits = kestrel.value + veyra.value;
  state.discovered.add(kestrel.id);
  state.discovered.add(veyra.id);
  state.scanned.add(kestrel.id);
  state.scanned.add(veyra.id);
  state.scanned.add(PLANETS[2].id);
  logEntry(state.log, 'Expedition launched from Port Meridian.', 'info');
  logDiscovery(state.log, kestrel);
  logDiscovery(state.log, veyra);
  logScan(state.log, PLANETS[2]);
  logEntry(state.log, 'THALASSA is next — jungle ocean, 260 cr. Fuel 68%.', 'info');
  state.elapsedSeconds = 214;
}

// Stage the scan scene: a pulse mid-flight answering with a revealed world.
export function stageScanScene(state) {
  const thalassa = PLANETS[2];
  const pos = planetPosition(thalassa);
  state.ship.x = pos.x - 560;
  state.ship.y = pos.y - 240;
  state.ship.vx = 40;
  state.ship.vy = -20;
  state.ship.angle = 0.45;
  state.ship.fuel = 74;
  state.ship.thrusting = false;
  state.credits = 300;
  state.discovered.add(PLANETS[0].id);
  state.discovered.add(PLANETS[1].id);
  state.scanned.add(PLANETS[0].id);
  state.scanned.add(PLANETS[1].id);
  state.scanned.add(thalassa.id);
  state.scanner.pulse = {
    x: state.ship.x,
    y: state.ship.y,
    radius: 700,
    revealed: new Set([thalassa.id]),
  };
  logEntry(state.log, 'Expedition launched from Port Meridian.', 'info');
  logDiscovery(state.log, PLANETS[0]);
  logDiscovery(state.log, PLANETS[1]);
  logScan(state.log, thalassa);
  logEntry(state.log, 'SCAN: THALASSA holds Bio Samples — a living ocean.', 'scan');
  state.elapsedSeconds = 318;
}

// Stage the discovery scene: six worlds found, the log full, the ship
// closing on the last one — the expedition nearly complete.
export function stageDiscoveryScene(state) {
  const nadir = PLANETS[6];
  const pos = planetPosition(nadir);
  state.ship.x = pos.x - 420;
  state.ship.y = pos.y + 180;
  state.ship.vx = 50;
  state.ship.vy = -25;
  state.ship.angle = -0.6;
  state.ship.fuel = 41;
  state.ship.thrusting = false;
  let total = 0;
  for (const planet of PLANETS) {
    state.scanned.add(planet.id);
    if (planet.id !== nadir.id) {
      state.discovered.add(planet.id);
      total += planet.value;
      logDiscovery(state.log, planet);
    }
  }
  state.credits = total;
  logRefuel(state.log);
  logEntry(state.log, 'One world left: NADIR, the dark far world. 700 cr.', 'info');
  logEntry(state.log, 'Fuel 41% — the last leg is the thirstiest.', 'warning');
  state.elapsedSeconds = 812;
  void logExpeditionComplete;
  void stationPosition;
}

// Pick a scene by the ?shot= query parameter. Unknown values play normally.
export function shotFromQuery(query) {
  const params = new URLSearchParams(query);
  const shot = params.get('shot');
  if (shot === 'explore' || shot === 'scan' || shot === 'discovery') return shot;
  return null;
}

export function stageShotScene(state, shot) {
  if (shot === 'explore') stageExploreScene(state);
  else if (shot === 'scan') stageScanScene(state);
  else if (shot === 'discovery') stageDiscoveryScene(state);
}
