/* نقطة التشغيل */

import { boot, loop } from './ui.js';

function start() {
  try {
    boot();
  } catch (err) {
    console.error('boot failed', err);
    const view = document.getElementById('view');
    if (view) view.innerHTML = '<div class="empty">حصلت مشكلة في تحميل اللعبة. جرّب تحديث الصفحة.</div>';
    return;
  }
  setInterval(loop, 200);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start);
} else {
  start();
}

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}
