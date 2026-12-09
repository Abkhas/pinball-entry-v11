// Game over: final score, the high-score table with the new entry slotted
// in, and the restart prompt. The table always holds exactly five rows.
import { PALETTE } from './palette.js';
import { drawHighScores } from './proof.js';

export function drawGameOver(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 13, 26, 0.88)';
  ctx.fillRect(90, 380, 720, 620);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.strokeRect(90, 380, 720, 620);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText('GAME OVER', 450, 440);
  ctx.fillStyle = '#f5e8c8';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`FINAL SCORE  ${state.score.toLocaleString('en-US')}`, 450, 500);
  ctx.fillStyle = '#8a97a8';
  ctx.font = '16px sans-serif';
  ctx.fillText(`TOUR ${state.tourComplete} COMPLETE  •  JACKPOTS ${state.stats.jackpots}  •  LOCKS ${state.stats.locks}`, 450, 536);
  drawHighScores(ctx, state, 150, 580, state.score);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('PRESS R TO SAIL AGAIN', 450, 950);
  ctx.restore();
}

export function insertHighScore(state) {
  const rows = [...state.highScores, { name: 'YOU', score: state.score }];
  rows.sort((a, b) => b.score - a.score);
  state.highScores = rows.slice(0, 5);
}
