// تحقق من النسخة المنشورة + سكرين شوتس من الموقع الحقيقي
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from '../node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';

const URL = 'https://harb-al-aadaa.vercel.app/';
const OUT = '/workspace/million-road/shots/live';
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', '--font-render-hinting=none']
});

const errors = [];

// 1) زيارة جديدة من غير أي حفظ
const page = await browser.newPage();
await page.setViewport({ width: 360, height: 780, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
page.on('pageerror', e => errors.push('PAGEERROR ' + e.message));
page.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE ' + m.text()); });
await page.goto(URL, { waitUntil: 'networkidle0' });
await new Promise(r => setTimeout(r, 900));
const fresh = await page.evaluate(() => ({
  title: document.title,
  tabs: document.querySelectorAll('.tab').length,
  hasCoin: !!document.querySelector('.tap-coin'),
  dir: document.documentElement.dir
}));
for (let i = 0; i < 3; i++) {
  await page.evaluate(() => document.querySelector('.tap-coin').click());
  await new Promise(r => setTimeout(r, 80));
}
await new Promise(r => setTimeout(r, 400));
const afterTap = await page.evaluate(() => document.querySelector('[data-live="cash"]').textContent);
await page.close();

// 2) صور بحفظ غني (lastSeen محدّث عشان مفيش شيت أرباح غياب)
const seedObj = JSON.parse(fs.readFileSync('/workspace/million-road/shots/seed.json', 'utf8'));
seedObj.lastSeen = Date.now();
seedObj.war.lastRaid = Date.now();
seedObj.wheel.last = Date.now() - 30 * 3600e3;

const page2 = await browser.newPage();
await page2.setViewport({ width: 360, height: 780, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
page2.on('pageerror', e => errors.push('PAGEERROR2 ' + e.message));
page2.on('console', m => { if (m.type() === 'error') errors.push('CONSOLE2 ' + m.text()); });
await page2.evaluateOnNewDocument((c) => { try { localStorage.setItem('harb-al-aadaa.save.v1', c); } catch (e) {} }, JSON.stringify(seedObj));
await page2.goto(URL, { waitUntil: 'networkidle0' });
await new Promise(r => setTimeout(r, 3200));
for (let i = 0; i < 3; i++) {
  const open = await page2.evaluate(() => !!document.querySelector('.sheet'));
  if (!open) break;
  await page2.evaluate(() => { const b = document.querySelector('.sheet-backdrop'); if (b) b.click(); });
  await new Promise(r => setTimeout(r, 400));
}

const shots = [['home', '01-home'], ['empire', '02-empire'], ['market', '03-market'], ['war', '04-war'], ['league', '05-league']];
for (const [tab, name] of shots) {
  await page2.evaluate(t => { const b = document.querySelector('.tab[data-tab="' + t + '"]'); if (b) b.click(); }, tab);
  await new Promise(r => setTimeout(r, 450));
  await page2.screenshot({ path: path.join(OUT, name + '.png') });
}

// أسهم
await page2.evaluate(() => document.querySelector('.tab[data-tab="market"]').click());
await new Promise(r => setTimeout(r, 300));
await page2.evaluate(() => { const b = [...document.querySelectorAll('.seg button')].find(x => x.textContent.includes('البورصة')); if (b) b.click(); });
await new Promise(r => setTimeout(r, 450));
await page2.screenshot({ path: path.join(OUT, '06-stocks.png') });

// عجلة
await page2.evaluate(() => document.querySelector('.tab[data-tab="home"]').click());
await new Promise(r => setTimeout(r, 300));
await page2.evaluate(() => document.querySelector('[data-act="openWheel"]').click());
await new Promise(r => setTimeout(r, 700));
await page2.screenshot({ path: path.join(OUT, '07-wheel.png') });
await page2.evaluate(() => document.querySelector('[data-act="closeSheet"]').click());
await new Promise(r => setTimeout(r, 400));

// إنجازات
await page2.evaluate(() => document.querySelector('[data-act="openAch"]').click());
await new Promise(r => setTimeout(r, 700));
await page2.screenshot({ path: path.join(OUT, '08-achievements.png') });
await page2.evaluate(() => document.querySelector('[data-act="closeSheet"]').click());
await new Promise(r => setTimeout(r, 400));

// ممتلكات
await page2.evaluate(() => document.querySelector('.tab[data-tab="empire"]').click());
await new Promise(r => setTimeout(r, 300));
await page2.evaluate(() => { const b = [...document.querySelectorAll('.seg button')].find(x => x.textContent.includes('الممتلكات')); if (b) b.click(); });
await new Promise(r => setTimeout(r, 500));
await page2.screenshot({ path: path.join(OUT, '09-assets.png') });

const files = fs.readdirSync(OUT).map(f => ({ f, kb: Math.round(fs.statSync(path.join(OUT, f)).size / 1024) }));
console.log(JSON.stringify({ fresh, afterTap, errors, files }, null, 1));
await browser.close();
