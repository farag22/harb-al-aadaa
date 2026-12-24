import fs from 'node:fs';
import path from 'node:path';
import puppeteer from '../node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
const OUT = '/workspace/million-road/shots/b3h';
fs.mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new',
  args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars','--use-gl=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage();
await p.setViewport({ width: 360, height: 780, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const errs=[]; p.on('pageerror', e=>errs.push(String(e)));
await p.goto('http://localhost:8099/battle3d.html', { waitUntil:'domcontentloaded' });
await p.waitForFunction(() => { const b=document.getElementById('b3-go'); return b && !b.disabled; }, { timeout: 90000 });
await p.click('#b3-go');
await new Promise(r=>setTimeout(r, 800));
await p.evaluate(() => { window.__b3.state.energy = 30; window.__b3.state.maxEnergy = 30; });
await p.evaluate(() => { const c = document.querySelector('.b3-card[data-id="cavalry"]'); if (c) c.click(); });
for (const [x,y] of [[120,650],[240,650],[180,600]]) {
  await p.mouse.click(x, y);
  await new Promise(r=>setTimeout(r, 500));
}
await new Promise(r=>setTimeout(r, 2500));
await p.screenshot({ path: path.join(OUT,'horse-1.png') });
await new Promise(r=>setTimeout(r, 3000));
await p.screenshot({ path: path.join(OUT,'horse-2.png') });
const st = await p.evaluate(() => { const s=window.__b3.state; return { units: s.units.map(u=>({side:u.side,type:u.type,horse:!!u.horse,rig:!!u.rig})) }; });
console.log(JSON.stringify({ st, errs }));
await b.close();
