// Table geometry: outer walls, dome arc, plunger lane, inlane guides.
// The dome arc doubles as the orbit the launched ball travels.
import { W } from './config.js';

function arcSegments(cx, cy, r, a0, a1, step = 12) {
  const segs = [];
  let prev = null;
  for (let a = a0; a <= a1 + 0.001; a += step) {
    const rad = (a * Math.PI) / 180;
    const p = { x: cx + Math.cos(rad) * r, y: cy + Math.sin(rad) * r };
    if (prev) segs.push({ x1: prev.x, y1: prev.y, x2: p.x, y2: p.y, rest: 0.35 });
    prev = p;
  }
  return segs;
}

export function buildWalls() {
  const walls = [];
  // Dome arc: from left wall over the lighthouse to the plunger lane.
  walls.push(...arcSegments(420, 470, 380, 180, 360));
  // Left outer wall.
  walls.push({ x1: 40, y1: 470, x2: 40, y2: 1060, rest: 0.3 });
  // Left outlane floor: guides the ball toward the left flipper or outlane.
  walls.push({ x1: 40, y1: 1060, x2: 150, y2: 1160, rest: 0.3 });
  walls.push({ x1: 150, y1: 1160, x2: 235, y2: 1235, rest: 0.3 });
  // Left inlane guide.
  walls.push({ x1: 175, y1: 1060, x2: 175, y2: 1140, rest: 0.3 });
  walls.push({ x1: 175, y1: 1140, x2: 262, y2: 1225, rest: 0.3 });
  // Plunger lane divider, top to bottom.
  walls.push({ x1: 816, y1: 120, x2: 816, y2: 1060, rest: 0.3 });
  walls.push({ x1: 816, y1: 1060, x2: 745, y2: 1160, rest: 0.3 });
  walls.push({ x1: 745, y1: 1160, x2: 660, y2: 1235, rest: 0.3 });
  // Right inlane guide.
  walls.push({ x1: 720, y1: 1060, x2: 720, y2: 1140, rest: 0.3 });
  walls.push({ x1: 720, y1: 1140, x2: 633, y2: 1225, rest: 0.3 });
  // Right outer wall below the lane.
  walls.push({ x1: 876, y1: 120, x2: 876, y2: 1180, rest: 0.3 });
  walls.push({ x1: 876, y1: 1180, x2: 816, y2: 1240, rest: 0.3 });
  // Apron floor stops a ball that slips past the flippers at the edges.
  walls.push({ x1: 24, y1: 1330, x2: 300, y2: 1330, rest: 0.2 });
  walls.push({ x1: 600, y1: 1330, x2: 876, y2: 1330, rest: 0.2 });
  return walls;
}

// Static playfield circles the ball bounces off (not scoring bumpers).
export function buildStaticCircles() {
  return [
    { x: 420, y: 300, r: 52, rest: 0.5, kick: 0 }, // lighthouse base ring
    { x: 140, y: 880, r: 26, rest: 0.45, kick: 0 }, // dock post
    { x: 760, y: 880, r: 26, rest: 0.45, kick: 0 }, // dock post
  ];
}

// The lane the ball travels when launched: up the plunger lane, over the
// dome on its own curved channel, down the left side.
export function orbitPath() {
  return [
    { x: 846, y: 150 }, { x: 770, y: 108 }, { x: 680, y: 92 },
    { x: 580, y: 96 }, { x: 490, y: 108 }, { x: 420, y: 114 },
    { x: 340, y: 140 }, { x: 260, y: 190 }, { x: 180, y: 280 },
    { x: 110, y: 380 }, { x: 70, y: 470 }, { x: 60, y: 600 },
    { x: 60, y: 750 }, { x: 60, y: 900 },
  ];
}

// The visible orbit channel: rails and a bed over the dome, so the launched
// ball reads as travelling in a lane, not flying over the rim.
export function drawOrbitLane(ctx) {
  const pts = orbitPath();
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#5a3d24';
  ctx.lineWidth = 26;
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
  ctx.strokeStyle = '#16324e';
  ctx.lineWidth = 18;
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
  ctx.strokeStyle = 'rgba(242, 177, 60, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
  ctx.restore();
}

// The visible table rim: dome arc, side walls and the plunger divider,
// drawn as a brass-edged wooden rail so the table reads as a place.
export function drawTableRim(ctx) {
  ctx.save();
  ctx.lineCap = 'round';
  // Dome arc.
  ctx.strokeStyle = '#5a3d24';
  ctx.lineWidth = 12;
  ctx.beginPath();
  for (let a = 180; a <= 360; a += 6) {
    const rad = (a * Math.PI) / 180;
    const x = 420 + Math.cos(rad) * 380;
    const y = 470 + Math.sin(rad) * 380;
    if (a === 180) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = '#f2b13c';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let a = 180; a <= 360; a += 6) {
    const rad = (a * Math.PI) / 180;
    const x = 420 + Math.cos(rad) * 380;
    const y = 470 + Math.sin(rad) * 380;
    if (a === 180) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // Side walls and lane divider.
  const rails = [
    [40, 470, 40, 1060], [876, 120, 876, 1180], [816, 120, 816, 1060],
  ];
  for (const [x1, y1, x2, y2] of rails) {
    ctx.strokeStyle = '#5a3d24';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(242, 177, 60, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.restore();
}
