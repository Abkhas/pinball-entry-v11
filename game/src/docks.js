// HARBOR TOUR: five named docks, each a drawn place with its own landmark
// and its own warm lamp colour. Hitting a dock's target lights it.
import { DOCKS } from './config.js';
import { LEVEL, PALETTE, drawLampGlow, lampColor } from './palette.js';

const DOCK_SPOTS = [
  { x: 205, y: 792, color: '#ffb347', art: 'fish' },
  { x: 330, y: 838, color: '#ffd97a', art: 'rope' },
  { x: 450, y: 806, color: '#ff9a3c', art: 'hull' },
  { x: 570, y: 838, color: '#ffe9a8', art: 'tower' },
  { x: 695, y: 792, color: '#ff7a5c', art: 'house' },
];

export function makeDocks() {
  return DOCKS.map((name, i) => ({
    name,
    x: DOCK_SPOTS[i].x, y: DOCK_SPOTS[i].y,
    color: DOCK_SPOTS[i].color, art: DOCK_SPOTS[i].art,
    lit: false, flash: 0, r: 24,
    lamp: { level: LEVEL.OFF, pulse: 0 },
  }));
}

export function dockHit(dock, ball) {
  return Math.hypot(ball.x - dock.x, ball.y - dock.y) < dock.r + ball.r + 2;
}

export function hitDock(dock, state) {
  if (dock.lit) return 0;
  dock.lit = true;
  dock.flash = 1;
  dock.lamp.level = LEVEL.LOCKED;
  state.stats.docks += 1;
  state.tideStreak += 1;
  return 1000;
}

export function tourDone(state) {
  return state.tour.every(Boolean);
}

export function updateDocks(docks, dt, t) {
  for (const d of docks) {
    d.flash = Math.max(0, d.flash - dt * 2);
    d.lamp.pulse = 0.5 + 0.5 * Math.sin(t * 2.5 + d.x * 0.05);
  }
}

function drawLandmark(ctx, dock, t) {
  const { x, y } = dock;
  ctx.save();
  ctx.strokeStyle = 'rgba(245, 232, 200, 0.85)';
  ctx.fillStyle = 'rgba(245, 232, 200, 0.85)';
  ctx.lineWidth = 2;
  if (dock.art === 'fish') {
    ctx.beginPath();
    ctx.ellipse(x, y - 4, 20, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 18, y - 4);
    ctx.lineTo(x + 28, y - 12);
    ctx.lineTo(x + 28, y + 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0b1526';
    ctx.beginPath();
    ctx.arc(x - 8, y - 6, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (dock.art === 'rope') {
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.stroke();
  } else if (dock.art === 'hull') {
    ctx.beginPath();
    ctx.moveTo(x - 24, y - 2);
    ctx.lineTo(x + 24, y - 2);
    ctx.lineTo(x + 16, y + 12);
    ctx.lineTo(x - 16, y + 12);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, y - 2);
    ctx.lineTo(x, y - 20);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y - 20);
    ctx.lineTo(x + 14, y - 12);
    ctx.lineTo(x, y - 8);
    ctx.closePath();
    ctx.fill();
  } else if (dock.art === 'tower') {
    ctx.fillRect(x - 6, y - 22, 12, 30);
    ctx.fillRect(x - 9, y - 28, 18, 7);
    ctx.fillStyle = dock.lit ? '#fff3c4' : '#8a97a8';
    ctx.beginPath();
    ctx.arc(x, y - 31, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillRect(x - 16, y - 14, 32, 22);
    ctx.beginPath();
    ctx.moveTo(x - 19, y - 14);
    ctx.lineTo(x, y - 26);
    ctx.lineTo(x + 19, y - 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0b1526';
    ctx.fillRect(x - 4, y - 2, 8, 10);
  }
  ctx.restore();
}

export function drawDock(ctx, dock, t) {
  drawLampGlow(ctx, dock.x, dock.y, dock.r, dock.lamp);
  // Plinth.
  ctx.fillStyle = dock.lit ? '#3a2c14' : '#16233a';
  ctx.beginPath();
  ctx.arc(dock.x, dock.y, dock.r + 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = dock.lit ? dock.color : '#3a4a5c';
  ctx.stroke();
  drawLandmark(ctx, dock, t);
  // Lit ring.
  if (dock.lit || dock.flash > 0) {
    ctx.strokeStyle = dock.flash > 0 ? '#fffbe8' : dock.color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(dock.x, dock.y, dock.r + 1, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = dock.lit ? PALETTE.brassBright : '#8a97a8';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const short = dock.name.split(' ')[0];
  ctx.fillText(short, dock.x, dock.y + dock.r + 20);
}
