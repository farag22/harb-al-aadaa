import fs from 'node:fs';
import path from 'node:path';
import puppeteer from '../node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
const OUT = '/workspace/million-road/shots/camp';
fs.mkdirSync(OUT, { recursive: true });
const seed = JSON.parse(fs.readFileSync('/workspace/million-road/shots/seed.json', 'utf8'));
seed.stars = { 1: 3, 2: 2, 3: 2, 4: 1 };
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.setViewport({ width: 360, height: 780, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const errs = [];
page.on('pageerror', e => errs.push('PAGEERR ' + e.message));
await page.evaluateOnNewDocument((c) => { try { localStorage.setItem('harb-al-aadaa.battle.v2', c); } catch (e) {} }, JSON.stringify(seed));
await page.goto('https://harb-al-aadaa.vercel.app/', { waitUntil: 'networkidle0' });
await new Promise(r => setTimeout(r, 1200));
// تبويب الحرب/الحملة
await page.evaluate(() => { const b = [...document.querySelectorAll('[data-tab]')].find(x => /حملة|حرب/.test(x.textContent)); if (b) b.click(); });
await new Promise(r => setTimeout(r, 900));
await page.screenshot({ path: path.join(OUT, 'campaign.png') });
const promo = await page.evaluate(() => { const a = [...document.querySelectorAll('a')].find(x => x.getAttribute('href') === 'battle3d.html'); return a ? a.textContent.trim() : null; });
console.log(JSON.stringify({ promo, errs }));
await browser.close();
