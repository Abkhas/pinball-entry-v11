// Mid-lower playfield fill: stacked crates, barrels and dock posts so no
// quadrant of the table sits empty or dark.
import { PALETTE } from './palette.js';

const CRATES = [
  { x: 180, y: 980, s: 44, r: 0.06 },
  { x: 232, y: 1004, s: 34, r: -0.1 },
  { x: 196, y: 1062, s: 30, r: 0.12 },
  { x: 660, y: 980, s: 44, r: -0.06 },
  { x: 612, y: 1004, s: 34, r: 0.1 },
  { x: 676, y: 1062, s: 30, r: -0.12 },
  { x: 452, y: 1010, s: 36, r: 0.03 },
];
const BARRELS = [
  { x: 150, y: 940, r: 18 }, { x: 740, y: 940, r: 18 }, { x: 452, y: 950, r: 16 },
];

export function drawCrates(ctx, t) {
  ctx.save();
  for (const c of CRATES) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.r);
    ctx.fillStyle = '#5a3d24';
    ctx.fillRect(-c.s / 2, -c.s / 2, c.s, c.s);
    ctx.strokeStyle = PALETTE.woodLight;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-c.s / 2, -c.s / 2, c.s, c.s);
    ctx.strokeStyle = 'rgba(42, 28, 14, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-c.s / 2, -c.s / 2);
    ctx.lineTo(c.s / 2, c.s / 2);
    ctx.moveTo(c.s / 2, -c.s / 2);
    ctx.lineTo(-c.s / 2, c.s / 2);
    ctx.stroke();
    ctx.restore();
  }
  for (const b of BARRELS) {
    ctx.fillStyle = '#6a4a28';
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r - 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r - 9, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
