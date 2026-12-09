// Capture the four staged shots from the live game with Playwright.
// Serves game/ on :8080, loads ?shot=N, waits for the ready title,
// screenshots the 900x1400 canvas to screenshots/.
import { chromium } from '/tmp/pw/node_modules/playwright-core/index.mjs';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const shots = [
  { n: 1, file: '1-cover.jpg' },
  { n: 2, file: '2-aim.jpg' },
  { n: 3, file: '3-proof.jpg' },
  { n: 4, file: '4-multiball.jpg' },
];

const server = spawn('node', ['serve.ts', '--port', '8080'], {
  cwd: '/home/hatch/workspace/pinball-entry-v11',
  stdio: 'ignore',
});
await new Promise((r) => setTimeout(r, 1200));
mkdirSync('/home/hatch/workspace/pinball-entry-v11/screenshots', { recursive: true });

const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome',
  args: ['--no-sandbox'],
});
const errors = [];
try {
  for (const shot of shots) {
    const page = await browser.newPage({ viewport: { width: 900, height: 1400 } });
    page.on('pageerror', (e) => errors.push(`shot ${shot.n}: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`shot ${shot.n} console: ${m.text()}`); });
    await page.goto(`http://localhost:8080/?shot=${shot.n}&seed=1`, { waitUntil: 'load' });
    await page.waitForFunction(() => document.title === 'ready', null, { timeout: 15000 });
    await page.waitForTimeout(300);
    await page.screenshot({
      path: `/home/hatch/workspace/pinball-entry-v11/screenshots/${shot.file}`,
      type: 'jpeg', quality: 85,
    });
    console.log('captured', shot.file);
    await page.close();
  }
} finally {
  await browser.close();
  server.kill();
}
console.log(errors.length ? `ERRORS:\n${errors.join('\n')}` : 'no page errors');
