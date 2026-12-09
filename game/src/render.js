// Draw order: background -> beam -> ships -> lighthouse -> ramps -> docks
// -> targets -> locks -> bumpers -> spinner -> crates/rope/gulls/lamps
// -> slingshots -> plunger -> flippers -> balls -> particles -> foreground
// -> HUD -> apron -> popups -> proof / game over.
import { W } from './config.js';
import { drawBackground, drawBeam } from './background.js';
import { drawTableRim, drawOrbitLane } from './table.js';
import { drawLighthouse } from './lighthouse.js';
import { drawShips } from './ships.js';
import { drawRamp } from './ramps.js';
import { drawDock } from './docks.js';
import { drawTargets } from './targets.js';
import { drawLock } from './locks.js';
import { drawBumper } from './bumpers.js';
import { drawSpinner } from './spinner.js';
import { drawCrates } from './crates.js';
import { drawRope } from './rope.js';
import { drawGulls } from './gulls.js';
import { drawLamps } from './lamps.js';
import { drawSlingshot } from './slingshots.js';
import { drawPlunger } from './plunger.js';
import { drawFlipper } from './flippers.js';
import { drawBall } from './ball.js';
import { drawParticles } from './particles.js';
import { drawForeground } from './foreground.js';
import { drawHUD, drawApron } from './hud.js';
import { drawPopups } from './score.js';
import { drawProof, drawHighScores } from './proof.js';
import { drawGameOver } from './gameover.js';
import { drawSwell } from './tilt.js';

export function draw(ctx, game) {
  const t = game.time;
  const s = game.state;
  ctx.save();
  if (s.shake > 0) {
    ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
  }
  drawBackground(ctx, t);
  drawBeam(ctx, t);
  drawTableRim(ctx);
  drawOrbitLane(ctx);
  drawShips(ctx, t);
  drawLighthouse(ctx, t);
  drawRamp(ctx, game.ramps.beacon, t);
  drawRamp(ctx, game.ramps.channel, t);
  for (const d of game.docks) drawDock(ctx, d, t);
  drawTargets(ctx, game.targets, t);
  game.locks.forEach((l, i) => drawLock(ctx, l, i, s, t));
  for (const b of game.bumpers) drawBumper(ctx, b, t);
  drawSpinner(ctx, game.spinner, t);
  drawCrates(ctx, t);
  drawRope(ctx, t);
  drawGulls(ctx, t);
  drawLamps(ctx, game.lamps, t);
  for (const sl of game.slingshots) drawSlingshot(ctx, sl, t);
  drawPlunger(ctx, game.plunger, t);
  drawFlipper(ctx, game.flippers.left);
  drawFlipper(ctx, game.flippers.right);
  // Aim guide (shot 2): faint dashed line from the cradled ball to BEACON.
  if (game.shotMode === 2) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 243, 196, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(450, 1210);
    ctx.lineTo(640, 260);
    ctx.stroke();
    ctx.restore();
  }
  for (const b of game.balls) drawBall(ctx, b, t);
  drawParticles(ctx, game.particles);
  drawForeground(ctx, t);
  drawHUD(ctx, s);
  drawApron(ctx, s);
  drawSwell(ctx, s);
  drawPopups(ctx, s);
  if (game.showProof) {
    drawProof(ctx, s);
    drawHighScores(ctx, s, 150, 915, s.score);
  }
  if (s.phase === 'gameover') drawGameOver(ctx, s);
  if (s.phase === 'attract') {
    ctx.save();
    ctx.fillStyle = 'rgba(6, 13, 26, 0.72)';
    ctx.fillRect(150, 600, 600, 180);
    ctx.strokeStyle = '#f2b13c';
    ctx.lineWidth = 3;
    ctx.strokeRect(150, 600, 600, 180);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('HARBOURLIGHT', 450, 660);
    ctx.fillStyle = '#f5e8c8';
    ctx.font = '18px sans-serif';
    ctx.fillText('Load the cargo. Sail the ships. Light the regatta.', 450, 700);
    ctx.fillStyle = '#f2b13c';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('PRESS SPACE TO LAUNCH', 450, 744);
    ctx.restore();
  }
  ctx.restore();
}
