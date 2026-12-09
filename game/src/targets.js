// H-A-R-B-O-R drop-target bank: six big glyphs on a crate rack, left side.
// Knocking all six down lights the cargo ladder's next rung.
import { HARBOR_LETTERS } from './config.js';
import { LEVEL, PALETTE, drawLampGlow } from './palette.js';

export function makeTargets() {
  return HARBOR_LETTERS.map((letter, i) => ({
    letter,
    x: 62, y: 500 + i * 46, w: 58, h: 40,
    down: false, flash: 0,
    lamp: { level: LEVEL.OFF, pulse: 0 },
  }));
}

export function targetRect(t) {
  return { x: t.x, y: t.y + (t.down ? 14 : 0), w: t.w, h: t.h - (t.down ? 14 : 0) };
}

export function hitTarget(t, state) {
  if (t.down) return 0;
  t.down = true;
  t.flash = 1;
  t.lamp.level = LEVEL.LOCKED;
  state.stats.targets += 1;
  state.tideStreak += 1;
  return 500;
}

export function bankComplete(targets) {
  return targets.every((t) => t.down);
}

export function resetBank(targets) {
  for (const t of targets) {
    t.down = false;
    t.flash = 0;
    t.lamp.level = LEVEL.OFF;
  }
}

export function updateTargets(targets, dt) {
  for (const t of targets) t.flash = Math.max(0, t.flash - dt * 2.5);
}

export function drawTargets(ctx, targets, t) {
  ctx.save();
  // Crate rack behind the bank.
  ctx.fillStyle = '#3a2812';
  ctx.fillRect(52, 488, 78, 292);
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 3;
  ctx.strokeRect(52, 488, 78, 292);
  ctx.strokeStyle = 'rgba(138, 98, 56, 0.6)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(52, 488 + i * 48);
    ctx.lineTo(130, 488 + i * 48);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HARBOR', 91, 470);
  for (const tg of targets) {
    const r = targetRect(tg);
    drawLampGlow(ctx, r.x + r.w / 2, r.y + r.h / 2, 14, tg.lamp);
    ctx.fillStyle = tg.down ? '#1a2636' : tg.flash > 0 ? '#fff3c4' : '#f2b13c';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = tg.down ? '#2c3c50' : '#7a5228';
    ctx.lineWidth = 2;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    if (!tg.down) {
      ctx.fillStyle = '#241708';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(tg.letter, r.x + r.w / 2, r.y + r.h / 2 + 1);
    }
  }
  ctx.restore();
}
