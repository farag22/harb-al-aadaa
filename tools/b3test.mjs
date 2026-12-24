import fs from 'node:fs';
import path from 'node:path';
import puppeteer from '../node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';

const URL = process.argv[2] || 'http://localhost:8099/battle3d.html';
const OUT = process.argv[3] || '/workspace/million-road/shots/b3';
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
});
const page = await browser.newPage();
await page.setViewport({ width: 360, height: 780, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const errs = [];
page.on('pageerror', e => errs.push('PAGEERR ' + e.message));
page.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
await page.goto(URL, { waitUntil: 'domcontentloaded' });
await new Promise(r => setTimeout(r, 1200));
await page.screenshot({ path: path.join(OUT, '00-start.png') });

await page.waitForFunction(() => { const b = document.getElementById('b3-go'); return b && !b.disabled; }, { timeout: 90000 });
await page.click('#b3-go');
await new Promise(r => setTimeout(r, 900));
await page.screenshot({ path: path.join(OUT, '01-wave1.png') });

// ننزل وحدات في مواقع مختلفة
const spots = [
  [70, 640], [290, 640], [120, 580], [240, 580], [180, 660],
  [60, 700], [300, 700], [150, 620], [210, 620], [180, 560]
];
let i = 0;
for (let step = 0; step < 24; step++) {
  const [x, y] = spots[i % spots.length];
  i++;
  await page.mouse.click(x, y);
  await new Promise(r => setTimeout(r, 380));
  if (step === 4) await page.screenshot({ path: path.join(OUT, '02-deploy.png') });
  if (step === 9) await page.screenshot({ path: path.join(OUT, '03-clash.png') });
  if (step === 15) await page.screenshot({ path: path.join(OUT, '04-fight.png') });
  if (step === 21) await page.screenshot({ path: path.join(OUT, '05-late.png') });
}
const st = await page.evaluate(() => {
  const s = window.__b3.state;
  return {
    wave: s.wave, over: s.over, kills: s.kills, lost: s.lost,
    units: s.units.length, ally: s.units.filter(u => u.side === 'ally' && !u.dead).length,
    foe: s.units.filter(u => u.side === 'foe' && !u.dead).length,
    arrows: s.arrows.length, camp: Math.round(s.allyCampHp)
  };
});
await page.screenshot({ path: path.join(OUT, '06-end.png') });
console.log(JSON.stringify({ st, errs }, null, 1));
await browser.close();
