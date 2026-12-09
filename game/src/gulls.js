// Gulls: a few birds drifting over the lower playfield, drawn as small
// dark silhouettes with a slow wing beat. They fill the sky, not the play.
export function drawGulls(ctx, t) {
  ctx.save();
  ctx.strokeStyle = 'rgba(11, 21, 38, 0.9)';
  ctx.lineWidth = 2;
  const birds = [
    { x: 220, y: 900, p: 0 }, { x: 640, y: 880, p: 2.1 }, { x: 450, y: 940, p: 4.2 },
  ];
  for (const b of birds) {
    const flap = Math.sin(t * 4 + b.p) * 3;
    const x = b.x + Math.sin(t * 0.2 + b.p) * 12;
    ctx.beginPath();
    ctx.moveTo(x - 9, b.y);
    ctx.quadraticCurveTo(x - 3, b.y - 5 - flap, x, b.y);
    ctx.quadraticCurveTo(x + 3, b.y - 5 - flap, x + 9, b.y);
    ctx.stroke();
  }
  ctx.restore();
}
