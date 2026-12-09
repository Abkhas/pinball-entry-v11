// HARBOURLIGHT boot: fixed-timestep loop, collision wiring, serve/drain,
// multiball, and the staged screenshot modes (?shot=1..4).
import { W, H, DRAIN_Y } from './config.js';
import { newState, addScore, setMessage, tourLitCount, harborDownCount } from './state.js';
import { buildWalls, buildStaticCircles, orbitPath } from './table.js';
import { makeFlippers, updateFlipper } from './flippers.js';
import { makeBall, stepBall, circleHit, pointInRect } from './physics.js';
import { makeBumpers, bumperCircle, hitBumper, updateBumpers } from './bumpers.js';
import { makeRamps, rampAtMouth, startRide, updateRide } from './ramps.js';
import { makeTargets, targetRect, hitTarget, bankComplete, resetBank, updateTargets } from './targets.js';
import { makeSpinner, spinnerHit, hitSpinner, updateSpinner } from './spinner.js';
import { makeDocks, dockHit, hitDock, updateDocks } from './docks.js';
import { makeLocks, lockCatch, lockBall, startRegatta, endRegatta, updateLocks } from './locks.js';
import { makeTide, flipperPressed, ballTouched, updateTide, aimedHit } from './multiplier.js';
import { makeSlingshots, slingHit, hitSling, updateSlingshots } from './slingshots.js';
import { makePlunger, updatePlunger, awardSkillShot } from './plunger.js';
import { armBallSave, updateBallSave, tryBallSave } from './ballsave.js';
import { makeTilt, nudge, updateTilt } from './tilt.js';
import { makeParticles, burst, spray, updateParticles } from './particles.js';
import { makeLamps } from './lamps.js';
import { updatePopups, flashAt, cargoRung, onRampComplete, onTourComplete, onJackpot } from './score.js';
import { bindInput, isLeftFlipper, isRightFlipper, isPlunger } from './input.js';
import { ensureAudio, sfx } from './audio.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';
import { insertHighScore } from './gameover.js';

const DT = 1 / 120;

export function createGame(canvas) {
  const ctx = canvas.getContext('2d');
  const game = {
    canvas, ctx,
    state: newState(),
    walls: buildWalls(),
    circles: buildStaticCircles(),
    flippers: makeFlippers(),
    bumpers: makeBumpers(),
    ramps: makeRamps(),
    targets: makeTargets(),
    spinner: makeSpinner(),
    docks: makeDocks(),
    locks: makeLocks(),
    slingshots: makeSlingshots(),
    plunger: makePlunger(),
    tilt: makeTilt(),
    tide: makeTide(),
    particles: makeParticles(),
    lamps: makeLamps(),
    balls: [],
    time: 0,
    shotMode: 0,
    showProof: false,
    orbitRide: null,
    skillPending: false,
    skillAwarded: false,
    serving: false,
  };
  // Close the small gap between the dome arc end and the plunger divider,
  // and cap the top of the launch lane.
  game.walls.push({ x1: 800, y1: 470, x2: 816, y2: 470, rest: 0.3 });
  game.walls.push({ x1: 816, y1: 120, x2: 876, y2: 120, rest: 0.3 });
  return game;
}

function serveBall(game, isSave = false) {
  const s = game.state;
  const b = makeBall(846, 1190);
  game.balls = [b];
  s.ballsInPlay = 1;
  game.serving = true;
  game.skillPending = false;
  game.skillAwarded = false;
  game.plunger.charge = 0;
  game.plunger.charging = false;
  // A re-serve after a save does NOT re-arm the save: one save per ball.
  if (!isSave) armBallSave(s);
  s.phase = 'serving';
}

function launchBall(game) {
  const s = game.state;
  const b = game.balls[0];
  if (!b) return;
  const power = game.plunger.charge;
  b.vy = -(1050 + power * 850);
  b.vx = 0;
  game.serving = false;
  game.skillPending = true;
  s.phase = 'playing';
  sfx.flip();
}

function startOrbitRide(game, ball) {
  ball.riding = { path: orbitPath(), t: 0, dur: 1.15, exit: { x: 60, y: 900, vx: 0, vy: 420 } };
  ball.vx = 0; ball.vy = 0;
  if (game.skillPending && !game.skillAwarded) {
    game.skillAwarded = true;
    awardSkillShot(game.state, game.plunger.charge);
    sfx.ramp();
  }
}

function onDrain(game, ball) {
  const s = game.state;
  game.balls = game.balls.filter((b) => b !== ball);
  s.ballsInPlay = game.balls.length;
  sfx.drain();
  if (s.regatta && game.balls.length > 0) {
    if (game.balls.length === 1) endRegatta(s);
    return;
  }
  if (tryBallSave(s)) {
    sfx.save();
    serveBall(game, true);
    return;
  }
  if (game.balls.length === 0) {
    if (s.ballsLeft > 1) {
      s.ballsLeft -= 1;
      s.ball += 1;
      s.tide = 1;
      s.tideStreak = 0;
      serveBall(game);
    } else {
      s.phase = 'gameover';
      insertHighScore(s);
    }
  }
}

function syncLadder(game) {
  const s = game.state;
  s.cargo = cargoRung(s);
  if (s.cargo >= 6 && s.ladder === 0) {
    s.ladder = 1;
    setMessage(s, 'CARGO LOADED — SHIPS SAIL OUT', 2.4);
  }
}

function stepGame(game, dt) {
  const s = game.state;
  game.time += dt;
  updateFlipper(game.flippers.left, dt);
  updateFlipper(game.flippers.right, dt);
  updateBumpers(game.bumpers, dt, game.time);
  updateTargets(game.targets, dt);
  updateSpinner(game.spinner, dt);
  updateDocks(game.docks, dt, game.time);
  updateLocks(game.locks, dt, game.time);
  updateSlingshots(game.slingshots, dt);
  updatePlunger(game.plunger, dt);
  updateTide(game.tide, s, dt);
  updateBallSave(s, dt);
  updateTilt(s, dt);
  updatePopups(s, dt);
  game.particles = updateParticles(game.particles, dt);

  if (s.phase !== 'playing' && s.phase !== 'serving') return;
  if (s.tilt) {
    game.flippers.left.pressed = false;
    game.flippers.right.pressed = false;
  }

  for (const ball of [...game.balls]) {
    if (ball.dead) continue;
    // While serving, the ball rests on the plunger handle.
    if (game.serving) {
      ball.x = 846;
      ball.y = 1190 + game.plunger.charge * 34;
      ball.vx = 0; ball.vy = 0;
      continue;
    }
    // Orbit ride after launch.
    if (ball.riding) {
      const done = updateRide(ball, dt);
      if (done) ball.riding = null;
      continue;
    }
    // Launch-lane top: curve round the dome on the orbit path.
    if (game.serving === false && ball.x > 816 && ball.y < 170 && ball.vy < 0) {
      startOrbitRide(game, ball);
      continue;
    }
    // The launch lane's guide rails carry a rising ball up the dome:
    // gravity is lighter while the ball climbs the lane.
    const inLaneRise = ball.x > 816 && ball.vy < 0;
    // Buoys are physical circles too: they kick the ball, not just score.
    const physCircles = game.circles.concat(game.bumpers.map(bumperCircle));
    stepBall(ball, dt, game.walls, physCircles, [game.flippers.left, game.flippers.right], undefined, inLaneRise ? 0.55 : 1);
    // Safety net: a ball must never leave the table, whatever it hits.
    if (ball.x < 12) { ball.x = 12; ball.vx = Math.abs(ball.vx) * 0.5; }
    if (ball.x > 888) { ball.x = 888; ball.vx = -Math.abs(ball.vx) * 0.5; }
    if (ball.y < 58) { ball.y = 58; ball.vy = Math.abs(ball.vy) * 0.5; }
    // Flipper contact clears a pending whiff.
    for (const f of [game.flippers.left, game.flippers.right]) {
      const d = Math.hypot(ball.x - f.pivot.x, ball.y - f.pivot.y);
      if (d < f.len + 26) ballTouched(game.tide);
    }
    // Buoys. The physics step already pushed the ball to the rim, so the
    // scoring check uses a small pad and the cooldown stops double-hits.
    for (const b of game.bumpers) {
      if (circleHit(ball, bumperCircle(b), 8)) {
        const base = hitBumper(b, s);
        if (base > 0) {
          addScore(s, base, 'BUOY', b.x, b.y - 44);
          aimedHit(s);
          burst(game.particles, b.x, b.y, 12);
          sfx.bumper();
        }
      }
    }
    // HARBOR targets.
    for (const t of game.targets) {
      if (t.down) continue;
      const r = targetRect(t);
      const cx = Math.max(r.x, Math.min(ball.x, r.x + r.w));
      const cy = Math.max(r.y, Math.min(ball.y, r.y + r.h));
      if (Math.hypot(ball.x - cx, ball.y - cy) < ball.r) {
        const base = hitTarget(t, s);
        addScore(s, base, 'HARBOR', t.x + 29, t.y - 12);
        aimedHit(s);
        syncLadder(game);
        burst(game.particles, t.x + 29, t.y + 20, 10);
        sfx.target();
        ball.vy = Math.abs(ball.vy) * 0.4 + 60;
        if (bankComplete(game.targets)) {
          addScore(s, 10000, 'HARBOR COMPLETE', 91, 470);
          game.ramps.channel.lit = true;
          game.ramps.channel.lamp.level = 1;
          setMessage(s, 'HARBOR COMPLETE — CHANNEL LIT', 2.4);
          resetBank(game.targets);
        }
      }
    }
    // Docks.
    game.docks.forEach((d, i) => {
      if (!s.tour[i] && dockHit(d, ball)) {
        const base = hitDock(d, s);
        s.tour[i] = true;
        addScore(s, base, d.name, d.x, d.y - 34);
        aimedHit(s);
        syncLadder(game);
        burst(game.particles, d.x, d.y, 12);
        sfx.target();
        if (tourLitCount(s) === 5) onTourComplete(s);
      }
    });
    // Anchor locks.
    const lockIndex = lockCatch(game.locks, ball, s);
    if (lockIndex >= 0) {
      const base = lockBall(game.locks, lockIndex, s);
      addScore(s, base, 'ANCHOR', game.locks[lockIndex].x, game.locks[lockIndex].y - 30);
      burst(game.particles, game.locks[lockIndex].x, game.locks[lockIndex].y, 16);
      sfx.lock();
      ball.dead = true;
      game.balls = game.balls.filter((b) => b !== ball);
      s.ballsInPlay = game.balls.length;
      if (s.anchors >= 3 && !s.regatta) {
        startRegatta(s, game.balls);
        const extra1 = makeBall(300, 420);
        extra1.vy = 300;
        const extra2 = makeBall(450, 300);
        extra2.vy = 340;
        const extra3 = makeBall(600, 420);
        extra3.vy = 300;
        game.balls.push(extra1, extra2, extra3);
        s.ballsInPlay = game.balls.length;
        sfx.jackpot();
      } else if (game.balls.length === 0 && !s.regatta) {
        serveBall(game);
      }
      continue;
    }
    // Windmill spinner.
    if (spinnerHit(game.spinner, ball)) {
      const base = hitSpinner(game.spinner, ball, s);
      if (base > 0) {
        addScore(s, base, 'WINDMILL', game.spinner.x, game.spinner.y - 60);
        aimedHit(s);
        spray(game.particles, game.spinner.x, game.spinner.y);
        sfx.target();
      }
    }
    // Slingshots.
    for (const sl of game.slingshots) {
      if (slingHit(sl, ball)) {
        const base = hitSling(sl, ball, s);
        if (base > 0) {
          addScore(s, base, 'SLING', ball.x, ball.y - 24);
          flashAt(s, ball.x, ball.y, 26);
          sfx.bumper();
        }
      }
    }
    // Ramps.
    const rampKey = rampAtMouth(game.ramps, ball);
    if (rampKey) {
      const ramp = game.ramps[rampKey];
      if (rampKey === 'beacon' && s.regattaJackpot) {
        onJackpot(s, ramp.mouth.x, ramp.mouth.y - 30);
        sfx.jackpot();
        burst(game.particles, ramp.mouth.x, ramp.mouth.y, 20, '#fff3c4');
      } else {
        onRampComplete(s, ramp.name, ramp.mouth.x, ramp.mouth.y - 30);
        aimedHit(s);
        sfx.ramp();
      }
      ramp.flash = 1;
      ramp.lit = true;
      ramp.lamp.level = rampKey === 'beacon' ? 2 : 1;
      startRide(ball, ramp);
      continue;
    }
    // Drain.
    if (ball.y > DRAIN_Y) {
      onDrain(game, ball);
    }
  }
  game.balls = game.balls.filter((b) => !b.dead);
}

function attachControls(game) {
  game.onKeyDown = (code) => {
    ensureAudio();
    const s = game.state;
    if (code === 'KeyR' && s.phase === 'gameover') {
      const fresh = newState();
      Object.assign(s, fresh);
      game.balls = [];
      game.showProof = false;
      serveBall(game);
      return;
    }
    if (s.phase === 'attract') {
      if (isPlunger(code) || code === 'Enter') {
        s.phase = 'serving';
        serveBall(game);
      }
      return;
    }
    if (isLeftFlipper(code)) {
      game.flippers.left.pressed = true;
      flipperPressed(game.tide, 'left');
      sfx.flip();
    }
    if (isRightFlipper(code)) {
      game.flippers.right.pressed = true;
      flipperPressed(game.tide, 'right');
      sfx.flip();
    }
    if (isPlunger(code)) {
      if (s.phase === 'serving') {
        game.plunger.charging = true;
        game.plunger.dir = 1;
      } else if (code === 'KeyN') {
        nudge(game.tilt, s, 0, 0, game.time);
      }
    }
    if (code === 'KeyN') nudge(game.tilt, s, 0, 0, game.time);
  };
  game.onKeyUp = (code) => {
    const s = game.state;
    if (isLeftFlipper(code)) game.flippers.left.pressed = false;
    if (isRightFlipper(code)) game.flippers.right.pressed = false;
    if (isPlunger(code) && s.phase === 'serving' && game.plunger.charging) {
      game.plunger.charging = false;
      launchBall(game);
    }
  };
  game.onPointerDown = (x) => {
    ensureAudio();
    const s = game.state;
    if (s.phase === 'attract') {
      s.phase = 'serving';
      serveBall(game);
      return;
    }
    if (x < W / 2) {
      game.flippers.left.pressed = true;
      flipperPressed(game.tide, 'left');
    } else if (x < 800) {
      game.flippers.right.pressed = true;
      flipperPressed(game.tide, 'right');
    } else if (s.phase === 'serving') {
      game.plunger.charging = true;
      game.plunger.dir = 1;
    }
  };
  game.onPointerUp = () => {
    const s = game.state;
    game.flippers.left.pressed = false;
    game.flippers.right.pressed = false;
    if (s.phase === 'serving' && game.plunger.charging) {
      game.plunger.charging = false;
      launchBall(game);
    }
  };
}

export function boot(canvas) {
  const game = createGame(canvas);
  attachControls(game);
  bindInput(canvas, game);
  const params = new URLSearchParams(window.location.search);
  const shot = Number(params.get('shot') || 0);
  if (shot >= 1 && shot <= 4) {
    stageShot(game, shot);
    draw(game.ctx, game);
    document.title = 'ready';
    return game;
  }
  // Attract: a ball resting on the right flipper.
  const b = makeBall(479, 1285);
  game.balls = [b];
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const elapsed = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += elapsed;
    let n = 0;
    while (acc >= DT && n < 12) {
      stepGame(game, DT);
      acc -= DT;
      n++;
    }
    draw(game.ctx, game);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return game;
}

window.__harbourlight = { boot };
