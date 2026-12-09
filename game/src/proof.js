// Proof screen (shot 3): big numbers that sum exactly, and the high-score
// table — exactly five rows — with the current score still chasing third.
import { PALETTE } from './palette.js';

export const PROOF_LINES = [
  { label: 'CARGO LADDER', points: 180000 },
  { label: 'HARBOR TOUR', points: 120000 },
  { label: 'TIDE BONUS', points: 95000 },
  { label: 'BUMPERS', points: 45000 },
  { label: 'SKILL SHOT', points: 50000 },
  { label: 'BALL SAVE', points: 30000 },
];
// 180000 + 120000 + 95000 + 45000 + 50000 + 30000 = 520000.

export function proofTotal() {
  return PROOF_LINES.reduce((s, l) => s + l.points, 0);
}

export function drawProof(ctx, state) {
  const x0 = 150, y0 = 520, w = 600;
  ctx.save();
  ctx.fillStyle = 'rgba(6, 13, 26, 0.94)';
  ctx.fillRect(x0 - 20, y0 - 60, w + 40, 350);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.strokeRect(x0 - 20, y0 - 60, w + 40, 350);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('BALL 2 — PROOF OF PLAY', 450, y0 - 30);
  let y = y0 + 8;
  ctx.font = 'bold 18px sans-serif';
  for (const line of PROOF_LINES) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f5e8c8';
    ctx.fillText(line.label, x0, y);
    ctx.textAlign = 'right';
    ctx.fillText(line.points.toLocaleString('en-US'), x0 + w, y);
    y += 26;
  }
  ctx.strokeStyle = 'rgba(242, 177, 60, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x0, y - 8);
  ctx.lineTo(x0 + w, y - 8);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('TOTAL', x0, y + 12);
  ctx.textAlign = 'right';
  ctx.fillText(proofTotal().toLocaleString('en-US'), x0 + w, y + 12);
  ctx.restore();
}

export function drawHighScores(ctx, state, x0, y0, currentScore) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('HIGH SCORES', x0 + 300, y0);
  const merged = [...state.highScores];
  if (!merged.some((r) => r.name === 'YOU')) {
    merged.push({ name: 'YOU', score: currentScore });
  }
  merged.sort((a, b) => b.score - a.score);
  const rows = merged.slice(0, 5);
  let y = y0 + 32;
  ctx.font = 'bold 17px sans-serif';
  rows.forEach((row, i) => {
    const isYou = currentScore === row.score;
    const name = isYou ? 'YOU' : row.name;
    const score = isYou ? currentScore : row.score;
    ctx.textAlign = 'left';
    ctx.fillStyle = isYou ? PALETTE.brassHot : '#f5e8c8';
    ctx.fillText(`${i + 1}.  ${name}`, x0, y);
    ctx.textAlign = 'right';
    ctx.fillText(score.toLocaleString('en-US'), x0 + 600, y);
    y += 28;
  });
  ctx.restore();
}
