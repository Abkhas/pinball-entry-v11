// The brass lantern-ball: near-white amber core, warm halo, motion trail.
// It is drawn to be the brightest object on the table in every frame.
import { PALETTE } from './palette.js';

export function drawBall(ctx, ball, t) {
  // Motion trail: wider gaps read as speed.
  const trail = ball.trail;
  for (let i = 0; i < trail.length; i++) {
    const p = trail[i];
    const age = p.t;
    if (age > 0.28) continue;
    const a = (1 - age / 0.28) * 0.4;
    const r = ball.r * (0.55 + 0.45 * (1 - age / 0.28));
    ctx.fillStyle = `rgba(255, 201, 92, ${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const x = ball.x, y = ball.y;
  // Soft shadow, displaced down-right, kept subtle.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x + 4, y + 5, ball.r * 0.9, ball.r * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  // Halo.
  const halo = ctx.createRadialGradient(x, y, ball.r * 0.3, x, y, ball.r * 3.4);
  halo.addColorStop(0, 'rgba(255, 226, 140, 0.55)');
  halo.addColorStop(0.5, 'rgba(242, 177, 60, 0.22)');
  halo.addColorStop(1, 'rgba(242, 177, 60, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, ball.r * 3.4, 0, Math.PI * 2);
  ctx.fill();
  // Brass body.
  const body = ctx.createRadialGradient(x - 4, y - 5, 1, x, y, ball.r);
  body.addColorStop(0, '#fffbe8');
  body.addColorStop(0.35, '#ffe9a8');
  body.addColorStop(0.75, '#f2b13c');
  body.addColorStop(1, '#a86f14');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(x, y, ball.r, 0, Math.PI * 2);
  ctx.fill();
  // Lantern ribs and hot core.
  ctx.strokeStyle = 'rgba(122, 82, 20, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x, y, ball.r * 0.62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 251, 232, 0.95)';
  ctx.beginPath();
  ctx.arc(x - 2, y - 3, ball.r * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90, 61, 36, 0.8)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x, y, ball.r, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawBallOnFlipper(ctx, x, y) {
  drawBall(ctx, { x, y, r: 11, trail: [] }, 0);
}
