// Fixed-timestep, sub-stepped circle physics: segments, circles, flippers.
import { BALL_R, GRAVITY, MAX_SPEED } from './config.js';

export function makeBall(x, y) {
  return {
    x, y, vx: 0, vy: 0, r: BALL_R,
    trail: [], spin: 0, riding: null, dead: false, saved: false,
  };
}

export function stepBall(ball, dt, walls, circles, flippers, onWall, gScale = 1) {
  ball.vy += GRAVITY * gScale * dt;
  const sp = Math.hypot(ball.vx, ball.vy);
  if (sp > MAX_SPEED) {
    ball.vx = (ball.vx / sp) * MAX_SPEED;
    ball.vy = (ball.vy / sp) * MAX_SPEED;
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  for (const w of walls) collideSegment(ball, w);
  for (const c of circles) collideCircle(ball, c);
  for (const f of flippers) collideFlipper(ball, f);
  // Flipper snap can add velocity after the cap above: cap again so a
  // fast ball can never tunnel through a wall in a single step.
  const sp2 = Math.hypot(ball.vx, ball.vy);
  if (sp2 > MAX_SPEED) {
    ball.vx = (ball.vx / sp2) * MAX_SPEED;
    ball.vy = (ball.vy / sp2) * MAX_SPEED;
  }
  ball.trail.push({ x: ball.x, y: ball.y, t: 0 });
  if (ball.trail.length > 14) ball.trail.shift();
  for (const p of ball.trail) p.t += dt;
  if (onWall) onWall(ball);
}

function collideSegment(ball, w) {
  const dx = w.x2 - w.x1, dy = w.y2 - w.y1;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((ball.x - w.x1) * dx + (ball.y - w.y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const px = w.x1 + dx * t, py = w.y1 + dy * t;
  let nx = ball.x - px, ny = ball.y - py;
  const d = Math.hypot(nx, ny);
  if (d >= ball.r || d === 0) return;
  nx /= d; ny /= d;
  ball.x = px + nx * ball.r;
  ball.y = py + ny * ball.r;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    const rest = w.rest ?? 0.3;
    ball.vx -= (1 + rest) * vn * nx;
    ball.vy -= (1 + rest) * vn * ny;
  }
}

function collideCircle(ball, c) {
  const dx = ball.x - c.x, dy = ball.y - c.y;
  const d = Math.hypot(dx, dy);
  const min = ball.r + c.r;
  if (d >= min || d === 0) return false;
  const nx = dx / d, ny = dy / d;
  ball.x = c.x + nx * min;
  ball.y = c.y + ny * min;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    const kick = c.kick ?? 0;
    const rest = c.rest ?? 0.4;
    ball.vx -= (1 + rest) * vn * nx;
    ball.vy -= (1 + rest) * vn * ny;
    if (kick > 0) {
      const sp = Math.hypot(ball.vx, ball.vy);
      const target = Math.max(sp, kick);
      const n = Math.hypot(ball.vx, ball.vy) || 1;
      ball.vx = (ball.vx / n) * target;
      ball.vy = (ball.vy / n) * target;
    }
  }
  return true;
}

function collideFlipper(ball, f) {
  const tipX = f.pivot.x + Math.cos(f.angle) * f.len;
  const tipY = f.pivot.y + Math.sin(f.angle) * f.len;
  const seg = { x1: f.pivot.x, y1: f.pivot.y, x2: tipX, y2: tipY, rest: 0.2 };
  const before = { x: ball.x, y: ball.y, vx: ball.vx, vy: ball.vy };
  collideSegment(ball, seg);
  // Flipper snap: add tip velocity while the flipper is swinging up.
  if (f.omega !== 0) {
    const dx = ball.x - f.pivot.x, dy = ball.y - f.pivot.y;
    const d = Math.hypot(dx, dy);
    if (d < f.len + ball.r + 6 && d > 4) {
      const tx = (-dy / d) * f.omega * d;
      const ty = (dx / d) * f.omega * d;
      const moved = Math.hypot(ball.x - before.x, ball.y - before.y) > 0.01;
      if (moved || Math.abs(f.omega) > 6) {
        ball.vx += tx * 0.55;
        ball.vy += ty * 0.55;
      }
    }
  }
}

export function circleHit(ball, c, pad = 0) {
  const dx = ball.x - c.x, dy = ball.y - c.y;
  return Math.hypot(dx, dy) < ball.r + c.r + pad;
}

export function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}
