// render.js — canvas drawing: stars, the sun, planets, the station, the ship.
// One job: what the game looks like. Every planet is drawn as a place —
// bands, craters, rings, ice caps — so the map reads in a single frame.

import { PLANETS, HOME_STATION, planetPosition, stationPosition, SYSTEM_RADIUS } from './starsystem.js';

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;

// The camera follows the ship but never shows past the system's edge.
export function cameraFor(ship, stars) {
  void stars;
  const halfW = VIEW_WIDTH / 2;
  const halfH = VIEW_HEIGHT / 2;
  const limit = SYSTEM_RADIUS + 300;
  return {
    x: Math.max(-limit + halfW, Math.min(limit - halfW, ship.x - halfW)),
    y: Math.max(-limit + halfH, Math.min(limit - halfH, ship.y - halfH)),
  };
}

export function drawStarfield(ctx, stars, camera, time) {
  for (const star of stars) {
    const sx = star.x;
    const sy = star.y;
    if (sx < camera.x - 4 || sx > camera.x + VIEW_WIDTH + 4 || sy < camera.y - 4 || sy > camera.y + VIEW_HEIGHT + 4) continue;
    const twinkle = 0.55 + 0.45 * Math.sin(time * 1.7 + star.twinkle);
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = star.warm ? '#ffe9c4' : '#dfe9ff';
    ctx.fillRect(sx, sy, star.size, star.size);
  }
  ctx.globalAlpha = 1;
}

export function drawSun(ctx, camera, time) {
  const pulse = 1 + 0.02 * Math.sin(time * 0.8);
  const radius = 150 * pulse;
  const glow = ctx.createRadialGradient(0, 0, radius * 0.4, 0, 0, radius * 3.2);
  glow.addColorStop(0, 'rgba(255, 214, 110, 0.55)');
  glow.addColorStop(0.35, 'rgba(255, 150, 60, 0.18)');
  glow.addColorStop(1, 'rgba(255, 150, 60, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-radius * 3.2, -radius * 3.2, radius * 6.4, radius * 6.4);
  const body = ctx.createRadialGradient(-30, -30, 10, 0, 0, radius);
  body.addColorStop(0, '#fff3c4');
  body.addColorStop(0.6, '#ffc95e');
  body.addColorStop(1, '#ff8a2a');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 240, 190, 0.9)';
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('AURELIA', 0, radius + 24);
  void camera;
}

export function drawOrbitRings(ctx, camera) {
  ctx.strokeStyle = 'rgba(160, 190, 255, 0.10)';
  ctx.lineWidth = 1;
  for (const planet of PLANETS) {
    ctx.beginPath();
    ctx.arc(0, 0, planet.orbitRadius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255, 215, 106, 0.16)';
  ctx.beginPath();
  ctx.arc(0, 0, HOME_STATION.orbitRadius, 0, Math.PI * 2);
  ctx.stroke();
  void camera;
}

// Each planet gets its own surface treatment so no two worlds look alike.
export function drawPlanet(ctx, planet, known, time) {
  const pos = planetPosition(planet);
  const px = pos.x;
  const py = pos.y;
  ctx.save();
  ctx.translate(px, py);
  const body = ctx.createRadialGradient(-planet.radius * 0.35, -planet.radius * 0.35, planet.radius * 0.1, 0, 0, planet.radius);
  body.addColorStop(0, planet.colour);
  body.addColorStop(1, planet.darkColour);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(0, 0, planet.radius, 0, Math.PI * 2);
  ctx.fill();
  if (planet.id === 'ghor') drawGasGiantBands(ctx, planet);
  if (planet.id === 'veyra') drawIceCaps(ctx, planet);
  if (planet.id === 'kestrel') drawDesertCraters(ctx, planet);
  if (planet.id === 'thalassa') drawJungleSeas(ctx, planet);
  if (planet.id === 'ossuary') drawRuinCraters(ctx, planet);
  if (planet.id === 'emberline') drawLavaRivers(ctx, planet, time);
  if (planet.id === 'nadir') drawVoidGlow(ctx, planet, time);
  ctx.restore();
  if (planet.id === 'ghor') drawPlanetRings(ctx, planet, px, py);
  drawPlanetAtmosphere(ctx, planet, px, py);
  drawPlanetLabel(ctx, planet, known, px, py);
}

function drawGasGiantBands(ctx, planet) {
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#f2d49a';
  for (let i = -2; i <= 2; i++) {
    ctx.fillRect(-planet.radius, i * planet.radius * 0.32, planet.radius * 2, planet.radius * 0.14);
  }
  ctx.globalAlpha = 1;
}

function drawIceCaps(ctx, planet) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.ellipse(0, -planet.radius * 0.72, planet.radius * 0.62, planet.radius * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, planet.radius * 0.74, planet.radius * 0.5, planet.radius * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawDesertCraters(ctx, planet) {
  ctx.fillStyle = 'rgba(90, 40, 15, 0.35)';
  const spots = [[-18, 8, 9], [14, -16, 7], [22, 18, 10], [-26, -20, 6]];
  for (const [x, y, r] of spots) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawJungleSeas(ctx, planet) {
  ctx.fillStyle = 'rgba(20, 90, 160, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-planet.radius * 0.25, planet.radius * 0.2, planet.radius * 0.55, planet.radius * 0.3, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(140, 220, 120, 0.5)';
  ctx.beginPath();
  ctx.ellipse(planet.radius * 0.35, -planet.radius * 0.3, planet.radius * 0.4, planet.radius * 0.22, -0.3, 0, Math.PI * 2);
  ctx.fill();
}

function drawRuinCraters(ctx, planet) {
  ctx.strokeStyle = 'rgba(40, 38, 34, 0.5)';
  ctx.lineWidth = 2;
  for (const [x, y, r] of [[-10, 6, 8], [12, -8, 6], [4, 16, 5]]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawLavaRivers(ctx, planet, time) {
  const flicker = 0.6 + 0.4 * Math.sin(time * 3 + planet.radius);
  ctx.strokeStyle = `rgba(255, ${Math.floor(120 + 60 * flicker)}, 30, 0.9)`;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-planet.radius * 0.6, -planet.radius * 0.2);
  ctx.quadraticCurveTo(0, planet.radius * 0.4, planet.radius * 0.6, planet.radius * 0.1);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-planet.radius * 0.3, planet.radius * 0.6);
  ctx.quadraticCurveTo(planet.radius * 0.2, 0, planet.radius * 0.5, -planet.radius * 0.5);
  ctx.stroke();
}

function drawVoidGlow(ctx, planet, time) {
  const pulse = 0.25 + 0.15 * Math.sin(time * 2);
  const glow = ctx.createRadialGradient(0, 0, planet.radius * 0.4, 0, 0, planet.radius * 1.6);
  glow.addColorStop(0, `rgba(150, 120, 255, ${pulse})`);
  glow.addColorStop(1, 'rgba(150, 120, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, planet.radius * 1.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlanetRings(ctx, planet, px, py) {
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(-0.35);
  ctx.strokeStyle = 'rgba(220, 190, 130, 0.55)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(0, 0, planet.radius * 1.7, planet.radius * 0.42, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(240, 215, 160, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, planet.radius * 1.95, planet.radius * 0.5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawPlanetAtmosphere(ctx, planet, px, py) {
  ctx.strokeStyle = 'rgba(180, 210, 255, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(px, py, planet.radius + 3, 0, Math.PI * 2);
  ctx.stroke();
}

function drawPlanetLabel(ctx, planet, known, px, py) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 14px monospace';
  ctx.fillStyle = known ? '#e8f0ff' : '#8fa3c8';
  ctx.fillText(known ? planet.name : '??? SIGNAL', px, py + planet.radius + 22);
  if (known) {
    ctx.font = '12px monospace';
    ctx.fillStyle = '#9fd8a8';
    ctx.fillText(`${planet.resourceIcon} ${planet.resource} · ${planet.value} cr`, px, py + planet.radius + 40);
  }
}

// The ship: a slim survey dart with a gold canopy and twin engine pods,
// drawn nose-up at its angle so the pilot always knows which way is forward.
export function drawShip(ctx, ship, time) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle + Math.PI / 2);
  if (ship.thrusting) {
    const flicker = 10 + Math.random() * 14;
    const flame = ctx.createLinearGradient(0, 14, 0, 14 + flicker + 14);
    flame.addColorStop(0, 'rgba(255, 220, 120, 0.95)');
    flame.addColorStop(1, 'rgba(255, 90, 20, 0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-5, 14);
    ctx.lineTo(0, 14 + flicker + 12);
    ctx.lineTo(5, 14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#c8d4e8';
  ctx.strokeStyle = '#5a6b8a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(7, 6);
  ctx.lineTo(14, 14);
  ctx.lineTo(5, 12);
  ctx.lineTo(0, 8);
  ctx.lineTo(-5, 12);
  ctx.lineTo(-14, 14);
  ctx.lineTo(-7, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(4, -4);
  ctx.lineTo(-4, -4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  void time;
}

export function drawStation(ctx, camera, time) {
  const pos = stationPosition();
  const px = pos.x;
  const py = pos.y;
  const spin = time * 0.4;
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(spin);
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, HOME_STATION.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#8a7a3a';
  ctx.fillRect(-HOME_STATION.radius, -4, HOME_STATION.radius * 2, 8);
  ctx.fillRect(-4, -HOME_STATION.radius, 8, HOME_STATION.radius * 2);
  ctx.restore();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PORT MERIDIAN · REFUEL', px, py + HOME_STATION.radius + 22);
  void camera;
}

export function drawScanPulse(ctx, pulse, camera) {
  if (!pulse) return;
  const px = pulse.x;
  const py = pulse.y;
  void camera;
  ctx.strokeStyle = `rgba(120, 220, 255, ${Math.max(0, 0.8 - pulse.radius / 2200)})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(px, py, pulse.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120, 220, 255, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(px, py, pulse.radius * 0.7, 0, Math.PI * 2);
  ctx.stroke();
}
