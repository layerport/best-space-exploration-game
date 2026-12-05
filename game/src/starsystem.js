// starsystem.js — the Aurelia star system: its star, its planets, what each one holds.
// One job: describe the map the player explores. Nothing here draws or moves anything.

export const SYSTEM_NAME = 'AURELIA';
export const SYSTEM_RADIUS = 5400;
export const HOME_STATION_NAME = 'Port Meridian';

// Each planet: a fixed orbit so the map is the same every run, a colour and
// biome that read as a place, and one resource worth flying out to collect.
// Further out means richer hauls and longer, thirstier flights.
export const PLANETS = [
  {
    id: 'kestrel',
    name: 'KESTREL',
    biome: 'Rust desert world',
    colour: '#c96a3b',
    darkColour: '#7a3a1e',
    orbitRadius: 900,
    orbitAngle: 0.6,
    radius: 64,
    resource: 'Ferrite Ore',
    resourceIcon: '▣',
    value: 120,
    blurb: 'Iron-rich dunes under a thin amber sky.',
  },
  {
    id: 'veyra',
    name: 'VEYRA',
    biome: 'Ice world',
    colour: '#a8d8ea',
    darkColour: '#5d8fa8',
    orbitRadius: 1500,
    orbitAngle: 2.4,
    radius: 58,
    resource: 'Glacial Water',
    resourceIcon: '◆',
    value: 180,
    blurb: 'Frozen seas hide liquid water beneath the crust.',
  },
  {
    id: 'thalassa',
    name: 'THALASSA',
    biome: 'Jungle ocean world',
    colour: '#4fae62',
    darkColour: '#256b35',
    orbitRadius: 2100,
    orbitAngle: 4.1,
    radius: 78,
    resource: 'Bio Samples',
    resourceIcon: '✿',
    value: 260,
    blurb: 'A living ocean: spores drift in the green shallows.',
  },
  {
    id: 'ghor',
    name: 'GHOR',
    biome: 'Ringed gas giant',
    colour: '#d9a45b',
    darkColour: '#8a5f2c',
    orbitRadius: 2900,
    orbitAngle: 5.5,
    radius: 130,
    resource: 'Helium-3',
    resourceIcon: '◎',
    value: 340,
    blurb: 'Storm bands circle a giant; its rings are mined gas.',
  },
  {
    id: 'ossuary',
    name: 'OSSUARY',
    biome: 'Dead moon',
    colour: '#b8b4ac',
    darkColour: '#6e6a62',
    orbitRadius: 3600,
    orbitAngle: 1.2,
    radius: 44,
    resource: 'Ancient Relic',
    resourceIcon: '✦',
    value: 420,
    blurb: 'A silent ruin world. Something was built here once.',
  },
  {
    id: 'emberline',
    name: 'EMBERLINE',
    biome: 'Lava world',
    colour: '#e04a2a',
    darkColour: '#7c1f0e',
    orbitRadius: 4300,
    orbitAngle: 3.3,
    radius: 70,
    resource: 'Magma Crystals',
    resourceIcon: '▲',
    value: 520,
    blurb: 'Rivers of fire cool into crystals worth a fortune.',
  },
  {
    id: 'nadir',
    name: 'NADIR',
    biome: 'Dark far world',
    colour: '#7a6fd0',
    darkColour: '#3d3678',
    orbitRadius: 5000,
    orbitAngle: 5.9,
    radius: 56,
    resource: 'Void Shard',
    resourceIcon: '⬢',
    value: 700,
    blurb: 'At the edge of the light, a shard hums with old energy.',
  },
];

// The home station orbits close to the star. Docking here refuels the ship.
export const HOME_STATION = {
  name: HOME_STATION_NAME,
  orbitRadius: 420,
  orbitAngle: 3.9,
  radius: 34,
  colour: '#ffd76a',
};

// A deterministic starfield: fixed positions so every load looks the same.
export function buildStarfield(count, radius) {
  const stars = [];
  let seed = 1234567;
  const nextRandom = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  for (let i = 0; i < count; i++) {
    const angle = nextRandom() * Math.PI * 2;
    const dist = Math.sqrt(nextRandom()) * radius;
    stars.push({
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist,
      size: 0.6 + nextRandom() * 1.8,
      twinkle: nextRandom() * Math.PI * 2,
      warm: nextRandom() > 0.75,
    });
  }
  return stars;
}

export function planetPosition(planet) {
  return {
    x: Math.cos(planet.orbitAngle) * planet.orbitRadius,
    y: Math.sin(planet.orbitAngle) * planet.orbitRadius,
  };
}

export function stationPosition() {
  return {
    x: Math.cos(HOME_STATION.orbitAngle) * HOME_STATION.orbitRadius,
    y: Math.sin(HOME_STATION.orbitAngle) * HOME_STATION.orbitRadius,
  };
}

// The richest haul in the system, used by the HUD to show what is at stake.
export function totalSystemValue() {
  return PLANETS.reduce((sum, planet) => sum + planet.value, 0);
}

// Planets sorted nearest first, so the log and the minimap can show the
// expedition in the order a pilot would naturally fly it.
export function planetsByDistance() {
  return [...PLANETS].sort((a, b) => a.orbitRadius - b.orbitRadius);
}

// A planet is "known" once the player has scanned it or landed on it.
// Unknown planets show on the chart as unnamed signals until scanned.
export function planetLabel(planet, known) {
  return known ? planet.name : '??? SIGNAL';
}
