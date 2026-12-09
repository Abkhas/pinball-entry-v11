// Two named ramps with drawn paths: BEACON (coils round the lighthouse,
// feeds the regatta jackpot) and CHANNEL (dives across the mid-table,
// builds the tide). A ball that enters a mouth rides the drawn path.
import { LEVEL, PALETTE, drawLampGlow } from './palette.js';

export function makeRamps() {
  return {
    beacon: {
      name: 'BEACON', mouth: { x: 640, y: 250, r: 30 },
      path: [
        { x: 640, y: 250 }, { x: 560, y: 180 }, { x: 470, y: 150 },
        { x: 380, y: 170 }, { x: 330, y: 230 }, { x: 350, y: 300 },
        { x: 420, y: 330 }, { x: 500, y: 320 },
      ],
      exit: { x: 520, y: 360, vx: 60, vy: 320 },
      lit: true, flash: 0, lamp: { level: LEVEL.JACKPOT, pulse: 0 },
    },
    channel: {
      name: 'CHANNEL', mouth: { x: 190, y: 300, r: 30 },
      path: [
        { x: 190, y: 300 }, { x: 280, y: 380 }, { x: 400, y: 440 },
        { x: 520, y: 500 }, { x: 620, y: 580 }, { x: 660, y: 700 },
        { x: 640, y: 780 },
      ],
      exit: { x: 640, y: 800, vx: -40, vy: 380 },
      lit: false, flash: 0, lamp: { level: LEVEL.OFF, pulse: 0 },
    },
  };
}

export function rampAtMouth(ramps, ball) {
  for (const key of ['beacon', 'channel']) {
    const r = ramps[key];
    const d = Math.hypot(ball.x - r.mouth.x, ball.y - r.mouth.y);
    if (d < r.mouth.r && ball.vy < 60) return key;
  }
  return null;
}

export function startRide(ball, ramp) {
  ball.riding = { path: ramp.path, t: 0, dur: 0.85, exit: ramp.exit };
  ball.vx = 0; ball.vy = 0;
}

export function updateRide(ball, dt) {
  const ride = ball.riding;
  if (!ride) return false;
  ride.t += dt / ride.dur;
  if (ride.t >= 1) {
    ball.riding = null;
    ball.x = ride.exit.x; ball.y = ride.exit.y;
    ball.vx = ride.exit.vx; ball.vy = ride.exit.vy;
    return true;
  }
  const pts = ride.path;
  const f = ride.t * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(f));
  const u = f - i;
  ball.x = pts[i].x + (pts[i + 1].x - pts[i].x) * u;
  ball.y = pts[i].y + (pts[i + 1].y - pts[i].y) * u;
  return false;
}

export function drawRamp(ctx, ramp, t) {
  const pts = ramp.path;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // Outer rails.
  ctx.strokeStyle = ramp.lit ? PALETTE.brass : '#2c3c50';
  ctx.lineWidth = 5;
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
  // Channel bed.
  ctx.strokeStyle = ramp.lit ? 'rgba(255, 217, 122, 0.5)' : 'rgba(22, 50, 78, 0.9)';
  ctx.lineWidth = 20;
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
  // Dashed centre line.
  ctx.strokeStyle = ramp.lit ? '#fff3c4' : '#3a4a5c';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
  ctx.setLineDash([]);
  // Mouth lamp and name.
  drawLampGlow(ctx, ramp.mouth.x, ramp.mouth.y, 16, ramp.lamp);
  ctx.fillStyle = ramp.lit ? '#fff3c4' : '#5a6a7c';
  ctx.beginPath();
  ctx.arc(ramp.mouth.x, ramp.mouth.y, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = ramp.lit ? PALETTE.brassBright : '#8a97a8';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const mid = pts[Math.floor(pts.length / 2)];
  ctx.fillText(ramp.name, mid.x, mid.y - 26);
  ctx.restore();
}
