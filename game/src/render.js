// All drawing: starfield, planets, ship, HUD, minimap, and screens.
import { VIEW_W, VIEW_H, WORLD_W, WORLD_H, SCAN_RANGE } from "./config.js";

export function drawWorld(ctx, game, time) {
  const { world, ship } = game;
  const camX = clamp(ship.x - VIEW_W / 2, 0, WORLD_W - VIEW_W);
  const camY = clamp(ship.y - VIEW_H / 2, 0, WORLD_H - VIEW_H);
  ctx.fillStyle = "#05070f";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (const s of world.stars) {
    const x = s.x - camX, y = s.y - camY;
    if (x < -4 || y < -4 || x > VIEW_W + 4 || y > VIEW_H + 4) continue;
    const a = 0.45 + 0.4 * Math.sin(time * 2 + s.tw);
    ctx.fillStyle = `rgba(210,225,255,${a.toFixed(2)})`;
    ctx.fillRect(x, y, s.s, s.s);
  }
  drawBeacon(ctx, world.beacon, camX, camY, time);
  for (const c of world.caches) if (!c.taken) drawCache(ctx, c, camX, camY, time);
  for (const p of world.planets) drawPlanet(ctx, p, camX, camY);
  if (game.scanTarget) {
    const p = game.scanTarget;
    ctx.strokeStyle = "rgba(120,240,200,0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x - camX, p.y - camY, p.r + 14 + 4 * Math.sin(time * 5), 0, 6.29);
    ctx.stroke();
  }
  drawShip(ctx, ship, camX, camY, game.thrusting);
  drawHud(ctx, game);
  drawMinimap(ctx, game);
  if (game.message) drawMessage(ctx, game.message);
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function drawBeacon(ctx, b, camX, camY, time) {
  const x = b.x - camX, y = b.y - camY;
  ctx.strokeStyle = "#ffd76a";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, 26 + 5 * Math.sin(time * 3), 0, 6.29); ctx.stroke();
  ctx.fillStyle = "#ffd76a";
  ctx.beginPath(); ctx.arc(x, y, 6, 0, 6.29); ctx.fill();
  ctx.font = "bold 15px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("HOME BEACON", x, y - 44);
}

function drawCache(ctx, c, camX, camY, time) {
  const x = c.x - camX, y = c.y - camY + 4 * Math.sin(time * 2.4 + c.x);
  ctx.fillStyle = "#ffb84d";
  ctx.fillRect(x - 9, y - 12, 18, 24);
  ctx.fillStyle = "#7a4a00";
  ctx.fillRect(x - 9, y - 3, 18, 5);
  ctx.fillStyle = "#ffe2ae";
  ctx.font = "bold 11px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("FUEL", x, y + 30);
}

function drawPlanet(ctx, p, camX, camY) {
  const x = p.x - camX, y = p.y - camY;
  if (x < -220 || y < -220 || x > VIEW_W + 220 || y > VIEW_H + 220) return;
  const grad = ctx.createRadialGradient(x - p.r * 0.35, y - p.r * 0.35, p.r * 0.2, x, y, p.r);
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(0.25, p.color);
  grad.addColorStop(1, "#10182e");
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.29); ctx.fill();
  if (p.ring) {
    ctx.strokeStyle = "rgba(230,220,190,0.75)";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(x, y, p.r * 1.55, p.r * 0.42, -0.35, 0, 6.29); ctx.stroke();
  }
  ctx.fillStyle = "#eaf2ff";
  ctx.font = "bold 17px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(p.name, x, y - p.r - 16);
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillStyle = p.scanned ? "#8ff0c8" : "#aebfe0";
  ctx.fillText(p.scanned ? "charted" : p.kind, x, y + p.r + 24);
}

function drawShip(ctx, ship, camX, camY, thrusting) {
  const x = ship.x - camX, y = ship.y - camY;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ship.angle);
  if (thrusting) {
    ctx.fillStyle = "#ff9a3d";
    ctx.beginPath();
    ctx.moveTo(-16, -6); ctx.lineTo(-30 - Math.random() * 8, 0); ctx.lineTo(-16, 6);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#e8eefc";
  ctx.beginPath();
  ctx.moveTo(20, 0); ctx.lineTo(-14, -11); ctx.lineTo(-8, 0); ctx.lineTo(-14, 11);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#3f7fd1";
  ctx.beginPath(); ctx.arc(5, 0, 5, 0, 6.29); ctx.fill();
  ctx.restore();
}

function drawHud(ctx, game) {
  ctx.fillStyle = "rgba(8,12,26,0.82)";
  ctx.fillRect(16, 16, 330, 118);
  ctx.strokeStyle = "#33507e";
  ctx.strokeRect(16, 16, 330, 118);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd76a";
  ctx.font = "bold 19px system-ui, sans-serif";
  ctx.fillText("VOID CARTOGRAPHER", 32, 44);
  ctx.fillStyle = "#eaf2ff";
  ctx.font = "15px system-ui, sans-serif";
  ctx.fillText(`Samples: ${game.samples}    Charted: ${game.charted}/${game.world.planets.length}`, 32, 70);
  ctx.fillText("Fuel", 32, 96);
  ctx.fillStyle = "#22314f";
  ctx.fillRect(84, 84, 200, 14);
  ctx.fillStyle = game.fuel > 25 ? "#57d97a" : "#ff5d5d";
  ctx.fillRect(84, 84, Math.max(0, game.fuel) * 2, 14);
  ctx.fillStyle = "#eaf2ff";
  ctx.fillText(`${Math.max(0, Math.round(game.fuel))}%`, 292, 96);
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillStyle = "#aebfe0";
  ctx.fillText("W thrust - A/D turn - E scan - reach planets, return home", 32, 122);
  drawLog(ctx, game);
}

function drawLog(ctx, game) {
  const x = 16, y = VIEW_H - 168;
  ctx.fillStyle = "rgba(8,12,26,0.82)";
  ctx.fillRect(x, y, 420, 152);
  ctx.strokeStyle = "#33507e";
  ctx.strokeRect(x, y, 420, 152);
  ctx.fillStyle = "#ffd76a";
  ctx.font = "bold 15px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("EXPEDITION LOG", x + 14, y + 24);
  ctx.fillStyle = "#dbe7ff";
  ctx.font = "13.5px system-ui, sans-serif";
  const lines = game.log.slice(-6);
  lines.forEach((line, i) => ctx.fillText(line, x + 14, y + 48 + i * 18));
}

function drawMinimap(ctx, game) {
  const w = 210, h = 150, x = VIEW_W - w - 16, y = 16;
  ctx.fillStyle = "rgba(8,12,26,0.85)";
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "#33507e";
  ctx.strokeRect(x, y, w, h);
  const sx = (v) => x + (v / WORLD_W) * w;
  const sy = (v) => y + (v / WORLD_H) * h;
  for (const p of game.world.planets) {
    ctx.fillStyle = p.scanned ? "#8ff0c8" : p.color;
    ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), 4, 0, 6.29); ctx.fill();
  }
  ctx.fillStyle = "#ffd76a";
  ctx.beginPath(); ctx.arc(sx(game.world.beacon.x), sy(game.world.beacon.y), 4, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(sx(game.ship.x), sy(game.ship.y), 3.5, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#aebfe0";
  ctx.font = "11px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("STAR CHART", x + 8, y + 16);
}

function drawMessage(ctx, text) {
  ctx.fillStyle = "rgba(8,12,26,0.88)";
  ctx.fillRect(VIEW_W / 2 - 320, VIEW_H - 86, 640, 52);
  ctx.strokeStyle = "#57d97a";
  ctx.strokeRect(VIEW_W / 2 - 320, VIEW_H - 86, 640, 52);
  ctx.fillStyle = "#eafff2";
  ctx.font = "bold 17px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(text, VIEW_W / 2, VIEW_H - 53);
}

export function drawTitle(ctx) {
  ctx.fillStyle = "#05070f";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd76a";
  ctx.font = "bold 64px system-ui, sans-serif";
  ctx.fillText("VOID CARTOGRAPHER", VIEW_W / 2, 250);
  ctx.fillStyle = "#eaf2ff";
  ctx.font = "24px system-ui, sans-serif";
  ctx.fillText("Chart nine unmapped worlds. Mind your fuel. Come home.", VIEW_W / 2, 310);
  ctx.font = "19px system-ui, sans-serif";
  ctx.fillStyle = "#aebfe0";
  ctx.fillText("W / mouse: thrust    A D: turn    E: scan a planet", VIEW_W / 2, 380);
  ctx.fillText("Collect samples, grab fuel caches, return to the beacon.", VIEW_W / 2, 414);
  ctx.fillStyle = "#57d97a";
  ctx.font = "bold 26px system-ui, sans-serif";
  ctx.fillText("Press ENTER to launch", VIEW_W / 2, 500);
}

export function drawEnd(ctx, game, won) {
  ctx.fillStyle = "rgba(5,7,15,0.9)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = "center";
  ctx.fillStyle = won ? "#57d97a" : "#ff5d5d";
  ctx.font = "bold 52px system-ui, sans-serif";
  ctx.fillText(won ? "EXPEDITION COMPLETE" : "ADRIFT IN THE VOID", VIEW_W / 2, 270);
  ctx.fillStyle = "#eaf2ff";
  ctx.font = "24px system-ui, sans-serif";
  ctx.fillText(`Worlds charted: ${game.charted} of ${game.world.planets.length}    Samples: ${game.samples}`, VIEW_W / 2, 340);
  ctx.font = "19px system-ui, sans-serif";
  ctx.fillStyle = "#aebfe0";
  ctx.fillText(won ? "The chart is yours. The void keeps the rest." : "Out of fuel, short of home. The stars keep your chart.", VIEW_W / 2, 390);
  ctx.fillStyle = "#ffd76a";
  ctx.font = "bold 24px system-ui, sans-serif";
  ctx.fillText("Press ENTER to fly again", VIEW_W / 2, 480);
}
