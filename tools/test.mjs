// اختبار وظيفي سريع للعبة في كروم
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
await new Promise(r => server.listen(8126, r));

const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const page = await browser.newPage();
await page.setViewport({ width: 360, height: 780, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const errors = [];
page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE ' + m.text()); });

const seed = fs.readFileSync(path.join(ROOT, 'shots/seed.json'), 'utf8').trim();
await page.evaluateOnNewDocument((c) => { try { localStorage.setItem('harb-al-aadaa.save.v1', c); } catch (e) {} }, seed);
await page.goto('http://localhost:8126/', { waitUntil: 'networkidle0' });
await new Promise(r => setTimeout(r, 700));

const results = {};
const read = () => page.evaluate(() => {
  const raw = JSON.parse(localStorage.getItem('harb-al-aadaa.save.v1'));
  return { cash: raw.cash, taps: raw.taps, biz: raw.biz.cart, units: raw.army.units.infantry, wins: raw.war.wins, wheelSpins: raw.wheel.spins, glory: raw.army.glory, ach: Object.keys(raw.ach).length };
});
results.before = await read();

// 1) اضغط 5 مرات
for (let i = 0; i < 5; i++) {
  await page.evaluate(() => document.querySelector('.tap-coin').click());
  await new Promise(r => setTimeout(r, 60));
}
results.afterTaps = await read();

// 2) اشتري مشروع
await page.evaluate(() => document.querySelector('.tab[data-tab="empire"]').click());
await new Promise(r => setTimeout(r, 300));
await page.evaluate(() => document.querySelector('[data-act="buyBiz"]').click());
await new Promise(r => setTimeout(r, 250));
results.afterBiz = await read();

// 3) جيش + معركة
await page.evaluate(() => document.querySelector('.tab[data-tab="war"]').click());
await new Promise(r => setTimeout(r, 300));
await page.evaluate(() => { const b = [...document.querySelectorAll('[data-act="buyUnit"]')][0]; b && b.click(); });
await new Promise(r => setTimeout(r, 200));
await page.evaluate(() => { const b = [...document.querySelectorAll('[data-act="invade"]')].find(x => !x.disabled); b && b.click(); });
await new Promise(r => setTimeout(r, 500));
results.battleSheet = await page.evaluate(() => !!document.querySelector('.sheet'));
await page.evaluate(() => { const b = document.querySelector('[data-act="closeSheet"]'); b && b.click(); });
await new Promise(r => setTimeout(r, 250));
results.afterBattle = await read();

// 4) عجلة
await page.evaluate(() => document.querySelector('.tab[data-tab="home"]').click());
await new Promise(r => setTimeout(r, 300));
await page.evaluate(() => document.querySelector('[data-act="openWheel"]').click());
await new Promise(r => setTimeout(r, 400));
await page.evaluate(() => document.querySelector('[data-act="spin"]').click());
await new Promise(r => setTimeout(r, 5200));
results.wheelResult = await page.evaluate(() => (document.getElementById('wheel-result') || {}).textContent || '');
await page.evaluate(() => { const b = document.querySelector('[data-act="closeSheet"]'); b && b.click(); });
await new Promise(r => setTimeout(r, 250));

// 5) تصدير / استيراد
await page.evaluate(() => document.querySelector('#btn-more').click());
await new Promise(r => setTimeout(r, 300));
await page.evaluate(() => document.querySelector('[data-act="openExport"]').click());
await new Promise(r => setTimeout(r, 300));
results.exportLen = await page.evaluate(() => (document.getElementById('save-code') || {}).value?.length || 0);
await page.evaluate(() => document.querySelector('[data-act="closeSheet"]').click());
await new Promise(r => setTimeout(r, 200));

// 6) السوق: اشتري دهب
await page.evaluate(() => document.querySelector('.tab[data-tab="market"]').click());
await new Promise(r => setTimeout(r, 300));
await page.evaluate(() => document.querySelector('[data-act="buyGold"]').click());
await new Promise(r => setTimeout(r, 300));
results.market = await page.evaluate(() => ({ gold: JSON.parse(localStorage.getItem('harb-al-aadaa.save.v1')).gold.grams, hasPortfolio: !!document.querySelector('.card .kv') }));

// 7) الدوري
await page.evaluate(() => document.querySelector('.tab[data-tab="league"]').click());
await new Promise(r => setTimeout(r, 400));
results.league = await page.evaluate(() => ({ rows: document.querySelectorAll('.lrow').length, meRows: document.querySelectorAll('.lrow.me').length }));

results.errors = errors;
console.log(JSON.stringify(results, null, 1));
await browser.close();
server.close();
