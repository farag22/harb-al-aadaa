/* أدوات واجهة مشتركة: توست، شيت، سباركلاين، أصوات */

let sheetEl = null;
let backdropEl = null;

export function h(html) {
  const t = document.createElement('template');
  t.innerHTML = String(html).trim();
  return t.content.firstElementChild;
}

export function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------- توست ---------- */
export function toast(msg, kind = '') {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = h(`<div class="toast ${kind}">${esc(msg)}</div>`);
  root.appendChild(el);
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 320);
  }, 2200);
}

/* ---------- كونفيتي ---------- */
export function confetti(count = 26) {
  const wrap = document.createElement('div');
  wrap.className = 'confetti';
  const colors = ['#e7c87c', '#f2dfa8', '#4bbd92', '#a9c8ff', '#d3aa52'];
  for (let i = 0; i < count; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + 'vw';
    p.style.background = colors[Math.floor(Math.random() * colors.length)];
    p.style.animationDelay = (Math.random() * 0.35).toFixed(2) + 's';
    p.style.opacity = 0.75 + Math.random() * 0.25;
    wrap.appendChild(p);
  }
  document.body.appendChild(wrap);
  setTimeout(() => wrap.remove(), 2100);
}

/* ---------- اهتزاز خفيف ---------- */
export function vibrate(ms = 12) {
  try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* ignore */ }
}

/* ---------- أصوات ---------- */
let ac = null;
let soundOn = true;
export function setSound(on) { soundOn = !!on; }

export function sfx(kind = 'tap') {
  if (!soundOn) return;
  try {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.connect(g); g.connect(ac.destination);
    if (kind === 'tap') {
      o.type = 'triangle'; o.frequency.setValueAtTime(520, t);
      o.frequency.exponentialRampToValueAtTime(760, t + 0.06);
      g.gain.setValueAtTime(0.05, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      o.start(t); o.stop(t + 0.12);
    } else if (kind === 'buy') {
      o.type = 'sine'; o.frequency.setValueAtTime(320, t);
      o.frequency.exponentialRampToValueAtTime(640, t + 0.09);
      g.gain.setValueAtTime(0.07, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.start(t); o.stop(t + 0.21);
    } else if (kind === 'win') {
      o.type = 'triangle'; o.frequency.setValueAtTime(420, t);
      o.frequency.exponentialRampToValueAtTime(880, t + 0.16);
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.start(t); o.stop(t + 0.31);
    } else if (kind === 'lose') {
      o.type = 'sawtooth'; o.frequency.setValueAtTime(220, t);
      o.frequency.exponentialRampToValueAtTime(110, t + 0.25);
      g.gain.setValueAtTime(0.06, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.start(t); o.stop(t + 0.31);
    }
  } catch (e) { /* الصوت مش أساسي */ }
}

/* ---------- شيت ---------- */
export function openSheet(html, opts = {}) {
  closeSheet(true);
  const root = document.getElementById('sheet-root');
  backdropEl = h('<div class="sheet-backdrop" data-act="closeSheet"></div>');
  sheetEl = h(`<div class="sheet" role="dialog" aria-modal="true">
    <div class="sheet-handle"></div>
    ${html}
  </div>`);
  root.appendChild(backdropEl);
  root.appendChild(sheetEl);
  root.hidden = false;
  document.body.style.overflow = 'hidden';
  if (opts.onOpen) setTimeout(() => opts.onOpen(sheetEl), 30);
  return sheetEl;
}

export function closeSheet(silent) {
  const root = document.getElementById('sheet-root');
  if (root) {
    root.hidden = true;
    root.innerHTML = '';
  }
  sheetEl = null; backdropEl = null;
  document.body.style.overflow = '';
}

export function isSheetOpen() {
  const root = document.getElementById('sheet-root');
  return !!root && !root.hidden;
}

/* ---------- سباركلاين ---------- */
export function sparkline(hist, opts = {}) {
  const w = opts.w || 300;
  const hh = opts.h || 52;
  const pad = 3;
  const data = (hist && hist.length ? hist : [0]).slice(-40);
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = Math.max(1e-9, max - min);
  const stepX = (w - pad * 2) / Math.max(1, data.length - 1);
  const pts = data.map((v, i) => {
    const x = pad + i * stepX;
    const y = hh - pad - ((v - min) / span) * (hh - pad * 2);
    return [x, y];
  });
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const area = line + ` L${(w - pad).toFixed(1)} ${hh - pad} L${pad} ${hh - pad} Z`;
  const up = data[data.length - 1] >= data[0];
  const color = up ? '#4bbd92' : '#e07a67';
  const id = 'sg' + Math.random().toString(36).slice(2, 7);
  return `<svg class="spark" viewBox="0 0 ${w} ${hh}" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${color}" stop-opacity=".28"/>
      <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
    </linearGradient></defs>
    <path class="area" d="${area}" fill="url(#${id})"/>
    <path class="line" d="${line}" stroke="${color}"/>
  </svg>`;
}

export function miniSpark(hist, w = 52, h = 22) {
  const data = (hist && hist.length ? hist : [0]).slice(-16);
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = Math.max(1e-9, max - min);
  const step = w / Math.max(1, data.length - 1);
  const pts = data.map((v, i) => [i * step, h - 2 - ((v - min) / span) * (h - 4)]);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const up = data[data.length - 1] >= data[0];
  return `<svg class="mini" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${d}" fill="none" stroke="${up ? '#4bbd92' : '#e07a67'}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
