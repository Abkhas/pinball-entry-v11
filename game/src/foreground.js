// Foreground layer: dock edge, lamp spill and water shimmer drawn IN FRONT
// of the lowest playfield elements, so the depth reads in a still frame.
import { W } from './config.js';

export function drawForeground(ctx, t) {
  ctx.save();
  // Dock edge planks across the lower third.
  ctx.fillStyle = 'rgba(20, 14, 8, 0.55)';
  ctx.fillRect(24, 1180, 792, 10);
  ctx.fillStyle = 'rgba(138, 98, 56, 0.35)';
  for (let x = 24; x < 816; x += 48) {
    ctx.fillRect(x, 1180, 2, 10);
  }
  // Lamp spill pools on the lower playfield.
  const pools = [
    { x: 200, y: 1120, r: 70 }, { x: 700, y: 1120, r: 70 },
    { x: 450, y: 1080, r: 90 },
  ];
  for (const p of pools) {
    const g = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, p.r);
    g.addColorStop(0, 'rgba(242, 177, 60, 0.10)');
    g.addColorStop(1, 'rgba(242, 177, 60, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Water shimmer at the very bottom, in front of the apron edge.
  ctx.fillStyle = 'rgba(191, 227, 234, 0.08)';
  for (let i = 0; i < 8; i++) {
    const x = 60 + ((i * 173 + Math.floor(t * 20)) % 760);
    ctx.fillRect(x, 1308, 26, 2);
  }
  ctx.restore();
}
