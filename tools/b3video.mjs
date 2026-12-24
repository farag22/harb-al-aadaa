import fs from 'node:fs';
import path from 'node:path';
import puppeteer from '../node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';

const URL = process.argv[2] || 'http://localhost:8099/battle3d.html';
const OUT = process.argv[3] || '/tmp/b3frames';
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', '--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
});
const page = await browser.newPage();
await page.setViewport({ width: 360, height: 780, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const errs = [];
page.on('pageerror', e => errs.push('PAGEERR ' + e.message));
await page.goto(URL, { waitUntil: 'domcontentloaded' });
await new Promise(r => setTimeout(r, 1800));
await page.waitForFunction(() => { const b = document.getElementById('b3-go'); return b && !b.disabled; }, { timeout: 90000 });
await page.click('#b3-go');

const client = await page.createCDPSession();
let frame = 0;
const times = [];
client.on('Page.screencastFrame', async ({ data, sessionId, metadata }) => {
  const f = path.join(OUT, `f${String(frame).padStart(4, '0')}.png`);
  fs.writeFileSync(f, Buffer.from(data, 'base64'));
  times.push(metadata.timestamp);
  frame++;
  try { await client.send('Page.screencastFrameAck', { sessionId }); } catch (e) {}
});
await client.send('Page.startScreencast', { format: 'png', maxWidth: 720, maxHeight: 1560, everyNthFrame: 1 });

const spots = [[90, 660], [270, 660], [150, 600], [230, 600], [180, 680], [70, 720], [290, 720], [120, 560], [250, 560], [180, 640]];
let i = 0;
const t0 = Date.now();
while (Date.now() - t0 < 20000) {
  const [x, y] = spots[i++ % spots.length];
  await page.mouse.click(x, y);
  await new Promise(r => setTimeout(r, 850));
}
await client.send('Page.stopScreencast');
const st = await page.evaluate(() => {
  const s = window.__b3.state;
  return { wave: s.wave, kills: s.kills, lost: s.lost, units: s.units.length, over: s.over, camp: Math.round(s.allyCampHp) };
});
const span = times.length > 1 ? times[times.length - 1] - times[0] : 0;
console.log(JSON.stringify({ frames: frame, seconds: +span.toFixed(2), fps: +(frame / Math.max(0.1, span)).toFixed(1), st, errs }));
await browser.close();
