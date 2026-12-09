// WINDMILL spinner: a dockside windmill with sails, a visible stone base
// and a shadow that grounds it. The ball spins the sails; spins feed cargo.
import { PALETTE } from './palette.js';

export function makeSpinner() {
  return {
    x: 742, y: 600, angle: 0.4, spin: 0, hits: 0, flash: 0, cool: 0,
    arm: 46,
  };
}

export function spinnerHit(sp, ball) {
  const d = Math.hypot(ball.x - sp.x, ball.y - sp.y);
  return d < sp.arm + ball.r + 4;
}

export function hitSpinner(sp, ball, state) {
  if (sp.cool > 0) return 0;
  sp.cool = 0.3;
  sp.hits += 1;
  sp.flash = 1;
  sp.spin = Math.max(sp.spin, 9);
  state.spinnerSpins += 1;
  state.tideStreak += 1;
  // A glancing hit spins the mill and nudges the ball on its way.
  const dx = ball.x - sp.x, dy = ball.y - sp.y;
  const d = Math.hypot(dx, dy) || 1;
  ball.vx += (dx / d) * 90;
  ball.vy += (dy / d) * 60;
  return 300;
}

export function updateSpinner(sp, dt) {
  sp.angle += sp.spin * dt;
  sp.spin = Math.max(0, sp.spin - dt * 6);
  sp.flash = Math.max(0, sp.flash - dt * 2);
  sp.cool = Math.max(0, sp.cool - dt);
}

export function drawSpinner(ctx, sp, t) {
  ctx.save();
  // Ground shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(sp.x + 6, sp.y + 58, 46, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Stone base.
  ctx.fillStyle = '#4a3a28';
  ctx.beginPath();
  ctx.moveTo(sp.x - 22, sp.y + 52);
  ctx.lineTo(sp.x - 14, sp.y - 6);
  ctx.lineTo(sp.x + 14, sp.y - 6);
  ctx.lineTo(sp.x + 22, sp.y + 52);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(sp.x - 16, sp.y + 18, 32, 8);
  // Sails.
  for (let i = 0; i < 4; i++) {
    const a = sp.angle + (i * Math.PI) / 2;
    const x2 = sp.x + Math.cos(a) * sp.arm;
    const y2 = sp.y + Math.sin(a) * sp.arm;
    ctx.strokeStyle = '#8a6238';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sp.x, sp.y);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    const px = Math.cos(a + Math.PI / 2), py = Math.sin(a + Math.PI / 2);
    ctx.fillStyle = sp.flash > 0 ? '#fff3c4' : '#f5e8c8';
    ctx.beginPath();
    ctx.moveTo(sp.x + px * 10, sp.y + py * 10);
    ctx.lineTo(x2 + px * 12, y2 + py * 12);
    ctx.lineTo(x2 - px * 12, y2 - py * 12);
    ctx.lineTo(sp.x - px * 10, sp.y - py * 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(90, 61, 36, 0.7)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  // Hub lamp.
  ctx.fillStyle = sp.flash > 0 ? '#fffbe8' : PALETTE.brass;
  ctx.beginPath();
  ctx.arc(sp.x, sp.y, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241708';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WINDMILL', sp.x, sp.y + 74);
  ctx.restore();
}
