// ship.js — the survey ship: thrust-and-drift physics, fuel, and docking.
// One job: how the ship moves and what flying costs. Nothing here draws.

export const SHIP_START_FUEL = 100;
export const SHIP_MAX_FUEL = 100;
export const SHIP_THRUST = 260;
export const SHIP_TURN_RATE = 3.4;
export const SHIP_MAX_SPEED = 420;
export const FUEL_BURN_PER_SECOND = 7;
export const DOCK_SPEED_MAX = 90;
export const REFUEL_PER_SECOND = 40;

export function createShip() {
  return {
    x: 520,
    y: 300,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    fuel: SHIP_START_FUEL,
    thrusting: false,
    docked: null,
    dockedAtStation: false,
  };
}

export function resetShip(ship) {
  const fresh = createShip();
  Object.assign(ship, fresh);
}

// Rotate the nose toward the turn keys, then push along the nose when the
// thrust key is held. No brakes in space: velocity persists, so the pilot
// must thrust against their own motion to slow down. That drift is the game.
export function updateShip(ship, input, dt) {
  ship.thrusting = false;
  ship.docked = null;
  ship.dockedAtStation = false;
  if (input.left) ship.angle -= SHIP_TURN_RATE * dt;
  if (input.right) ship.angle += SHIP_TURN_RATE * dt;

  if (input.thrust && ship.fuel > 0) {
    ship.vx += Math.cos(ship.angle) * SHIP_THRUST * dt;
    ship.vy += Math.sin(ship.angle) * SHIP_THRUST * dt;
    ship.fuel = Math.max(0, ship.fuel - FUEL_BURN_PER_SECOND * dt);
    ship.thrusting = true;
  }
  if (input.reverse && ship.fuel > 0) {
    ship.vx -= Math.cos(ship.angle) * SHIP_THRUST * 0.55 * dt;
    ship.vy -= Math.sin(ship.angle) * SHIP_THRUST * 0.55 * dt;
    ship.fuel = Math.max(0, ship.fuel - FUEL_BURN_PER_SECOND * 0.6 * dt);
    ship.thrusting = true;
  }

  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP_MAX_SPEED) {
    ship.vx = (ship.vx / speed) * SHIP_MAX_SPEED;
    ship.vy = (ship.vy / speed) * SHIP_MAX_SPEED;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
}

export function shipSpeed(ship) {
  return Math.hypot(ship.vx, ship.vy);
}

export function shipIsOutOfFuel(ship) {
  return ship.fuel <= 0;
}

// Docking: drift slowly into a planet's ring and the ship settles on it;
// drift slowly into the home station and the tanks refill. Coming in too
// fast bounces the ship off instead of docking, so approach is a skill.
export function tryDockPlanet(ship, planet, planetPos) {
  const dist = Math.hypot(ship.x - planetPos.x, ship.y - planetPos.y);
  const dockRange = planet.radius + 26;
  if (dist > dockRange) return null;
  if (shipSpeed(ship) > DOCK_SPEED_MAX) {
    const nx = (ship.x - planetPos.x) / dist;
    const ny = (ship.y - planetPos.y) / dist;
    ship.vx = nx * 120;
    ship.vy = ny * 120;
    return 'bounce';
  }
  ship.docked = planet.id;
  ship.vx = 0;
  ship.vy = 0;
  ship.x = planetPos.x + Math.cos(ship.angle) * (planet.radius + 18);
  ship.y = planetPos.y + Math.sin(ship.angle) * (planet.radius + 18);
  return 'docked';
}

export function tryDockStation(ship, stationPos, dt) {
  const dist = Math.hypot(ship.x - stationPos.x, ship.y - stationPos.y);
  if (dist > HOME_STATION_DOCK_RANGE) return false;
  if (shipSpeed(ship) > DOCK_SPEED_MAX) return false;
  ship.dockedAtStation = true;
  ship.vx = 0;
  ship.vy = 0;
  ship.fuel = Math.min(SHIP_MAX_FUEL, ship.fuel + REFUEL_PER_SECOND * dt);
  return true;
}

export const HOME_STATION_DOCK_RANGE = 90;

// How far the ship is from a point, in the pilot's own units.
export function distanceTo(ship, x, y) {
  return Math.hypot(ship.x - x, ship.y - y);
}
