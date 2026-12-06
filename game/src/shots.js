// Screenshot staging: ?shot=1 title, ?shot=2 mid-expedition, ?shot=3 homecoming.
export function stageShot(game) {
  const shot = new URLSearchParams(location.search).get("shot");
  if (!shot) return;
  if (shot === "1") {
    game.mode = "title";
    return;
  }
  game.mode = "play";
  const first = game.world.planets[0];
  const second = game.world.planets[1];
  if (shot === "2") {
    first.scanned = true;
    game.charted = 1;
    game.samples = first.samples;
    game.fuel = 62;
    game.ship.x = second.x - second.r - 130;
    game.ship.y = second.y + 40;
    game.ship.angle = -0.4;
    game.scanTarget = second;
    game.log.push(`${first.name} charted: ${first.find} (+${first.samples} samples).`);
    game.log.push(`Approaching ${second.name}. Fuel at 62%.`);
    game.message = `Press E to scan ${second.name}`;
    game.messageUntil = Number.POSITIVE_INFINITY;
  }
  if (shot === "3") {
    for (const p of game.world.planets.slice(0, 5)) p.scanned = true;
    game.charted = 5;
    game.samples = 11;
    game.fuel = 34;
    game.ship.x = game.world.beacon.x + 150;
    game.ship.y = game.world.beacon.y - 60;
    game.ship.angle = 2.6;
    game.log.push("Five worlds charted. Turning for home.");
    game.message = "Beacon in range: expedition complete";
    game.messageUntil = Number.POSITIVE_INFINITY;
  }
}
