// Void Cartographer: game loop, ship physics, and expedition rules.
import { WORLD_W, WORLD_H, START_FUEL, THRUST, DRAG, TURN_RATE, SCAN_RANGE, FUEL_BURN, FUEL_PICKUP } from "./config.js";
import { makeInput, thrustHeld, turnHeld, scanPressed } from "./input.js";
import { makeWorld, nearestPlanet } from "./world.js";
import { drawWorld, drawTitle, drawEnd } from "./render.js";
import { stageShot } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const input = makeInput(canvas);

function newGame() {
  const world = makeWorld();
  return {
    world,
    ship: { x: world.beacon.x + 90, y: world.beacon.y, vx: 0, vy: 0, angle: -1.2 },
    fuel: START_FUEL,
    samples: 0,
    charted: 0,
    log: ["Expedition launched from the home beacon.", "Nine unmapped worlds await."],
    message: "",
    messageUntil: 0,
    scanTarget: null,
    thrusting: false,
    mode: "title",
    won: false,
  };
}

let game = newGame();
stageShot(game);

function say(text, now) {
  game.message = text;
  game.messageUntil = now + 3.2;
}

function step(dt, now) {
  const ship = game.ship;
  ship.angle += turnHeld(input) * TURN_RATE * dt;
  game.thrusting = thrustHeld(input) && game.fuel > 0;
  if (game.thrusting) {
    ship.vx += Math.cos(ship.angle) * THRUST * dt;
    ship.vy += Math.sin(ship.angle) * THRUST * dt;
    game.fuel -= FUEL_BURN * dt;
  }
  const damp = Math.max(0, 1 - DRAG * dt);
  ship.vx *= damp;
  ship.vy *= damp;
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.x = Math.max(24, Math.min(WORLD_W - 24, ship.x));
  ship.y = Math.max(24, Math.min(WORLD_H - 24, ship.y));

  for (const c of game.world.caches) {
    if (!c.taken && Math.hypot(c.x - ship.x, c.y - ship.y) < 34) {
      c.taken = true;
      game.fuel = Math.min(100, game.fuel + FUEL_PICKUP);
      game.log.push(`Fuel cache recovered (+${FUEL_PICKUP}%).`);
      say(`Fuel cache recovered: ${Math.round(game.fuel)}%`, now);
    }
  }

  game.scanTarget = nearestPlanet(game.world, ship, SCAN_RANGE);
  if (game.scanTarget && scanPressed(input) && !game.scanTarget.scanned) {
    const p = game.scanTarget;
    p.scanned = true;
    game.charted += 1;
    game.samples += p.samples;
    game.log.push(`${p.name} charted: ${p.find} (+${p.samples} samples).`);
    say(`${p.name} charted: ${p.find}`, now);
  } else if (game.scanTarget && !game.scanTarget.scanned) {
    game.message = `Press E to scan ${game.scanTarget.name}`;
    game.messageUntil = now + 0.2;
  }

  const homeDist = Math.hypot(game.world.beacon.x - ship.x, game.world.beacon.y - ship.y);
  if (homeDist < 60 && game.charted > 0) {
    game.mode = "end";
    game.won = true;
  } else if (game.fuel <= 0 && Math.hypot(ship.vx, ship.vy) < 4) {
    game.mode = "end";
    game.won = false;
  }
  if (now > game.messageUntil) game.message = "";
}

let lastMs = performance.now();
function frame(nowMs) {
  const now = nowMs / 1000;
  const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastMs) / 1000));
  lastMs = nowMs;
  if (game.mode === "title") {
    drawTitle(ctx);
    if (input.keys.has("Enter")) game.mode = "play";
  } else if (game.mode === "end") {
    drawWorld(ctx, game, now);
    drawEnd(ctx, game, game.won);
    if (input.keys.has("Enter")) { game = newGame(); game.mode = "play"; }
  } else {
    step(dt, now);
    drawWorld(ctx, game, now);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
