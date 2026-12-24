// أداة فحص بصري: سيرفر محلي + كروم + سكرين شوتس
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from '../node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';

const ROOT = path.resolve(process.argv[2] || '/workspace/million-road');
const MODE = process.argv[3] || 'audit';
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2', '.json': 'application/json'
};

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/' || p === '') p = '/index.html';
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404); res.end('not found'); return;
  }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise(r => server.listen(8123, r));

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none', '--hide-scrollbars']
});
const page = await browser.newPage();
await page.setViewport({ width: 360, height: 780, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const logs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(m.type() + ': ' + m.text()); });
page.on('pageerror', e => logs.push('PAGEERROR: ' + e.message));

// بذرة تقدم للتصوير
const seed = process.argv[4];
if (seed && fs.existsSync(seed)) {
  const code = fs.readFileSync(seed, 'utf8').trim();
  await page.evaluateOnNewDocument((c) => {
    try { localStorage.setItem('harb-al-aadaa.save.v1', c); } catch (e) {}
  }, code);
}
await page.goto('http://localhost:8123/', { waitUntil: 'networkidle0' });
await new Promise(r => setTimeout(r, 900));

const out = {};
if (MODE === 'audit') {
  out.metrics = await page.evaluate(() => {
    const rect = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), fs: c.fontSize, lh: c.lineHeight }; };
    return {
      body: getComputedStyle(document.body).fontSize,
      profile: rect('.profile'), hero: rect('.hero'), tapzone: rect('.tapzone'),
      coin: rect('.tap-coin'), meta: rect('.tap-meta'), qgrid: rect('.quick-grid'),
      section: rect('.section'), secHead: rect('.sec-head'), view: rect('.view'), tab: rect('.tab')
    };
  });
}

const shots = [
  ['home', '01-home'],
  ['empire', '02-empire'],
  ['market', '03-market'],
  ['war', '04-war'],
  ['league', '05-league']
];
for (const [tab, name] of shots) {
  await page.evaluate(t => { const b = document.querySelector(`.tab[data-tab="${t}"]`); if (b) b.click(); }, tab);
  await new Promise(r => setTimeout(r, 420));
  await page.screenshot({ path: path.join(ROOT, 'shots', name + '.png') });
}

// لقطات إضافية للشيتات
if (MODE === 'full') {
  await page.evaluate(() => document.querySelector('.tab[data-tab="home"]').click());
  await new Promise(r => setTimeout(r, 300));
  await page.evaluate(() => document.querySelector('[data-act="openWheel"]').click());
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(ROOT, 'shots', '06-wheel.png') });
  await page.evaluate(() => document.querySelector('[data-act="closeSheet"]').click());
  await new Promise(r => setTimeout(r, 300));
  await page.evaluate(() => document.querySelector('[data-act="openAch"]').click());
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ path: path.join(ROOT, 'shots', '07-achievements.png') });
  await page.evaluate(() => document.querySelector('[data-act="closeSheet"]').click());
  await new Promise(r => setTimeout(r, 300));
  await page.evaluate(() => { const b = document.querySelector('.tab[data-tab="war"]'); b.click(); });
  await new Promise(r => setTimeout(r, 300));
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.evaluate(() => { const v = document.querySelector('.view'); v.scrollTop = v.scrollHeight; });
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: path.join(ROOT, 'shots', '08-war-campaigns.png') });
}

out.logs = logs;
out.text = await page.evaluate(() => document.body.innerText.slice(0, 300));
console.log(JSON.stringify(out, null, 1));
await browser.close();
server.close();
