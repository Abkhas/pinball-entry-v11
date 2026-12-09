// HUD: score, tide, ball, cargo ladder, and the message banner.
// Drawn in the table's own chrome so it survives the thumbnail.
import { HUD_H, W } from './config.js';
import { PALETTE } from './palette.js';
import { LADDER_NAMES } from './score.js';
import { tideLevel } from './state.js';

export function drawHUD(ctx, state) {
  ctx.save();
  // Top bar.
  ctx.fillStyle = '#0a1220';
  ctx.fillRect(0, 0, W, HUD_H);
  ctx.fillStyle = 'rgba(242, 177, 60, 0.25)';
  ctx.fillRect(0, HUD_H - 2, W, 2);
  // Title.
  ctx.fillStyle = PALETTE.brass;
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('HARBOURLIGHT', 16, 20);
  ctx.fillStyle = '#8a97a8';
  ctx.font = '12px sans-serif';
  ctx.fillText('WORKING HARBOR AT NIGHT', 16, 40);
  // Score, centre.
  ctx.fillStyle = '#f5e8c8';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.score.toLocaleString('en-US'), W / 2, 22);
  // Tide, right of score.
  const tl = tideLevel(state);
  ctx.fillStyle = tl >= 2 ? PALETTE.brassBright : '#8a97a8';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`TIDE x${state.tide}`, W - 180, 22);
  // Ball count.
  ctx.fillStyle = '#f5e8c8';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(`BALL ${state.ball}`, W - 16, 22);
  ctx.fillStyle = '#8a97a8';
  ctx.font = '11px sans-serif';
  ctx.fillText(state.regatta ? 'REGATTA' : LADDER_NAMES[state.ladder], W - 16, 42);
  // Cargo pips under the score.
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i < state.cargo ? PALETTE.brass : '#26313f';
    ctx.beginPath();
    ctx.arc(W / 2 - 50 + i * 20, HUD_H - 6, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Message banner: left-aligned under the HUD, clear of the lighthouse.
  if (state.messageTimer > 0 && state.message) {
    const a = Math.min(1, state.messageTimer);
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(10, 18, 32, 0.92)';
    ctx.font = 'bold 15px sans-serif';
    const w = ctx.measureText(state.message).width + 36;
    ctx.fillRect(60, 66, w, 30);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.strokeRect(60, 66, w, 30);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.textAlign = 'left';
    ctx.fillText(state.message, 78, 82);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export function drawApron(ctx, state) {
  ctx.save();
  // Apron: dark dock boards with the save + regatta lamps.
  ctx.fillStyle = '#0d1626';
  ctx.fillRect(0, 1330, W, 70);
  ctx.fillStyle = 'rgba(242, 177, 60, 0.25)';
  ctx.fillRect(0, 1330, W, 2);
  ctx.fillStyle = '#8a97a8';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const save = state.ballSave > 0
    ? `HARBOUR LIGHT ${Math.ceil(state.ballSave)}s`
    : state.ballSaveUsed ? 'HARBOUR LIGHT SPENT' : 'HARBOUR LIGHT READY';
  ctx.fillText(save, 200, 1362);
  ctx.fillStyle = state.regattaJackpot ? PALETTE.brassHot : '#8a97a8';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(
    state.regattaJackpot ? `GRAND REGATTA JACKPOT ${state.jackpotValue.toLocaleString('en-US')}` : 'GRAND REGATTA — LOCK 3 ANCHORS',
    620, 1362,
  );
  ctx.fillStyle = '#5a6a7c';
  ctx.font = '11px sans-serif';
  ctx.fillText('Z / ← LEFT FLIPPER      / / → RIGHT FLIPPER      ↓ PLUNGER      N NUDGE', 450, 1386);
  ctx.restore();
}
