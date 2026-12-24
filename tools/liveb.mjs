import fs from 'node:fs';
import path from 'node:path';
import puppeteer from '../node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
const URL = 'https://harb-al-aadaa.vercel.app/';
const OUT = '/workspace/million-road/shots/live2';
fs.mkdirSync(OUT, { recursive: true });
const seed = JSON.parse(fs.readFileSync('/workspace/million-road/shots/seed.json', 'utf8'));
seed.stars = { 1: 3, 2: 2, 3: 2, 4: 1 };
seed.units = { spear: 6, sword: 5, archer: 4, tank: 2, cannon: 1 };
seed.cash = 9000;
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', '--font-render-hinting=none'] });
const page = await browser.newPage();
await page.setViewport({ width: 360, height: 780, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const errs = [];
page.on('pageerror', e => errs.push('PAGEERR ' + e.message));
page.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
await page.evaluateOnNewDocument((c) => { try { localStorage.setItem('harb-al-aadaa.battle.v2', c); } catch (e) {} }, JSON.stringify(seed));
await page.goto(URL, { waitUntil: 'networkidle0' });
await new Promise(r => setTimeout(r, 1000));
await page.screenshot({ path: path.join(OUT, '01-campaign.png') });
await page.evaluate(() => { const b = [...document.querySelectorAll('[data-act="play"]')].find(x => x.dataset.id === '1'); if (b) b.click(); });
await new Promise(r => setTimeout(r, 1200));
const box = await page.evaluate(() => { const c = document.getElementById('battle-canvas'); const r = c.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
const lanes = [0.2, 0.5, 0.8];
let shot = 0;
for (let i = 0; i < 40; i++) {
  const alive = await page.evaluate(() => !!document.getElementById('battle-layer'));
  if (!alive) break;
  await page.mouse.click(box.x + 40 + (i % 3) * 18, box.y + box.h * lanes[i % 3]);
  await new Promise(r => setTimeout(r, 420));
  if (i === 6 || i === 14 || i === 24) { shot++; await page.screenshot({ path: path.join(OUT, '0' + (shot + 1) + '-battle.png') }); }
}
await new Promise(r => setTimeout(r, 1200));
await page.screenshot({ path: path.join(OUT, '05-result.png') });
const info = await page.evaluate(() => ({ title: (document.querySelector('.result-title') || {}).textContent || '', sheet: !!document.querySelector('.sheet') }));
console.log(JSON.stringify({ info, errs }, null, 1));
await browser.close();
