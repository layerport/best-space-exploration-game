// main.js — the game loop and its states: title, playing, expedition complete.
// One job: wire every module together and run the game. It owns the state
// object the other modules read and write, and nothing else owns it.

import { PLANETS, HOME_STATION, planetPosition, stationPosition, buildStarfield, SYSTEM_RADIUS } from './starsystem.js';
import { createShip, updateShip, tryDockPlanet, tryDockStation, shipIsOutOfFuel, distanceTo } from './ship.js';
import { createScanner, fireScan, updateScanPulse, scannerReady, createScanState, markPlanetScanned, SCAN_FUEL_COST } from './scan.js';
import { createLog, logDiscovery, logScan, logRefuel, logOutOfFuel, logExpeditionComplete, logEntry } from './log.js';
import { createInput, attachInput } from './input.js';
import { createAudio, playScanPing, playScanReveal, playDiscoveryChime, playDockClunk, playWarningBuzz, playVictoryFanfare, setThrustHum, ensureAudioContext } from './audio.js';
import { cameraFor, drawStarfield, drawSun, drawOrbitRings, drawPlanet, drawShip, drawStation, drawScanPulse, VIEW_WIDTH, VIEW_HEIGHT } from './render.js';
import { drawTopBar, drawLogPanel, drawStarChart, drawControlsHint } from './hud.js';
import { shotFromQuery, stageShotScene } from './shots.js';

export const MISSION_LIMIT_SECONDS = 900;

export function createGameState() {
  return {
    phase: 'title',
    ship: createShip(),
    scanner: createScanner(),
    scanState: createScanState(),
    scanned: new Set(),
    log: createLog(),
    credits: 0,
    discovered: new Set(),
    elapsedSeconds: 0,
    missionLimitSeconds: MISSION_LIMIT_SECONDS,
    stars: buildStarfield(700, SYSTEM_RADIUS + 400),
    time: 0,
    warnedOutOfFuel: false,
    dockedMessage: '',
    dockedMessageAt: 0,
    refuelLogged: false,
  };
}

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;

const state = createGameState();
const input = createInput();
const audio = createAudio();
window.__aurelia = { state, version: 'aurelia-expedition-1' };

function startExpedition() {
  if (state.phase !== 'title') return;
  state.phase = 'playing';
  ensureAudioContext(audio);
  logEntry(state.log, 'Expedition launched from Port Meridian.', 'info');
  logEntry(state.log, 'Scan with E or click. Dock slowly to collect.', 'info');
}

function restartExpedition() {
  const fresh = createGameState();
  Object.assign(state, fresh);
  state.phase = 'playing';
  logEntry(state.log, 'Expedition restarted from Port Meridian.', 'info');
}

function requestScan() {
  if (state.phase !== 'playing') {
    startExpedition();
    return;
  }
  ensureAudioContext(audio);
  if (!scannerReady(state.scanner, state.time)) return;
  if (state.ship.fuel < SCAN_FUEL_COST) return;
  state.ship.fuel -= SCAN_FUEL_COST;
  if (fireScan(state.scanner, state.ship, state.time)) playScanPing(audio);
}

attachInput(input, canvas, requestScan, restartExpedition);
canvas.addEventListener('mousedown', () => {
  if (state.phase === 'title') startExpedition();
});

function updatePlaying(dt) {
  state.elapsedSeconds += dt;
  state.time += dt;
  updateShip(state.ship, input, dt);
  setThrustHum(audio, state.ship.thrusting);
  updateScanPulse(state.scanner, dt, PLANETS, planetPosition, (planet) => {
    markPlanetScanned(state.scanState, planet);
    state.scanned.add(planet.id);
    logScan(state.log, planet);
    playScanReveal(audio);
  });

  // Docking at the home station refuels; docking at a planet collects it.
  const stationPos = stationPosition();
  if (tryDockStation(state.ship, stationPos, dt)) {
    if (!state.refuelLogged) {
      logRefuel(state.log);
      playDockClunk(audio);
      state.refuelLogged = true;
    }
  } else if (state.ship.fuel < 99) {
    state.refuelLogged = false;
  }
  for (const planet of PLANETS) {
    if (state.discovered.has(planet.id)) continue;
    const pos = planetPosition(planet);
    const result = tryDockPlanet(state.ship, planet, pos);
    if (result === 'docked') {
      state.discovered.add(planet.id);
      state.credits += planet.value;
      logDiscovery(state.log, planet);
      playDiscoveryChime(audio);
      state.dockedMessage = `${planet.name} surveyed — ${planet.resource} secured (+${planet.value} cr)`;
      state.dockedMessageAt = state.time;
      if (state.discovered.size === PLANETS.length) {
        state.phase = 'complete';
        logExpeditionComplete(state.log, state.credits, state.elapsedSeconds);
        playVictoryFanfare(audio);
      }
    } else if (result === 'bounce' && state.time - state.dockedMessageAt > 2) {
      state.dockedMessage = 'Too fast to dock — slow down to land.';
      state.dockedMessageAt = state.time;
    }
  }

  if (shipIsOutOfFuel(state.ship) && !state.warnedOutOfFuel) {
    state.warnedOutOfFuel = true;
    logOutOfFuel(state.log);
    playWarningBuzz(audio);
  }
  if (!shipIsOutOfFuel(state.ship)) state.warnedOutOfFuel = false;
  if (state.elapsedSeconds >= MISSION_LIMIT_SECONDS && state.phase === 'playing') {
    state.phase = 'timeup';
    logEntry(state.log, 'Mission window closed. The expedition ends here.', 'warning');
  }
  void distanceTo;
}

function drawWorld() {
  const camera = cameraFor(state.ship, state.stars);
  ctx.save();
  ctx.translate(-camera.x, -camera.y);
  drawStarfield(ctx, state.stars, camera, state.time);
  drawOrbitRings(ctx, camera);
  drawSun(ctx, camera, state.time);
  drawStation(ctx, camera, state.time);
  for (const planet of PLANETS) {
    drawPlanet(ctx, planet, state.scanned.has(planet.id) || state.discovered.has(planet.id), state.time);
  }
  drawScanPulse(ctx, state.scanner.pulse, camera);
  drawShip(ctx, state.ship, state.time);
  ctx.restore();
}

function drawDockedMessage() {
  if (!state.dockedMessage || state.time - state.dockedMessageAt > 3.5) return;
  ctx.save();
  ctx.fillStyle = 'rgba(6, 12, 24, 0.8)';
  const text = state.dockedMessage;
  ctx.font = 'bold 15px monospace';
  const w = ctx.measureText(text).width + 32;
  ctx.fillRect((VIEW_WIDTH - w) / 2, 84, w, 34);
  ctx.strokeStyle = '#ffd76a';
  ctx.strokeRect((VIEW_WIDTH - w) / 2 + 0.5, 84.5, w, 34);
  ctx.fillStyle = '#ffd76a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, VIEW_WIDTH / 2, 101);
  ctx.restore();
}

function drawTitleScreen() {
  ctx.save();
  ctx.fillStyle = '#050914';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  drawStarfield(ctx, state.stars, { x: -640, y: -400 }, state.time);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 52px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('AURELIA EXPEDITION', VIEW_WIDTH / 2, 220);
  ctx.fillStyle = '#8fd0ff';
  ctx.font = '20px monospace';
  ctx.fillText('A space exploration game — chart seven worlds, bring home their riches', VIEW_WIDTH / 2, 268);
  ctx.fillStyle = '#e8f0ff';
  ctx.font = '16px monospace';
  const lines = [
    'Fly the survey vessel SS Kestrel-9 with real thrust and drift.',
    'W / ↑ thrust · A / D steer · S reverse · E or click to scan · dock slowly to land.',
    'Fuel burns on every thrust — refuel at Port Meridian, the gold ring station.',
    'Far worlds pay more, but the flight there costs more fuel. Choose your route.',
    'Scan first to learn what a world holds. Find all 7 before the mission clock runs out.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, VIEW_WIDTH / 2, 340 + i * 34));
  const blink = 0.6 + 0.4 * Math.sin(state.time * 3);
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('PRESS ANY KEY OR CLICK TO LAUNCH', VIEW_WIDTH / 2, 580);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#8fa3c8';
  ctx.font = '13px monospace';
  ctx.fillText('An original game — no libraries, no network, all sound synthesised in code.', VIEW_WIDTH / 2, 640);
  ctx.restore();
}

function drawResultsScreen(complete) {
  ctx.save();
  ctx.fillStyle = 'rgba(4, 8, 18, 0.82)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = complete ? '#ffd76a' : '#ff7a5c';
  ctx.font = 'bold 44px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(complete ? 'EXPEDITION COMPLETE' : 'MISSION WINDOW CLOSED', VIEW_WIDTH / 2, 260);
  ctx.fillStyle = '#e8f0ff';
  ctx.font = '20px monospace';
  const minutes = Math.floor(state.elapsedSeconds / 60);
  const secs = Math.floor(state.elapsedSeconds % 60);
  ctx.fillText(`Discoveries: ${state.discovered.size} / ${PLANETS.length}    Resources: ${state.credits} cr`, VIEW_WIDTH / 2, 330);
  ctx.fillText(`Time flown: ${minutes}:${String(secs).padStart(2, '0')}    Fuel left: ${Math.ceil(state.ship.fuel)}%`, VIEW_WIDTH / 2, 370);
  ctx.fillStyle = '#8fd0ff';
  ctx.font = '16px monospace';
  ctx.fillText(complete ? 'Every world of the Aurelia system is charted. The Kestrel-9 comes home rich.' : 'Some worlds stay uncharted. Fly again — the far worlds pay the most.', VIEW_WIDTH / 2, 430);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('PRESS R TO FLY AGAIN', VIEW_WIDTH / 2, 500);
  ctx.restore();
}

function drawFrame() {
  ctx.fillStyle = '#050914';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  if (state.phase === 'title') {
    drawTitleScreen();
    return;
  }
  drawWorld();
  drawTopBar(ctx, state);
  drawLogPanel(ctx, state.log);
  drawStarChart(ctx, state);
  drawControlsHint(ctx);
  drawDockedMessage();
  if (state.phase === 'complete') drawResultsScreen(true);
  if (state.phase === 'timeup') drawResultsScreen(false);
}

let lastTimestamp = 0;
function frame(timestamp) {
  const dt = Math.min(0.05, lastTimestamp === 0 ? 0.016 : (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  if (state.phase === 'playing') updatePlaying(dt);
  else state.time += dt;
  if (input.anyKeyPressed && state.phase === 'title') startExpedition();
  drawFrame();
  requestAnimationFrame(frame);
}

// A staged screenshot starts playing at once, in its fixed scene.
const shot = shotFromQuery(window.location.search);
if (shot) {
  stageShotScene(state, shot);
  state.phase = 'playing';
}
requestAnimationFrame(frame);
