import puppeteer from '../node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new',
  args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage();
const logs=[]; p.on('console', m=>logs.push(m.type()+': '+m.text())); p.on('pageerror', e=>logs.push('ERR '+e));
await p.setViewport({ width: 360, height: 780, deviceScaleFactor: 1, isMobile: true });
await p.goto('http://localhost:8099/battle3d.html', { waitUntil:'domcontentloaded' });
await p.waitForFunction(() => { const b=document.getElementById('b3-go'); return b && !b.disabled; }, { timeout: 90000 });
await p.click('#b3-go');
await new Promise(r=>setTimeout(r,600));
await p.evaluate(() => { window.__b3.state.energy = 30; window.__b3.state.maxEnergy = 30; });
await p.evaluate(() => document.querySelector('.b3-card[data-id="cavalry"]').click());
await p.mouse.click(180, 620);
await new Promise(r=>setTimeout(r,800));
const info = await p.evaluate(() => {
  const s = window.__b3.state;
  const u = s.units.find(x => x.type === 'cavalry');
  if (!u) return { none: true };
  const out = { hasHorse: !!u.horse, horseMixer: !!(u.horse && u.horse.mixer) };
  if (u.horse) {
    const root = u.horse.root || u.horse;
    out.scale = root.scale.toArray().map(v=>+v.toFixed(3));
    out.pos = root.position.toArray().map(v=>+v.toFixed(2));
    let meshes = 0, vis = 0;
    root.traverse(o => { if (o.isMesh) { meshes++; if (o.visible) vis++; } });
    out.meshes = meshes; out.visible = vis; out.debug = window.__horseDebug;
  }
  return out;
});
console.log(JSON.stringify({ info, logs: logs.slice(0,8) }));
await b.close();
