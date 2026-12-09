// Dock lamps: the warm lamp posts that line the playfield edges and tie
// the whole table to one light. Each lamp reads the shared light system.
import { PALETTE, drawLampGlow, makeLamp, LEVEL } from './palette.js';

const POSTS = [
  { x: 52, y: 700 }, { x: 52, y: 920 }, { x: 800, y: 700 }, { x: 800, y: 920 },
  { x: 250, y: 640 }, { x: 650, y: 640 },
];

export function makeLamps() {
  return POSTS.map((p) => ({ ...p, lamp: makeLamp(LEVEL.ARMED) }));
}

export function drawLamps(ctx, lamps, t) {
  ctx.save();
  for (const l of lamps) {
    l.lamp.pulse = 0.5 + 0.5 * Math.sin(t * 2 + l.x * 0.02);
    drawLampGlow(ctx, l.x, l.y - 26, 12, l.lamp);
    // Post.
    ctx.strokeStyle = '#2a1c0e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(l.x, l.y);
    ctx.lineTo(l.x, l.y - 26);
    ctx.stroke();
    // Lamp head.
    ctx.fillStyle = '#1d2c40';
    ctx.beginPath();
    ctx.moveTo(l.x - 9, l.y - 26);
    ctx.lineTo(l.x + 9, l.y - 26);
    ctx.lineTo(l.x + 5, l.y - 38);
    ctx.lineTo(l.x - 5, l.y - 38);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brassBright;
    ctx.beginPath();
    ctx.arc(l.x, l.y - 32, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
