// Staged screenshot states: four shots, one game, every number consistent.
// Scores 95,000 -> 310,000 -> 520,000 (proof) -> 980,000 (multiball);
// ball 1 -> 2 -> 2 -> 3; tour, harbor, anchors and tide all progress.
import { makeBall } from './physics.js';
import { proofTotal } from './proof.js';

function stageCommon(game, o) {
  const s = game.state;
  s.score = o.score;
  s.ball = o.ball;
  s.ballsLeft = 4 - o.ball;
  s.tide = o.tide;
  s.tideStreak = o.tideStreak;
  s.cargo = o.cargo;
  s.ladder = o.ladder;
  s.tourComplete = o.tourComplete;
  s.anchors = o.anchors;
  s.regatta = o.regatta;
  s.regattaJackpot = o.regattaJackpot;
  s.beaconLit = true;
  s.channelLit = o.channelLit;
  s.ballSave = o.ballSave;
  s.ballSaveUsed = o.ballSaveUsed;
  s.message = o.message;
  s.messageTimer = 99;
  game.docks.forEach((d, i) => {
    d.lit = o.tour[i];
    d.lamp.level = o.tour[i] ? 2 : 0;
  });
  game.targets.forEach((t, i) => {
    t.down = o.harborDown[i];
    t.lamp.level = o.harborDown[i] ? 2 : 0;
  });
  game.locks.forEach((l, i) => {
    l.lamp.level = i < o.anchors ? 2 : 1;
  });
  game.ramps.beacon.lit = true;
  game.ramps.beacon.lamp.level = o.regattaJackpot ? 3 : 2;
  game.ramps.channel.lit = o.channelLit;
  game.ramps.channel.lamp.level = o.channelLit ? 1 : 0;
  game.spinner.spins = o.spinnerSpins;
  game.spinner.angle = o.spinnerAngle;
  game.spinner.spin = o.spinnerSpin;
  game.plunger.charge = o.plunger;
}

export function stageShot(game, n) {
  game.shotMode = n;
  game.state.phase = 'playing';
  const balls = [];
  if (n === 1) {
    stageCommon(game, {
      score: 95000, ball: 1, tide: 2, tideStreak: 1, cargo: 3, ladder: 0,
      tourComplete: 0, anchors: 1, regatta: false, regattaJackpot: false,
      channelLit: false, ballSave: 8, ballSaveUsed: false,
      message: 'CARGO LOADED — 3/6', plunger: 0,
      tour: [true, true, false, false, false],
      harborDown: [true, true, false, false, false, false],
      spinnerSpins: 4, spinnerAngle: 0.4, spinnerSpin: 2,
    });
    const b = makeBall(479, 1285);
    b.trail = [{ x: 500, y: 1200, t: 0.1 }, { x: 520, y: 1100, t: 0.2 }];
    balls.push(b);
    game.flippers.left.angle = game.flippers.left.rest;
    game.flippers.right.angle = game.flippers.right.rest;
  } else if (n === 2) {
    stageCommon(game, {
      score: 310000, ball: 2, tide: 3, tideStreak: 2, cargo: 5, ladder: 1,
      tourComplete: 0, anchors: 2, regatta: false, regattaJackpot: false,
      channelLit: true, ballSave: 0, ballSaveUsed: true,
      message: 'TIDE RISES TO x3', plunger: 0.68,
      tour: [true, true, true, false, false],
      harborDown: [true, true, true, true, false, false],
      spinnerSpins: 11, spinnerAngle: 1.9, spinnerSpin: 8,
    });
    // Left flipper mid-strike, ball at the tip, aim guide to the BEACON.
    game.flippers.left.angle = (-5 * Math.PI) / 180;
    game.flippers.right.angle = game.flippers.right.rest;
    const b = makeBall(435, 1224);
    b.trail = [{ x: 420, y: 1280, t: 0.08 }, { x: 400, y: 1300, t: 0.18 }];
    balls.push(b);
  } else if (n === 3) {
    stageCommon(game, {
      score: proofTotal(), ball: 2, tide: 4, tideStreak: 0, cargo: 6, ladder: 2,
      tourComplete: 1, anchors: 2, regatta: false, regattaJackpot: false,
      channelLit: true, ballSave: 0, ballSaveUsed: true,
      message: '', plunger: 0,
      tour: [true, true, true, true, false],
      harborDown: [true, true, true, true, true, false],
      spinnerSpins: 16, spinnerAngle: 2.6, spinnerSpin: 3,
    });
    const b = makeBall(479, 1285);
    balls.push(b);
    game.flippers.left.angle = game.flippers.left.rest;
    game.flippers.right.angle = game.flippers.right.rest;
    game.showProof = true;
  } else {
    stageCommon(game, {
      score: 980000, ball: 3, tide: 5, tideStreak: 2, cargo: 6, ladder: 2,
      tourComplete: 1, anchors: 3, regatta: true, regattaJackpot: true,
      channelLit: true, ballSave: 0, ballSaveUsed: true,
      message: 'REGATTA JACKPOT 1,250,000', plunger: 0,
      tour: [true, true, true, true, true],
      harborDown: [true, true, true, true, true, true],
      spinnerSpins: 22, spinnerAngle: 0.9, spinnerSpin: 10,
    });
    const b1 = makeBall(421, 1285);
    const b2 = makeBall(479, 1285);
    const b3 = makeBall(450, 470);
    b3.trail = [
      { x: 430, y: 520, t: 0.06 }, { x: 410, y: 570, t: 0.14 }, { x: 395, y: 620, t: 0.22 },
    ];
    b1.trail = [{ x: 400, y: 1300, t: 0.1 }];
    b2.trail = [{ x: 500, y: 1300, t: 0.1 }];
    balls.push(b1, b2, b3);
    game.flippers.left.angle = game.flippers.left.rest;
    game.flippers.right.angle = game.flippers.right.rest;
    game.bumpers[1].flash = 1;
    game.bumpers[1].lamp.level = 2;
  }
  game.balls = balls;
  game.state.ballsInPlay = balls.length;
  game.time = 0.6;
}
