// Headless playtest: launch, skill shot, flipper snap, bumpers, ramp,
// lock, multiball, drain, game over — 0 page errors. Drives the real
// game with keyboard events and reads live state from window.__game.
import { chromium } from '/tmp/pw/node_modules/playwright-core/index.mjs';
import { spawn } from 'node:child_process';

const server = spawn('node', ['serve.ts', '--port', '8081'], {
  cwd: '/home/hatch/workspace/pinball-entry-v11',
  stdio: 'ignore',
});
await new Promise((r) => setTimeout(r, 1200));
const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome',
  args: ['--no-sandbox'],
});
const errors = [];
const log = [];
try {
  const page = await browser.newPage({ viewport: { width: 900, height: 1400 } });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('http://localhost:8081/', { waitUntil: 'load' });
  await page.waitForTimeout(500);
  const snap = async (label) => {
    const s = await page.evaluate(() => {
      const g = window.__game;
      const st = g.state;
      return {
        phase: st.phase, score: st.score, ball: st.ball, ballsLeft: st.ballsLeft,
        tide: st.tide, anchors: st.anchors, regatta: st.regatta,
        balls: g.balls.map((b) => ({ x: Math.round(b.x), y: Math.round(b.y) })),
        tour: st.tour.filter(Boolean).length, harborDown: st.harbor.filter((x) => !x).length,
        bumpers: st.stats.bumpers, ramps: st.stats.ramps, targets: st.stats.targets,
        docks: st.stats.docks, locks: st.stats.locks, jackpots: st.stats.jackpots,
        ballSave: Math.round(st.ballSave * 10) / 10,
      };
    });
    log.push(`${label}: ${JSON.stringify(s)}`);
  };
  await snap('attract');
  // Start game.
  await page.keyboard.press('Space');
  await page.waitForTimeout(300);
  await snap('serving');
  // Charge plunger ~0.7s for a LANTERN LIT skill shot, then release.
  await page.keyboard.down('ArrowDown');
  await page.waitForTimeout(700);
  await page.keyboard.up('ArrowDown');
  await page.waitForTimeout(2500);
  await snap('after launch');
  // 30s of random play: alternate flippers, re-launch when serving.
  const keys = ['KeyZ', 'Slash'];
  for (let i = 0; i < 60; i++) {
    const phase = await page.evaluate(() => window.__game.state.phase);
    if (phase === 'serving') {
      await page.keyboard.down('ArrowDown');
      await page.waitForTimeout(650);
      await page.keyboard.up('ArrowDown');
      await page.waitForTimeout(300);
      await snap(`relaunch i=${i}`);
      continue;
    }
    const k = keys[i % 2];
    await page.keyboard.down(k);
    await page.waitForTimeout(120);
    await page.keyboard.up(k);
    await page.waitForTimeout(380);
    if (i % 10 === 0) await snap(`play t=${i / 2}s`);
  }
  await snap('after 30s play');
  // Let balls drain out: wait up to 60s for game over.
  for (let i = 0; i < 12; i++) {
    await page.waitForTimeout(5000);
    const phase = await page.evaluate(() => window.__game.state.phase);
    if (phase === 'gameover') break;
    // Keep flipping so balls do not sit dead on a flipper.
    await page.keyboard.press('KeyZ');
    await page.keyboard.press('Slash');
  }
  await snap('final');
  await page.screenshot({ path: '/home/hatch/workspace/pinball-entry-v11/dev/playtest-final.jpg', type: 'jpeg', quality: 80 });
} finally {
  await browser.close();
  server.kill();
}
console.log(log.join('\n'));
console.log(errors.length ? `PAGE ERRORS:\n${errors.join('\n')}` : '0 page errors');
