// Scoring helpers: floating popups, bonus accounting, the cargo ladder.
// LOAD -> SAIL -> GRAND REGATTA: ramps and docks load cargo, loaded cargo
// sails ships out, sailed ships light the regatta.
import { addScore, setMessage, tourLitCount } from './state.js';

export const LADDER_NAMES = ['LOAD', 'SAIL', 'REGATTA'];

export function updatePopups(state, dt) {
  for (const p of state.popups) {
    p.t += dt;
    p.y -= 34 * dt;
  }
  state.popups = state.popups.filter((p) => p.t < p.life);
  for (const f of state.flashes) f.t += dt;
  state.flashes = state.flashes.filter((f) => f.t < 0.35);
  if (state.messageTimer > 0) state.messageTimer -= dt;
}

export function flashAt(state, x, y, r = 30) {
  state.flashes.push({ x, y, r, t: 0 });
}

export function cargoRung(state) {
  // Cargo loads from ramp completions + dock lights + full HARBOR bank.
  const ramps = state.stats.ramps;
  const docks = tourLitCount(state);
  return Math.min(6, ramps + docks);
}

export function onRampComplete(state, rampName, x, y) {
  state.stats.ramps += 1;
  state.tideStreak += 1;
  const pts = addScore(state, 2500, rampName, x, y);
  const rung = cargoRung(state);
  state.cargo = rung;
  if (rung >= 6 && state.ladder === 0) {
    state.ladder = 1;
    setMessage(state, 'CARGO LOADED — SHIPS SAIL', 2.4);
  }
  return pts;
}

export function onTourComplete(state) {
  state.tourComplete += 1;
  state.ladder = 2;
  addScore(state, 50000, 'HARBOR TOUR', 450, 700);
  setMessage(state, 'HARBOR TOUR COMPLETE', 3);
}

export function onJackpot(state, x, y) {
  state.stats.jackpots += 1;
  const pts = addScore(state, state.jackpotValue, 'REGATTA JACKPOT', x, y);
  setMessage(state, `REGATTA JACKPOT ${pts.toLocaleString('en-US')}`, 3);
  state.regattaJackpot = false;
  return pts;
}

export function drawPopups(ctx, state) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const p of state.popups) {
    const a = 1 - p.t / p.life;
    ctx.globalAlpha = Math.max(0, a);
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = '#fff3c4';
    ctx.strokeStyle = 'rgba(20, 12, 4, 0.9)';
    ctx.lineWidth = 4;
    ctx.strokeText(p.text, p.x, p.y);
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.restore();
}
