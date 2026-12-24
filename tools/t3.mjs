import puppeteer from '/workspace/million-road/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
const b = await puppeteer.launch({ executablePath:'/usr/bin/google-chrome', headless:'new', args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
await p.goto('http://localhost:8099/test3d.html',{waitUntil:'domcontentloaded'});
await p.waitForFunction('window.__out !== undefined', { timeout: 60000 });
console.log(JSON.stringify(await p.evaluate(()=>window.__out), null, 1));
console.log('ERRS', JSON.stringify(errs));
await b.close();
