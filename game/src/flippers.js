// Flippers: brass-edged paddles with a snap. Angles in canvas radians (y down).
// Left rest 30deg below horizontal, up -28deg; right mirrored.
import { FLIPPER_LEN, FLIPPER_LEFT, FLIPPER_RIGHT } from './config.js';
import { PALETTE } from './palette.js';

export function makeFlippers() {
  return {
    left: {
      pivot: { ...FLIPPER_LEFT }, len: FLIPPER_LEN,
      rest: (30 * Math.PI) / 180, up: (-28 * Math.PI) / 180,
      angle: (30 * Math.PI) / 180, omega: 0, pressed: false, side: 'left',
    },
    right: {
      pivot: { ...FLIPPER_RIGHT }, len: FLIPPER_LEN,
      rest: (150 * Math.PI) / 180, up: (208 * Math.PI) / 180,
      angle: (150 * Math.PI) / 180, omega: 0, pressed: false, side: 'right',
    },
  };
}

const SWING = 26; // rad/s toward the up position
const RETURN = 14;

export function updateFlipper(f, dt) {
  const target = f.pressed ? f.up : f.rest;
  const speed = f.pressed ? SWING : RETURN;
  const diff = target - f.angle;
  const step = Math.sign(diff) * Math.min(Math.abs(diff), speed * dt);
  f.omega = step / dt;
  f.angle += step;
  if (Math.abs(diff) < 0.001) f.omega = 0;
}

export function tip(f) {
  return {
    x: f.pivot.x + Math.cos(f.angle) * f.len,
    y: f.pivot.y + Math.sin(f.angle) * f.len,
  };
}

export function drawFlipper(ctx, f) {
  const t = tip(f);
  const nx = -(t.y - f.pivot.y) / f.len;
  const ny = (t.x - f.pivot.x) / f.len;
  ctx.save();
  ctx.lineCap = 'round';
  // Body: dark wood core with a brass edge.
  ctx.strokeStyle = '#2a1c0e';
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(f.pivot.x, f.pivot.y);
  ctx.lineTo(t.x, t.y);
  ctx.stroke();
  ctx.strokeStyle = '#7a5228';
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(f.pivot.x, f.pivot.y);
  ctx.lineTo(t.x, t.y);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(f.pivot.x + nx * 9, f.pivot.y + ny * 9);
  ctx.lineTo(t.x + nx * 9, t.y + ny * 9);
  ctx.stroke();
  // Pivot bolt.
  ctx.fillStyle = PALETTE.brassBright;
  ctx.beginPath();
  ctx.arc(f.pivot.x, f.pivot.y, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1c0e';
  ctx.beginPath();
  ctx.arc(f.pivot.x, f.pivot.y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
