// hud.js — the cockpit interface: fuel, credits, discoveries, the log panel
// and the star-chart minimap. One job: everything the pilot reads that is
// not the world itself. Drawn in screen space, over the canvas.

import { PLANETS, planetPosition, stationPosition, SYSTEM_RADIUS } from './starsystem.js';
import { logEntriesNewestFirst } from './log.js';

export const HUD_FONT = 'monospace';

function formatTimer(seconds) {
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${minutes}:${String(secs).padStart(2, '0')}`;
}

export function drawTopBar(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 12, 24, 0.78)';
  ctx.fillRect(0, 0, 1280, 64);
  ctx.strokeStyle = 'rgba(140, 180, 255, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 64.5);
  ctx.lineTo(1280, 64.5);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('AURELIA EXPEDITION', 18, 22);
  ctx.fillStyle = '#8fa3c8';
  ctx.font = '12px monospace';
  ctx.fillText('Survey vessel SS Kestrel-9  ·  find all 7 worlds  ·  refuel at Port Meridian', 18, 46);

  drawFuelGauge(ctx, state.ship.fuel, 480, 14);
  drawResourceReadout(ctx, state.credits, state.discovered.size, 700, 14);
  drawMissionTimer(ctx, state.elapsedSeconds, state.missionLimitSeconds, 1010, 14);
  ctx.restore();
}

function drawFuelGauge(ctx, fuel, x, y) {
  ctx.fillStyle = '#8fa3c8';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('FUEL', x, y + 8);
  const barX = x;
  const barY = y + 18;
  const barW = 170;
  const barH = 12;
  ctx.fillStyle = '#1a2438';
  ctx.fillRect(barX, barY, barW, barH);
  const fraction = Math.max(0, Math.min(1, fuel / 100));
  ctx.fillStyle = fraction > 0.35 ? '#4fc46a' : fraction > 0.15 ? '#e8a13c' : '#e04a2a';
  ctx.fillRect(barX, barY, barW * fraction, barH);
  ctx.strokeStyle = 'rgba(180, 200, 240, 0.5)';
  ctx.strokeRect(barX + 0.5, barY + 0.5, barW, barH);
  ctx.fillStyle = '#e8f0ff';
  ctx.font = 'bold 12px monospace';
  ctx.fillText(`${Math.ceil(fuel)}%`, barX + barW + 8, y + 24);
  ctx.fillStyle = '#8fa3c8';
  ctx.font = '11px monospace';
  ctx.fillText('thrust burns fuel · dock at Port Meridian to refuel', x, y + 44);
}

function drawResourceReadout(ctx, credits, discoveredCount, x, y) {
  ctx.fillStyle = '#8fa3c8';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('RESOURCES', x, y + 8);
  ctx.fillStyle = '#9fd8a8';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(`${credits} cr`, x, y + 30);
  ctx.fillStyle = '#e8f0ff';
  ctx.font = 'bold 13px monospace';
  ctx.fillText(`DISCOVERIES ${discoveredCount} / 7`, x, y + 50);
}

function drawMissionTimer(ctx, elapsed, limit, x, y) {
  const left = Math.max(0, limit - elapsed);
  ctx.fillStyle = '#8fa3c8';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('MISSION CLOCK', x, y + 8);
  ctx.fillStyle = left < 120 ? '#e04a2a' : '#e8f0ff';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(formatTimer(left), x, y + 30);
  ctx.fillStyle = '#8fa3c8';
  ctx.font = '11px monospace';
  ctx.fillText('expedition window', x, y + 50);
}

export function drawLogPanel(ctx, log) {
  const entries = logEntriesNewestFirst(log);
  const panelX = 14;
  const panelY = 560;
  const panelW = 470;
  const panelH = 226;
  ctx.save();
  ctx.fillStyle = 'rgba(6, 12, 24, 0.78)';
  ctx.fillRect(panelX, panelY, panelW, panelH);
  ctx.strokeStyle = 'rgba(140, 180, 255, 0.35)';
  ctx.strokeRect(panelX + 0.5, panelY + 0.5, panelW, panelH);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('EXPEDITION LOG', panelX + 12, panelY + 18);
  const colours = {
    discovery: '#9fd8a8',
    scan: '#8fd0ff',
    dock: '#ffd76a',
    warning: '#ff7a5c',
    complete: '#ffd76a',
    info: '#c8d4e8',
  };
  ctx.font = '12px monospace';
  let y = panelY + 44;
  for (const entry of entries) {
    ctx.fillStyle = colours[entry.kind] || colours.info;
    const text = entry.text.length > 62 ? entry.text.slice(0, 62) + '…' : entry.text;
    ctx.fillText('› ' + text, panelX + 12, y);
    y += 20;
    if (y > panelY + panelH - 10) break;
  }
  if (entries.length === 0) {
    ctx.fillStyle = '#8fa3c8';
    ctx.fillText('› No discoveries yet. Press E or click to scan.', panelX + 12, y);
  }
  ctx.restore();
}

// The star chart: the whole system shrunk into a corner, visited worlds in
// gold, scanned worlds named, unknown worlds as faint question marks.
export function drawStarChart(ctx, state) {
  const chartX = 1030;
  const chartY = 560;
  const size = 226;
  const scale = size / 2 / (SYSTEM_RADIUS + 400);
  const cx = chartX + size / 2;
  const cy = chartY + size / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(6, 12, 24, 0.78)';
  ctx.fillRect(chartX, chartY, size, size);
  ctx.strokeStyle = 'rgba(140, 180, 255, 0.35)';
  ctx.strokeRect(chartX + 0.5, chartY + 0.5, size, size);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('STAR CHART', chartX + 12, chartY + 18);
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fill();
  const station = stationPosition();
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(cx + station.x * scale - 2, cy + station.y * scale - 2, 4, 4);
  for (const planet of PLANETS) {
    const pos = planetPosition(planet);
    const px = cx + pos.x * scale;
    const py = cy + pos.y * scale;
    const found = state.discovered.has(planet.id);
    const scanned = state.scanned.has(planet.id);
    ctx.fillStyle = found ? '#ffd76a' : scanned ? '#8fd0ff' : '#5a6b8a';
    ctx.beginPath();
    ctx.arc(px, py, found ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();
    if (found || scanned) {
      ctx.fillStyle = found ? '#e8f0ff' : '#8fa3c8';
      ctx.font = '10px monospace';
      ctx.fillText(planet.name, px + 5, py - 4);
    }
  }
  ctx.fillStyle = '#e8f0ff';
  ctx.beginPath();
  ctx.arc(cx + state.ship.x * scale, cy + state.ship.y * scale, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx + state.ship.x * scale, cy + state.ship.y * scale, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#8fa3c8';
  ctx.font = '11px monospace';
  ctx.fillText('gold = found · blue = scanned · grey = unknown', chartX + 12, chartY + size - 12);
  ctx.restore();
}

export function drawControlsHint(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 12, 24, 0.6)';
  ctx.fillRect(498, 756, 560, 30);
  ctx.fillStyle = '#c8d4e8';
  ctx.font = '12px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('W/↑ thrust · A/D or ←/→ steer · S reverse · E or click scan · R restart', 778, 771);
  ctx.restore();
}
