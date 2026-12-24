/* الواجهة: التنقل، الحملة، الجيش، وفتح المعركة */

import { UNITS, STAGES, ACHIEVEMENTS, icon } from './data.js';
import { fmt, fmtInt, money } from './format.js';
import * as S from './state.js';
import * as Screens from './screens.js';
import * as Sheets from './sheets.js';
import { createBattle } from './battle.js';
import { openSheet, closeSheet, toast, confetti, h, vibrate, sfx, setSound, esc } from './dom.js';

let state = null;
let tab = 'campaign';
let viewEl = null;
let battleCtrl = null;
let battleTimer = null;
let selectedUnit = 'spear';
let currentStage = null;

const TABS = ['campaign', 'army', 'log'];

export function boot() {
  state = S.load();
  viewEl = document.getElementById('view');
  setSound(state.settings.sound);
  const first = UNITS.find(u => S.unitLevel(state, u.id) > 0);
  if (first) selectedUnit = first.id;
  render();
  document.addEventListener('click', onClick);
  document.getElementById('tabbar').addEventListener('click', onTab);
  document.getElementById('btn-more').addEventListener('click', () => Sheets.moreSheet(state, api));
  window.addEventListener('pagehide', () => S.save(state));
  document.addEventListener('visibilitychange', () => { if (document.hidden) S.save(state); });
}

function screenHtml() {
  switch (tab) {
    case 'army': return Screens.renderArmy(state);
    case 'log': return Screens.renderLog(state);
    default: return Screens.renderCampaign(state);
  }
}

export function render(keepScroll = true) {
  if (!viewEl) return;
  const top = keepScroll ? viewEl.scrollTop : 0;
  viewEl.innerHTML = screenHtml();
  viewEl.scrollTop = top;
  document.querySelectorAll('.tab').forEach(b => {
    const on = b.dataset.tab === tab;
    b.classList.toggle('is-active', on);
    if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
}

function onTab(e) {
  const btn = e.target.closest('.tab');
  if (!btn) return;
  const next = btn.dataset.tab;
  if (!TABS.includes(next) || next === tab) return;
  tab = next;
  render(false);
  viewEl.scrollTop = 0;
}

/* ================= المعركة ================= */

function battleHtml(stage) {
  const units = UNITS.filter(u => S.unitUnlocked(state, u));
  return `<div class="battle" id="battle-layer">
    <div class="battle-top">
      <button class="icon-btn" data-act="exitBattle" aria-label="خروج">${icon('back', 18)}</button>
      <div class="battle-title">${esc(stage.name)}</div>
      <div class="wave-chip"><span id="hud-wave">1 / ${stage.waves}</span> موجة</div>
    </div>
    <div class="battle-bars">
      <div class="hp-wrap ally">
        <span class="hp-label">قاعدتك</span>
        <div class="hp"><i id="hud-ally" style="width:100%"></i></div>
      </div>
      ${stage.mode === 'attack'
        ? `<div class="hp-wrap foe">
            <span class="hp-label">قلعة العدو</span>
            <div class="hp"><i id="hud-foe" style="width:100%"></i></div>
          </div>`
        : `<div class="hp-wrap foe"><span class="hp-label">صمود</span><div class="hp static"><i style="width:100%"></i></div></div>`}
    </div>
    <div class="field-wrap">
      <canvas id="battle-canvas"></canvas>
      <div class="lane-hint" id="lane-hint">اضغط على الخط اللي عايز تنزّل فيه</div>
    </div>
    <div class="battle-bottom">
      <div class="energy-wrap">
        <div class="energy"><i id="hud-energy"></i></div>
        <span class="energy-num" id="hud-energy-num">4</span>
      </div>
      <div class="unit-cards" id="unit-cards">
        ${units.map(u => `<button class="ucard" data-act="pickUnit" data-id="${u.id}" data-cost="${u.cost}">
          <span class="ucard-ico">${icon(u.icon, 20)}</span>
          <b>${esc(u.name)}</b>
          <span class="ucard-cost">${u.cost} طاقة</span>
        </button>`).join('')}
      </div>
    </div>
  </div>`;
}

function startBattle(stageId) {
  const stage = STAGES.find(s => s.id === stageId);
  if (!stage) return;
  if (!S.stageUnlocked(state, stage)) { toast('المرحلة دي لسه مقفولة', 'bad'); return; }
  currentStage = stage;
  closeSheet();
  const layer = h(battleHtml(stage));
  document.body.appendChild(layer);
  document.body.style.overflow = 'hidden';

  const canvas = layer.querySelector('#battle-canvas');
  battleCtrl = createBattle(canvas, {
    stage, state,
    sfx: (k) => sfx(k === 'hit' || k === 'arrow' ? 'tap' : k),
    onEnd: (res) => endBattle(res)
  });

  canvas.addEventListener('pointerdown', (ev) => {
    if (!battleCtrl) return;
    const lane = battleCtrl.laneFromY(ev.clientY);
    deployAt(lane, ev);
  });

  markSelected();
  hintFade();
  battleTimer = setInterval(updateHud, 110);
  updateHud();
}

function hintFade() {
  const el = document.getElementById('lane-hint');
  if (!el) return;
  setTimeout(() => { if (el) el.style.opacity = '0'; }, 4200);
}

function markSelected() {
  document.querySelectorAll('.ucard').forEach(c => c.classList.toggle('sel', c.dataset.id === selectedUnit));
}

function deployAt(lane, ev) {
  const res = battleCtrl.deploy(lane, selectedUnit);
  if (!res.ok) {
    if (res.reason === 'energy') toast('الطاقة مش كفاية', 'bad');
    else if (res.reason === 'full') toast('الخط مليان', 'bad');
    return;
  }
  vibrate(8);
  if (ev) {
    const layer = document.getElementById('battle-layer');
    const r = layer.getBoundingClientRect();
    const chip = h('<span class="deploy-chip"></span>');
    chip.style.left = (ev.clientX - r.left) + 'px';
    chip.style.top = (ev.clientY - r.top) + 'px';
    layer.appendChild(chip);
    setTimeout(() => chip.remove(), 700);
  }
}

function updateHud() {
  if (!battleCtrl) return;
  const s = battleCtrl.snapshot();
  const ally = document.getElementById('hud-ally');
  const foe = document.getElementById('hud-foe');
  const wave = document.getElementById('hud-wave');
  const en = document.getElementById('hud-energy');
  const enNum = document.getElementById('hud-energy-num');
  if (ally) ally.style.width = Math.max(0, s.allyBase) + '%';
  if (foe && s.mode === 'attack') foe.style.width = Math.max(0, s.foeBase) + '%';
  if (wave) wave.textContent = Math.min(s.wave || 1, s.waves) + ' / ' + s.waves;
  if (en) en.style.width = (s.energy / 10 * 100) + '%';
  if (enNum) enNum.textContent = Math.floor(s.energy);
  document.querySelectorAll('.ucard').forEach(c => {
    const cost = Number(c.dataset.cost);
    c.classList.toggle('disabled', s.energy < cost);
  });
}

function endBattle(res) {
  if (battleTimer) { clearInterval(battleTimer); battleTimer = null; }
  if (battleCtrl) { battleCtrl.destroy(); battleCtrl = null; }
  const layer = document.getElementById('battle-layer');
  if (layer) layer.remove();
  document.body.style.overflow = '';
  const record = S.recordBattle(state, res);
  S.save(state);
  render();
  if (record) {
    if (res.win) { sfx('win'); confetti(record.stars >= 3 ? 46 : 26); }
    else sfx('lose');
    Sheets.resultSheet(state, res, record, api, startBattle);
  }
}

/* ================= الأحداث ================= */

function onClick(e) {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  const id = el.dataset.id;

  switch (act) {
    case 'play': startBattle(Number(id)); break;
    case 'pickUnit': {
      selectedUnit = id;
      markSelected();
      const hint = document.getElementById('lane-hint');
      if (hint) { hint.textContent = 'دلوقتي اضغط على الخط'; hint.style.opacity = '1'; }
      break;
    }
    case 'exitBattle': {
      if (battleCtrl) { battleCtrl.destroy(); battleCtrl = null; }
      if (battleTimer) { clearInterval(battleTimer); battleTimer = null; }
      const layer = document.getElementById('battle-layer');
      if (layer) layer.remove();
      document.body.style.overflow = '';
      toast('خرجت من المعركة');
      break;
    }
    case 'upgrade': {
      const r = S.buyUpgrade(state, id);
      if (!r.ok) { toast(r.reason === 'cash' ? 'الغنائم مش كفاية' : 'مش متاح', 'bad'); break; }
      sfx('buy'); vibrate(10);
      S.save(state);
      render();
      const newly = S.checkAchievements(state);
      if (newly.length) { toast('إنجاز: ' + newly[0].name, 'good'); confetti(16); }
      break;
    }
    case 'toggleSound': {
      state.settings.sound = !state.settings.sound;
      setSound(state.settings.sound);
      S.save(state);
      Sheets.moreSheet(state, api);
      break;
    }
    case 'openAbout': Sheets.aboutSheet(state, api); break;
    case 'closeSheet': closeSheet(); break;
    case 'resetAsk': { const b = document.getElementById('reset-confirm'); if (b) b.style.display = 'block'; break; }
    case 'doReset': {
      state = S.resetState();
      S.save(state);
      closeSheet();
      render(false);
      toast('لعبة جديدة', 'good');
      break;
    }
    case 'exportSave': Sheets.exportSheet(state, api); break;
    case 'copyCode': {
      const ta = document.getElementById('save-code');
      if (!ta) break;
      ta.select();
      try { navigator.clipboard.writeText(ta.value); toast('الكود اتنسخ', 'good'); }
      catch (err) { toast('انسخ الكود بإيدك', 'bad'); }
      break;
    }
    case 'importSave': Sheets.importSheet(state, api); break;
    case 'doImport': {
      const ta = document.getElementById('import-code');
      if (!ta || !ta.value.trim()) { toast('الصق الكود الأول', 'bad'); break; }
      try {
        state = S.importCode(ta.value);
        S.save(state);
        closeSheet();
        render(false);
        toast('التقدم اتحمّل', 'good');
      } catch (err) { toast('الكود مش صحيح', 'bad'); }
      break;
    }
    case 'nextStage': {
      const next = Number(id);
      closeSheet();
      if (STAGES.find(s => s.id === next) && S.stageUnlocked(state, STAGES.find(s => s.id === next))) startBattle(next);
      break;
    }
    default: break;
  }
}

export const api = {
  save: () => S.save(state),
  refresh: () => render(),
  startBattle,
  state: () => state
};

export function getState() { return state; }
