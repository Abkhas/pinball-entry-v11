// SWELL nudge / tilt: nudging shakes the table and adds swell.
// Too much swell in a short window tilts the table and kills the flippers.
import { setMessage } from './state.js';

export function makeTilt() {
  return { lastNudge: -10, nudgeCount: 0 };
}

export function nudge(tilt, state, dx, dy, now) {
  if (state.tilt) return;
  if (now - tilt.lastNudge < 0.4) {
    tilt.nudgeCount += 1;
  } else {
    tilt.nudgeCount = 1;
  }
  tilt.lastNudge = now;
  state.shake = Math.min(10, state.shake + 3);
  state.swell = Math.min(100, state.swell + 22);
  if (tilt.nudgeCount >= 3 || state.swell >= 100) {
    state.tilt = true;
    state.tiltTimer = 3;
    state.swell = 0;
    setMessage(state, 'SWELL TOO HIGH — TILT!', 3);
  }
}

export function updateTilt(state, dt) {
  state.swell = Math.max(0, state.swell - dt * 6);
  state.shake = Math.max(0, state.shake - dt * 22);
  if (state.tilt) {
    state.tiltTimer -= dt;
    if (state.tiltTimer <= 0) {
      state.tilt = false;
      setMessage(state, 'SWELL SETTLES — FLIPPERS BACK', 1.6);
    }
  }
}

export function drawSwell(ctx, state) {
  ctx.save();
  ctx.fillStyle = '#8a97a8';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SWELL', 24, 1312);
  ctx.fillStyle = '#16233a';
  ctx.fillRect(70, 1306, 120, 10);
  ctx.fillStyle = state.swell > 66 ? '#e4572e' : state.swell > 33 ? '#f2b13c' : '#7fd08a';
  ctx.fillRect(70, 1306, 120 * (state.swell / 100), 10);
  ctx.strokeStyle = '#3a4a5c';
  ctx.lineWidth = 1;
  ctx.strokeRect(70, 1306, 120, 10);
  ctx.restore();
}
