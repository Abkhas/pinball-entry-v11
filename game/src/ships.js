// Near ships: two moored hulls with lit portholes that sit inside the
// playfield frame, between the background sea and the scoring features.
import { PALETTE } from './palette.js';

export function drawShips(ctx, t) {
  ctx.save();
  // Left moored hull, upper-mid.
  ctx.fillStyle = '#13273f';
  ctx.beginPath();
  ctx.moveTo(150, 700);
  ctx.lineTo(250, 700);
  ctx.lineTo(236, 726);
  ctx.lineTo(164, 726);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d2c40';
  ctx.fillRect(176, 676, 48, 24);
  ctx.fillStyle = PALETTE.brassBright;
  for (let i = 0; i < 4; i++) {
    const a = 0.5 + 0.5 * Math.sin(t * 2 + i);
    ctx.globalAlpha = 0.5 + a * 0.5;
    ctx.beginPath();
    ctx.arc(164 + i * 20, 712, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Right moored hull.
  ctx.fillStyle = '#13273f';
  ctx.beginPath();
  ctx.moveTo(650, 700);
  ctx.lineTo(750, 700);
  ctx.lineTo(736, 726);
  ctx.lineTo(664, 726);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d2c40';
  ctx.fillRect(676, 676, 48, 24);
  ctx.fillStyle = PALETTE.brassBright;
  for (let i = 0; i < 4; i++) {
    const a = 0.5 + 0.5 * Math.sin(t * 2 + i + 2);
    ctx.globalAlpha = 0.5 + a * 0.5;
    ctx.beginPath();
    ctx.arc(664 + i * 20, 712, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}
