// Three BUOY pop bumpers: striped harbour buoys that flash and pay.
// Each hit feeds the tide meter and the cargo ladder.
import { LEVEL, PALETTE, drawLampGlow, lampColor } from './palette.js';

export function makeBumpers() {
  return [
    { x: 300, y: 392, r: 34, hits: 0, flash: 0, cool: 0, lamp: { level: LEVEL.ARMED, pulse: 0 }, label: 'BUOY' },
    { x: 450, y: 340, r: 34, hits: 0, flash: 0, cool: 0, lamp: { level: LEVEL.ARMED, pulse: 0 }, label: 'BUOY' },
    { x: 600, y: 392, r: 34, hits: 0, flash: 0, cool: 0, lamp: { level: LEVEL.ARMED, pulse: 0 }, label: 'BUOY' },
  ];
}

export function bumperCircle(b) {
  return { x: b.x, y: b.y, r: b.r, rest: 0.4, kick: 460 };
}

export function hitBumper(b, state) {
  if (b.cool > 0) return 0;
  b.cool = 0.25;
  b.hits += 1;
  b.flash = 1;
  b.lamp.level = LEVEL.LOCKED;
  state.buoyHits += 1;
  state.stats.bumpers += 1;
  state.tideStreak += 1;
  return 250;
}

export function updateBumpers(bumpers, dt, t) {
  for (const b of bumpers) {
    b.flash = Math.max(0, b.flash - dt * 3);
    b.cool = Math.max(0, b.cool - dt);
    b.lamp.pulse = 0.5 + 0.5 * Math.sin(t * 3 + b.x);
    if (b.flash <= 0 && b.hits > 0) b.lamp.level = LEVEL.ARMED;
  }
}

export function drawBumper(ctx, b, t) {
  drawLampGlow(ctx, b.x, b.y, b.r, b.lamp);
  // Buoy body: red-white striped cone cap over a dark hull.
  ctx.save();
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
  ctx.fillStyle = b.flash > 0 ? '#fff3c4' : '#1d2c40';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = b.flash > 0 ? PALETTE.brassHot : PALETTE.brass;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r - 5, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#c8442c';
  ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 0.7);
  ctx.fillStyle = '#f5e8c8';
  ctx.fillRect(b.x - b.r, b.y - b.r * 0.3, b.r * 2, b.r * 0.6);
  ctx.fillStyle = '#c8442c';
  ctx.fillRect(b.x - b.r, b.y + b.r * 0.3, b.r * 2, b.r * 0.7);
  // Centre lamp.
  ctx.fillStyle = b.flash > 0 ? '#fffbe8' : lampColor(b.lamp);
  ctx.beginPath();
  ctx.arc(b.x, b.y, 10 + b.flash * 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1c0e';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('250', b.x, b.y + b.r + 13);
  ctx.restore();
}
