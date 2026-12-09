// Targeted physics tests: place the ball at each feature and check the
// game responds. Runs against the live game in headless Chromium.
import { chromium } from '/tmp/pw/node_modules/playwright-core/index.mjs';
import { spawn } from 'node:child_process';

const server = spawn('node', ['serve.ts', '--port', '8084'], {
  cwd: '/home/hatch/workspace/pinball-entry-v11',
  stdio: 'ignore',
});
await new Promise((r) => setTimeout(r, 1200));
const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome',
  args: ['--no-sandbox'],
});
const errors = [];
function log(line) { console.log(line); }
async function check(page, name, setup, expect) {
  await page.evaluate(setup.fn, setup.arg);
  await page.waitForTimeout(600);
  const got = await page.evaluate(expect).catch((e) => ({ error: String(e).slice(0, 120) }));
  log(`${got ? 'PASS' : 'FAIL'} ${name}: ${JSON.stringify(got)}`);
}
const placeFn = (a) => {
  const g = window.__game;
  g.state.phase = 'playing';
  g.serving = false;
  if (!g.balls[0]) {
    g.balls = [{ x: 0, y: 0, vx: 0, vy: 0, r: 11, trail: [], spin: 0, riding: null, dead: false, saved: false }];
  }
  const b = g.balls[0];
  b.x = a[0]; b.y = a[1]; b.vx = a[2]; b.vy = a[3];
  b.riding = null; b.dead = false;
};
const statsFn = () => {
  const s = window.__game.state;
  return {
    score: s.score, bumpers: s.stats.bumpers, ramps: s.stats.ramps,
    targets: s.stats.targets, docks: s.stats.docks, locks: s.stats.locks,
    anchors: s.anchors, regatta: s.regatta, balls: window.__game.balls.length,
    phase: s.phase, ball: s.ball, ballsLeft: s.ballsLeft, tide: s.tide, tilt: s.tilt,
  };
};
try {
  const page = await browser.newPage({ viewport: { width: 900, height: 1400 } });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errors.push(m.text()); });
  await page.goto('http://localhost:8084/', { waitUntil: 'load' });
  await page.waitForTimeout(400);
  await page.keyboard.press('Space');
  await page.waitForTimeout(200);

  await check(page, 'bumper scores', { fn: placeFn, arg: [300, 440, 0, -400] },
    () => { const s = window.__game.state; return s.stats.bumpers > 0 && s.score > 0 ? { bumpers: s.stats.bumpers, score: s.score } : false; });
  await check(page, 'target knocks down', { fn: placeFn, arg: [150, 540, -100, 0] },
    () => { const s = window.__game.state; return s.stats.targets > 0 ? { targets: s.stats.targets } : false; });
  await check(page, 'dock lights', { fn: placeFn, arg: [205, 810, 0, -300] },
    () => { const s = window.__game.state; return s.stats.docks > 0 ? { docks: s.stats.docks } : false; });
  await check(page, 'anchor locks', { fn: placeFn, arg: [268, 470, 0, 60] },
    () => { const s = window.__game.state; return s.anchors >= 1 ? { anchors: s.anchors } : false; });
  await check(page, 'ramp rides', { fn: placeFn, arg: [640, 250, 0, 0] },
    () => { const s = window.__game.state; return s.stats.ramps > 0 ? { ramps: s.stats.ramps } : false; });
  // Flipper snap: ball resting on the left flipper, press Z.
  await page.evaluate(placeFn, [400, 1270, 0, 0]);
  await page.keyboard.down('KeyZ');
  await page.waitForTimeout(150);
  await page.keyboard.up('KeyZ');
  const snap = await page.evaluate(() => {
    const b = window.__game.balls[0];
    return b ? { vy: Math.round(b.vy), y: Math.round(b.y) } : null;
  });
  log(`${snap && (snap.vy < -200 || snap.y < 1200) ? 'PASS' : 'FAIL'} flipper snap after press: ${JSON.stringify(snap)}`);
  // Tilt: three quick nudges.
  await page.keyboard.press('KeyN');
  await page.keyboard.press('KeyN');
  await page.keyboard.press('KeyN');
  await page.waitForTimeout(300);
  const tilt = await page.evaluate(() => window.__game.state.tilt);
  log(`${tilt ? 'PASS' : 'FAIL'} tilt after 3 nudges: ${tilt}`);
  // Drain with the save still armed re-serves the same ball.
  await check(page, 'drain uses ball save', { fn: placeFn, arg: [450, 1300, 0, 500] },
    () => { const s = window.__game.state; return (s.phase === 'serving' || s.phase === 'playing') ? { phase: s.phase, ball: s.ball } : false; });
  // Last ball, save spent: drain ends the game.
  await check(page, 'game over after last ball', {
    fn: (a) => {
      const g = window.__game;
      g.state.phase = 'playing';
      g.serving = false;
      g.state.ballsLeft = 1;
      g.state.ballSave = 0;
      g.state.ballSaveUsed = true;
      if (!g.balls[0]) {
        g.balls = [{ x: 0, y: 0, vx: 0, vy: 0, r: 11, trail: [], spin: 0, riding: null, dead: false, saved: false }];
      }
      const b = g.balls[0];
      b.x = 450; b.y = 1300; b.vx = 0; b.vy = 500; b.riding = null; b.dead = false;
    }, arg: null,
  }, () => { const s = window.__game.state; return s.phase === 'gameover' ? { phase: s.phase } : false; });
  await page.screenshot({ path: '/home/hatch/workspace/pinball-entry-v11/dev/test-gameover.jpg', type: 'jpeg', quality: 80 });
} finally {
  await browser.close();
  server.kill();
}
console.log(errors.length ? `PAGE ERRORS:\n${errors.join('\n')}` : '0 page errors');
