/* Service worker — تخزين ملفات اللعبة للعمل أوفلاين */
const CACHE = 'harb-al-aadaa-v4';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './js/main.js',
  './js/ui.js',
  './js/screens.js',
  './js/sheets.js',
  './js/dom.js',
  './js/data.js',
  './js/state.js',
  './js/battle.js',
  './js/format.js',
  './battle3d.html',
  './js/battle3d.js',
  './manifest.webmanifest',
  './fonts/cairo-arabic.woff2',
  './fonts/cairo-latin.woff2',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './assets/units/spear.png',
  './assets/units/sword.png',
  './assets/units/archer.png',
  './assets/units/tank.png',
  './assets/units/cannon.png',
  './assets/foes/grunt.png',
  './assets/foes/runner.png',
  './assets/foes/brute.png',
  './assets/foes/archer.png',
  './assets/foes/boss.png',
  './assets/bases/ally.png',
  './assets/bases/foe.png',
  './assets/bg/desert.jpg',
  './assets/bg/fortress.jpg',
  './assets/bg/city.jpg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()).catch(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req).then(cached => {
      const fetched = fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || fetched;
    })
  );
});
