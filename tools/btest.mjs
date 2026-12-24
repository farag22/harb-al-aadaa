import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from '../node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';

const ROOT = '/workspace/million-road';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const f = path.join(ROOT, p);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise(r => server.listen(8130, r));

const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', '--font-render-hinting=none'] });
const page = await browser.newPage();
await page.setViewport({ width: 360, height: 780, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const errs = [];
page.on('pageerror', e => errs.push('PAGEERR ' + e.message));
page.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });

const seed = fs.readFileSync(path.join(ROOT, 'shots/seed.json'), 'utf8');
await page.evaluateOnNewDocument((c) => { try { localStorage.setItem('harb-al-aadaa.battle.v2', c); } catch (e) {} }, seed);
await page.goto('http://localhost:8130/', { waitUntil: 'networkidle0' });
await new Promise(r => setTimeout(r, 700));
await page.screenshot({ path: path.join(ROOT, 'shots/b01-campaign.png') });

// ابدأ معركة
await page.evaluate(() => document.querySelector('[data-act="play"]').click());
await new Promise(r => setTimeout(r, 1400));
const box = await page.evaluate(() => { const c = document.getElementById('battle-canvas'); const r = c.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });

// انشر وحدات في الخطوط
const lanes = [0.2, 0.5, 0.8];
for (let i = 0; i < 26; i++) {
  const lane = lanes[i % 3];
  await page.mouse.click(box.x + 60 + (i % 4) * 14, box.y + box.h * lane);
  await new Promise(r => setTimeout(r, 320));
  if (i === 8) await page.screenshot({ path: path.join(ROOT, 'shots/b02-battle.png') });
  if (i === 16) await page.screenshot({ path: path.join(ROOT, 'shots/b03-battle.png') });
  const ended = await page.evaluate(() => !document.getElementById('battle-layer'));
  if (ended) break;
}
const mid = await page.evaluate(() => {
  const c = document.getElementById('battle-canvas');
  return { hasCanvas: !!c, wave: (document.getElementById('hud-wave') || {}).textContent, energy: (document.getElementById('hud-energy-num') || {}).textContent };
});

// استنى النتيجة
let ended = false;
for (let i = 0; i < 60; i++) {
  ended = await page.evaluate(() => !document.getElementById('battle-layer'));
  if (ended) break;
  await new Promise(r => setTimeout(r, 1000));
  if (i % 6 === 0) await page.screenshot({ path: path.join(ROOT, 'shots/b04-battle.png') });
}
await new Promise(r => setTimeout(r, 900));
await page.screenshot({ path: path.join(ROOT, 'shots/b05-result.png') });
const result = await page.evaluate(() => ({ sheet: !!document.querySelector('.sheet'), title: (document.querySelector('.result-title') || {}).textContent || '', save: JSON.parse(localStorage.getItem('harb-al-aadaa.battle.v2') || '{}').stars }));
console.log(JSON.stringify({ mid, ended, result, errs }, null, 1));
await browser.close();
server.close();
