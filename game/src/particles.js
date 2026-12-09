// Particles: lantern sparks, spray, and the flash rings on big hits.
// Purely visual; never affects scoring.
export function makeParticles() {
  return [];
}

export function burst(particles, x, y, n = 14, color = '#ffd97a') {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 60 + Math.random() * 220;
    particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
      t: 0, life: 0.5 + Math.random() * 0.5, color, r: 1.5 + Math.random() * 2.5,
    });
  }
}

export function spray(particles, x, y) {
  burst(particles, x, y, 8, '#bfe3ea');
}

export function updateParticles(particles, dt) {
  for (const p of particles) {
    p.t += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 300 * dt;
  }
  return particles.filter((p) => p.t < p.life);
}

export function drawParticles(ctx, particles) {
  ctx.save();
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
