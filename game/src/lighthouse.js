// The LIGHTHOUSE: tall, layered stone courses, a bright lamp room,
// gulls circling. It anchors the dome and fills it.
import { PALETTE } from './palette.js';

export function drawLighthouse(ctx, t) {
  const x = 420, baseY = 382, topY = 150;
  ctx.save();
  // Lamp-room glow behind the tower.
  const glow = ctx.createRadialGradient(x, topY + 8, 4, x, topY + 8, 130);
  glow.addColorStop(0, 'rgba(255, 243, 196, 0.5)');
  glow.addColorStop(1, 'rgba(255, 243, 196, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, topY + 8, 130, 0, Math.PI * 2);
  ctx.fill();
  // Tower: tapered stone courses.
  const courses = 6;
  for (let i = 0; i < courses; i++) {
    const y0 = baseY - ((baseY - topY - 30) * i) / courses;
    const y1 = baseY - ((baseY - topY - 30) * (i + 1)) / courses;
    const w0 = 46 - i * 3.4, w1 = 46 - (i + 1) * 3.4;
    ctx.fillStyle = i % 2 === 0 ? '#8a6a44' : '#f5e8c8';
    ctx.beginPath();
    ctx.moveTo(x - w0, y0);
    ctx.lineTo(x + w0, y0);
    ctx.lineTo(x + w1, y1);
    ctx.lineTo(x - w1, y1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(42, 28, 14, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  // Gallery rail.
  ctx.fillStyle = '#2a1c0e';
  ctx.fillRect(x - 34, topY + 22, 68, 6);
  // Lamp room.
  ctx.fillStyle = '#1d2c40';
  ctx.fillRect(x - 24, topY - 2, 48, 26);
  ctx.fillStyle = '#fff3c4';
  ctx.fillRect(x - 18, topY + 2, 36, 18);
  ctx.strokeStyle = '#2a1c0e';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 24, topY - 2, 48, 26);
  ctx.beginPath();
  ctx.moveTo(x - 18, topY + 2);
  ctx.lineTo(x + 18, topY + 2);
  ctx.moveTo(x - 18, topY + 20);
  ctx.lineTo(x + 18, topY + 20);
  ctx.stroke();
  // Cap and finial.
  ctx.fillStyle = '#c8442c';
  ctx.beginPath();
  ctx.moveTo(x - 28, topY - 2);
  ctx.lineTo(x + 28, topY - 2);
  ctx.lineTo(x, topY - 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x, topY - 22, 4, 0, Math.PI * 2);
  ctx.fill();
  // Gulls circling the lamp.
  ctx.strokeStyle = 'rgba(245, 232, 200, 0.9)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const a = t * 0.5 + (i * Math.PI * 2) / 3;
    const gx = x + Math.cos(a) * 78;
    const gy = topY + 30 + Math.sin(a) * 22;
    const flap = Math.sin(t * 6 + i * 2) * 4;
    ctx.beginPath();
    ctx.moveTo(gx - 8, gy);
    ctx.quadraticCurveTo(gx - 2, gy - 5 - flap, gx, gy);
    ctx.quadraticCurveTo(gx + 2, gy - 5 - flap, gx + 8, gy);
    ctx.stroke();
  }
  ctx.restore();
}
