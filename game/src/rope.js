// Rope coils, mooring bollards and netting — the working-harbour texture
// that fills the spaces between the scoring features.
import { PALETTE } from './palette.js';

const COILS = [
  { x: 300, y: 1000, r: 26 }, { x: 600, y: 1000, r: 24 }, { x: 450, y: 1080, r: 20 },
];
const BOLLARDS = [
  { x: 250, y: 1150 }, { x: 650, y: 1150 }, { x: 450, y: 1150 },
];

export function drawRope(ctx, t) {
  ctx.save();
  // Coiled rope: concentric rings.
  for (const c of COILS) {
    for (let i = 3; i >= 1; i--) {
      ctx.strokeStyle = i === 3 ? '#8a6a44' : '#c9a86a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(c.x, c.y, (c.r * i) / 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#2a1c0e';
    ctx.beginPath();
    ctx.arc(c.x, c.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Mooring bollards.
  for (const b of BOLLARDS) {
    ctx.fillStyle = '#1d2c40';
    ctx.beginPath();
    ctx.arc(b.x - 7, b.y, 7, 0, Math.PI * 2);
    ctx.arc(b.x + 7, b.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(b.x - 7, b.y, 3, 0, Math.PI * 2);
    ctx.arc(b.x + 7, b.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Netting draped across the lower mid-table.
  ctx.strokeStyle = 'rgba(191, 227, 234, 0.28)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(330 + i * 24, 1040);
    ctx.lineTo(300 + i * 24, 1120);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(330 + i * 24, 1040);
    ctx.lineTo(360 + i * 24, 1120);
    ctx.stroke();
  }
  ctx.restore();
}
