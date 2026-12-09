// Background layer: night-sea gradient, distant ship silhouettes,
// harbour lights on the water, and the lighthouse beam sweep.
// Clearly BEHIND the playfield.
import { H, W } from './config.js';

export function drawBackground(ctx, t) {
  // Night-sea gradient.
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0b1526');
  g.addColorStop(0.55, '#0e2238');
  g.addColorStop(1, '#081222');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Stars.
  ctx.fillStyle = 'rgba(245, 232, 200, 0.7)';
  const stars = [
    [60, 90], [150, 60], [760, 70], [830, 130], [90, 200], [700, 180],
    [250, 80], [580, 60], [840, 260], [40, 320], [330, 70], [660, 110],
  ];
  for (const [x, y] of stars) {
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.8 + x));
    ctx.globalAlpha = tw * 0.8;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // Distant ships on the horizon.
  ctx.fillStyle = '#0a1424';
  drawShip(ctx, 120, 250, 1.1, t);
  drawShip(ctx, 700, 230, 0.8, t + 2);
  drawShip(ctx, 480, 210, 0.6, t + 4);
  // Harbour lights shimmering on the water.
  for (let i = 0; i < 26; i++) {
    const x = 60 + ((i * 137) % 780);
    const y = 240 + ((i * 61) % 90);
    const a = 0.12 + 0.1 * Math.abs(Math.sin(t * 1.4 + i));
    ctx.fillStyle = `rgba(242, 177, 60, ${a.toFixed(3)})`;
    ctx.fillRect(x, y, 3, 8 + (i % 3) * 4);
  }
  // Water shimmer bands low on the table.
  ctx.fillStyle = 'rgba(22, 50, 78, 0.5)';
  for (let i = 0; i < 5; i++) {
    const y = 1000 + i * 62;
    ctx.fillRect(40, y, 776, 3);
  }
}

function drawShip(ctx, x, y, s, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-46, 0);
  ctx.lineTo(46, 0);
  ctx.lineTo(34, 16);
  ctx.lineTo(-34, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-8, -26, 5, 26);
  ctx.fillRect(6, -18, 4, 18);
  // Masthead lamp.
  ctx.fillStyle = 'rgba(255, 217, 122, 0.9)';
  ctx.beginPath();
  ctx.arc(-5, -28, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// The beam sweeps across the dome; drawn over the background, under the art.
export function drawBeam(ctx, t) {
  const cx = 420, cy = 161;
  const ang = -0.9 + 0.9 * Math.sin(t * 0.35);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  const g = ctx.createLinearGradient(0, 0, 560, 0);
  g.addColorStop(0, 'rgba(255, 243, 196, 0.28)');
  g.addColorStop(1, 'rgba(255, 243, 196, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(560, -70);
  ctx.lineTo(560, 70);
  ctx.lineTo(0, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
