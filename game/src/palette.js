// One shared light-level system: every lamp on the table reads its state
// from here, so lit and unlit always mean the same thing everywhere.
// Levels: 0 off (dim slate), 1 armed (warm amber), 2 locked (bright gold + glow),
// 3 jackpot (near-white amber, the loudest light on the table).
export const LEVEL = { OFF: 0, ARMED: 1, LOCKED: 2, JACKPOT: 3 };

export const PALETTE = {
  night: '#0b1526',
  nightDeep: '#060d1a',
  sea: '#0e2238',
  seaLight: '#16324e',
  wood: '#5a3d24',
  woodLight: '#8a6238',
  rope: '#c9a86a',
  brass: '#f2b13c',
  brassBright: '#ffd97a',
  brassHot: '#fff3c4',
  slate: '#3a4a5c',
  slateDim: '#26313f',
  cream: '#f5e8c8',
  red: '#e4572e',
  green: '#7fd08a',
  foam: '#bfe3ea',
};

const FILL = ['#26313f', '#b97c1e', '#f2b13c', '#fff3c4'];
const GLOW = ['rgba(242,177,60,0)', 'rgba(242,177,60,0.25)', 'rgba(242,177,60,0.5)', 'rgba(255,243,196,0.75)'];
const STROKE = ['#3a4a5c', '#d99a2b', '#ffd97a', '#fff3c4'];

export function lampFill(level) { return FILL[level] ?? FILL[0]; }
export function lampGlow(level) { return GLOW[level] ?? GLOW[0]; }
export function lampStroke(level) { return STROKE[level] ?? STROKE[0]; }

// A lamp object: { level, pulse } — pulse 0..1 drives a soft breathing glow.
export function makeLamp(level = 0) { return { level, pulse: 0 }; }
export function lampColor(lamp) {
  if (lamp.level === 0) return PALETTE.slateDim;
  if (lamp.level === 1) return '#d99a2b';
  if (lamp.level === 2) return PALETTE.brass;
  return PALETTE.brassHot;
}
export function drawLampGlow(ctx, x, y, r, lamp) {
  if (lamp.level === 0) return;
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 3.2);
  const a = 0.35 + 0.25 * lamp.pulse;
  g.addColorStop(0, `rgba(255,217,122,${a})`);
  g.addColorStop(1, 'rgba(255,217,122,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 3.2, 0, Math.PI * 2);
  ctx.fill();
}
