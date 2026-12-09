// Three ANCHOR locks and the GRAND REGATTA multiball.
// A ball that drops into an open anchor saucer locks; three locks open
// the regatta, and the jackpot burns on the BEACON ramp at 5x tide.
import { LEVEL, PALETTE, drawLampGlow } from './palette.js';
import { setMessage } from './state.js';

export const ANCHOR_SPOTS = [
  { x: 268, y: 486 }, { x: 450, y: 512 }, { x: 632, y: 486 },
];

export function makeLocks() {
  return ANCHOR_SPOTS.map((s) => ({
    x: s.x, y: s.y, r: 24, flash: 0,
    lamp: { level: LEVEL.ARMED, pulse: 0 },
  }));
}

export function lockCatch(locks, ball, state) {
  if (state.regatta) return -1;
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > 720) return -1;
  for (let i = 0; i < locks.length; i++) {
    if (i < state.anchors) continue;
    const l = locks[i];
    if (Math.hypot(ball.x - l.x, ball.y - l.y) < l.r) return i;
  }
  return -1;
}

export function lockBall(locks, index, state) {
  locks[index].flash = 1;
  locks[index].lamp.level = LEVEL.LOCKED;
  state.anchors += 1;
  state.stats.locks += 1;
  state.ballsInPlay = Math.max(0, state.ballsInPlay - 1);
  if (state.anchors >= 3) {
    state.regattaJackpot = true;
    setMessage(state, 'REGATTA READY — HIT BEACON', 3);
  } else {
    setMessage(state, `ANCHOR ${state.anchors}/3 LOCKED`, 2);
  }
  return 5000;
}

export function startRegatta(state, balls) {
  state.regatta = true;
  state.multiballBalls = 3;
  state.ballsInPlay = 3;
  setMessage(state, 'GRAND REGATTA — 3 BALLS!', 3);
}

export function endRegatta(state) {
  state.regatta = false;
  state.regattaJackpot = false;
  state.anchors = 0;
  state.multiballBalls = 0;
}

export function updateLocks(locks, dt, t) {
  for (const l of locks) {
    l.flash = Math.max(0, l.flash - dt * 2);
    l.lamp.pulse = 0.5 + 0.5 * Math.sin(t * 2 + l.x * 0.03);
  }
}

export function drawLock(ctx, lock, index, state, t) {
  const level = index < state.anchors ? LEVEL.LOCKED : state.regatta ? LEVEL.JACKPOT : LEVEL.ARMED;
  const lamp = { level, pulse: 0.5 + 0.5 * Math.sin(t * 2 + lock.x * 0.03) };
  drawLampGlow(ctx, lock.x, lock.y, lock.r, lamp);
  // Saucer: dark ring with an anchor glyph.
  ctx.fillStyle = '#0a1220';
  ctx.beginPath();
  ctx.arc(lock.x, lock.y, lock.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = level === LEVEL.LOCKED ? PALETTE.brassBright : PALETTE.brass;
  ctx.stroke();
  ctx.strokeStyle = index < state.anchors ? PALETTE.brassHot : '#8a97a8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(lock.x, lock.y - 4, 6, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(lock.x, lock.y - 10);
  ctx.lineTo(lock.x, lock.y + 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(lock.x - 6, lock.y + 2);
  ctx.lineTo(lock.x, lock.y + 9);
  ctx.lineTo(lock.x + 6, lock.y + 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ANCHOR', lock.x, lock.y + lock.r + 14);
  if (index < state.anchors) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(lock.x, lock.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}
