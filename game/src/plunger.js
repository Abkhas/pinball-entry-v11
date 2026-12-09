// Plunger: the launch lane on the right with marked skill-shot tiers.
// Hold to charge, release to launch; the charge at release picks the tier.
import { PLUNGE_X0, PLUNGE_X1, SKILL_TIERS } from './config.js';
import { PALETTE } from './palette.js';
import { addScore, setMessage } from './state.js';

export function makePlunger() {
  return { charge: 0, charging: false, dir: 1, launched: false };
}

export function updatePlunger(pl, dt) {
  if (!pl.charging) return;
  pl.charge += pl.dir * dt * 1.4;
  if (pl.charge >= 1) { pl.charge = 1; pl.dir = -1; }
  if (pl.charge <= 0) { pl.charge = 0; pl.dir = 1; }
}

export function launchPower(pl) {
  return pl.charge;
}

export function skillTier(charge) {
  return SKILL_TIERS.find((t) => charge >= t.min && charge < t.max) ?? SKILL_TIERS[0];
}

export function awardSkillShot(state, charge) {
  const tier = skillTier(charge);
  state.skillShot = tier.label;
  const pts = addScore(state, tier.points, 'SKILL SHOT', 846, 300);
  setMessage(state, `SKILL SHOT — ${tier.label} ${pts.toLocaleString('en-US')}`, 2.4);
  return pts;
}

export function drawPlunger(ctx, pl, t) {
  const x0 = PLUNGE_X0 + 8, x1 = PLUNGE_X1 - 8;
  ctx.save();
  // Lane.
  ctx.fillStyle = '#0a1220';
  ctx.fillRect(x0 - 4, 120, x1 - x0 + 8, 1060);
  // Skill-shot tier bands on the lane wall.
  const bands = [
    { y0: 180, y1: 300, color: '#7fd08a', label: 'FULL SAIL' },
    { y0: 300, y1: 430, color: '#ffd97a', label: 'LANTERN LIT' },
    { y0: 430, y1: 560, color: '#ffb347', label: 'FAIR WIND' },
    { y0: 560, y1: 700, color: '#5a6a7c', label: 'LOW TIDE' },
  ];
  for (const b of bands) {
    ctx.fillStyle = b.color;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(x1 - 6, b.y0, 6, b.y1 - b.y0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = b.color;
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.save();
    ctx.translate(x1 - 14, (b.y0 + b.y1) / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(b.label, 0, 0);
    ctx.restore();
  }
  // Charge meter.
  const meterH = 200;
  const my = 1180 - meterH;
  ctx.fillStyle = '#16233a';
  ctx.fillRect(x0 + 6, my, 14, meterH);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x0 + 6, my + meterH * (1 - pl.charge), 14, meterH * pl.charge);
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x0 + 6, my, 14, meterH);
  // Plunger spring + handle at the bottom of the lane.
  const pull = pl.charge * 34;
  ctx.strokeStyle = '#8a97a8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let y = 1200 + pull; y < 1240 + pull; y += 6) {
    ctx.moveTo(x0 + 8, y);
    ctx.lineTo(x1 - 8, y + 3);
  }
  ctx.stroke();
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(x0 + 4, 1240 + pull, x1 - x0 - 8, 16);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SKILL SHOT', (x0 + x1) / 2, 108);
  ctx.restore();
}
