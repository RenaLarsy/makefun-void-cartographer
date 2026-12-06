// The expedition chart: planets, fuel caches, and the home beacon.
import { WORLD_W, WORLD_H, PLANET_COUNT, SEED } from "./config.js";
import { makeRng, pick } from "./random.js";

const NAMES = ["Vesper", "Tallow", "Mireille", "Ondine", "Karst", "Bramble", "Selene", "Tundra", "Cinder", "Alder", "Phaeton", "Lumen"];
const KINDS = [
  { kind: "ocean world", color: "#3f7fd1", find: "tidal choirs under ice" },
  { kind: "desert world", color: "#d19a3f", find: "glass dunes that sing" },
  { kind: "jungle world", color: "#3fd17a", find: "canopy cities of moss" },
  { kind: "ice world", color: "#bfe6ff", find: "frozen methane seas" },
  { kind: "volcanic world", color: "#d1553f", find: "rivers of slow fire" },
  { kind: "crystal world", color: "#b48ce8", find: "forests of quartz" },
];

export function makeWorld() {
  const rng = makeRng(SEED);
  const planets = [];
  const usedNames = new Set();
  for (let i = 0; i < PLANET_COUNT; i++) {
    let name = pick(rng, NAMES);
    while (usedNames.has(name)) name = pick(rng, NAMES);
    usedNames.add(name);
    const spec = KINDS[i % KINDS.length];
    planets.push({
      name,
      kind: spec.kind,
      color: spec.color,
      find: spec.find,
      x: 350 + rng() * (WORLD_W - 700),
      y: 300 + rng() * (WORLD_H - 600),
      r: 52 + rng() * 46,
      ring: rng() > 0.55,
      scanned: false,
      samples: 1 + Math.floor(rng() * 3),
    });
  }
  const caches = [];
  for (let i = 0; i < 7; i++) {
    caches.push({ x: 250 + rng() * (WORLD_W - 500), y: 250 + rng() * (WORLD_H - 500), taken: false });
  }
  const stars = [];
  for (let i = 0; i < 420; i++) {
    stars.push({ x: rng() * WORLD_W, y: rng() * WORLD_H, s: rng() * 1.8 + 0.4, tw: rng() * 6.28 });
  }
  return {
    planets,
    caches,
    stars,
    beacon: { x: WORLD_W / 2, y: WORLD_H / 2 },
  };
}

export function nearestPlanet(world, ship, range) {
  let best = null;
  let bestD = range;
  for (const p of world.planets) {
    const d = Math.hypot(p.x - ship.x, p.y - ship.y) - p.r;
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}
