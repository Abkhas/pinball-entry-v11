// Shaped slingshots: bollard housings with lit edges and a visible kick
// face, drawn as physical objects with depth — never plain triangles.
import { PALETTE } from './palette.js';

export function makeSlingshots() {
  return [
    {
      side: 'left',
      poly: [{ x: 185, y: 1078 }, { x: 268, y: 1148 }, { x: 252, y: 1228 }, { x: 175, y: 1168 }],
      kick: { x: 1, y: -0.55 }, flash: 0, cool: 0,
    },
    {
      side: 'right',
      poly: [{ x: 715, y: 1078 }, { x: 632, y: 1148 }, { x: 648, y: 1228 }, { x: 725, y: 1168 }],
      kick: { x: -1, y: -0.55 }, flash: 0, cool: 0,
    },
  ];
}

function centroid(poly) {
  let x = 0, y = 0;
  for (const p of poly) { x += p.x; y += p.y; }
  return { x: x / poly.length, y: y / poly.length };
}

export function slingHit(sling, ball) {
  // Point-in-polygon test against the housing face.
  const poly = sling.poly;
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x, yi = poly[i].y, xj = poly[j].x, yj = poly[j].y;
    if (((yi > ball.y) !== (yj > ball.y)) &&
      ball.x < ((xj - xi) * (ball.y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  if (!inside) return false;
  const c = centroid(poly);
  const d = Math.hypot(ball.x - c.x, ball.y - c.y);
  return d < 62;
}

export function hitSling(sling, ball, state) {
  if (sling.cool > 0) return 0;
  sling.cool = 0.4;
  sling.flash = 1;
  const k = sling.kick;
  const n = Math.hypot(k.x, k.y);
  ball.vx = (k.x / n) * 520;
  ball.vy = (k.y / n) * 520;
  state.tideStreak += 1;
  return 100;
}

export function updateSlingshots(slings, dt) {
  for (const s of slings) {
    s.flash = Math.max(0, s.flash - dt * 3);
    s.cool = Math.max(0, s.cool - dt);
  }
}

export function drawSlingshot(ctx, sling, t) {
  const poly = sling.poly;
  ctx.save();
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  poly.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x + 4, p.y + 5) : ctx.lineTo(p.x + 4, p.y + 5)));
  ctx.closePath();
  ctx.fill();
  // Bollard housing: dark iron body, brass rim, lit kick face.
  ctx.beginPath();
  poly.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.closePath();
  ctx.fillStyle = '#2e3d52';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = sling.flash > 0 ? PALETTE.brassHot : PALETTE.brass;
  ctx.stroke();
  // Kick face: the inner edge the ball strikes.
  const a = poly[1], b = poly[2];
  ctx.strokeStyle = sling.flash > 0 ? '#fffbe8' : PALETTE.brassBright;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
  // Bollard studs.
  ctx.fillStyle = PALETTE.brass;
  for (const p of [poly[0], poly[3]]) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
