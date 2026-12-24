/* واجهة التطبيق: الربط، الأحداث، التحديث الحيّ */

import * as D from './data.js';
import * as F from './format.js';
import * as S from './state.js';
import * as Screens from './screens.js';
import * as Sheets from './sheets.js';
import { openSheet, closeSheet, toast, confetti, h, vibrate, sfx, setSound, isSheetOpen, sparkline, miniSpark, esc } from './dom.js';

let state = null;
let tab = 'home';
let empireSeg = 'biz';
let assetSeg = 'cars';
let marketSeg = 'gold';
let goldQty = 1;
let stockQty = 10;
let viewEl = null;
let lastRaidCheck = 0;
let lastSave = 0;
let booted = false;

const TABS = ['home', 'empire', 'market', 'war', 'league'];

/* ---------- تشغيل ---------- */
export function boot() {
  state = S.load();
  viewEl = document.getElementById('view');
  setSound(state.settings.sound);

  S.settleLeague(state, Date.now());
  S.genEnemies(state, Date.now(), true);
  S.raidCheck(state, Date.now());

  render();

  const pending = S.offlineCheck(state, Date.now());
  if (pending) {
    state.pending = pending;
    setTimeout(() => Sheets.offlineSheet(pending, api), 700);
  }

  document.addEventListener('click', onClick);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
  document.getElementById('tabbar').addEventListener('click', onTabClick);
  document.getElementById('btn-more').addEventListener('click', () => Sheets.moreSheet(state, api));

  window.addEventListener('pagehide', () => S.save(state));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) S.save(state);
    else {
      S.raidCheck(state, Date.now());
      render();
    }
  });

  const newly = S.checkAchievements(state);
  if (newly.length) toast('إنجاز جديد: ' + newly[0].name, 'good');
  booted = true;
}

/* ---------- الرسم ---------- */
function screenHtml() {
  const c = S.calc(state);
  switch (tab) {
    case 'empire': return Screens.renderEmpire(state, c, empireSeg, assetSeg);
    case 'market': return Screens.renderMarket(state, c, marketSeg, goldQty);
    case 'war': return Screens.renderWar(state, c);
    case 'league': return Screens.renderLeague(state, c);
    default: return Screens.renderHome(state, c);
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
    if (on) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  tick();
}

function setText(sel, txt) {
  const nodes = document.querySelectorAll(sel);
  nodes.forEach(n => { if (n.textContent !== txt) n.textContent = txt; });
}

export function tick() {
  if (!state) return;
  const c = S.calc(state);
  setText('[data-live="cash"]', F.money(state.cash, { full: true }));
  setText('[data-live="income"]', F.moneyShort(c.income));
  setText('[data-live="networth"]', F.money(c.netWorth));
  setText('[data-live="tapvalue"]', '+' + F.fmt(c.tapValue));
  setText('[data-live="goldhold"]', F.grams(state.gold.grams));
  setText('[data-live="power"]', F.fmt(S.armyPower(state)));
  setText('[data-live="defense"]', F.fmt(S.defensePower(state)));
  setText('[data-live="glory"]', F.fmtInt(state.army.glory || 0));

  // حالة أزرار الشراء
  document.querySelectorAll('[data-cost]').forEach(btn => {
    const cost = Number(btn.dataset.cost || 0);
    if (!btn.dataset.act || btn.dataset.act === 'sellGold') return;
    btn.classList.toggle('can', state.cash >= cost);
    btn.classList.remove('off');
  });

  // السوق
  if (tab === 'market') {
    setText('[data-live="goldprice"]', F.fmtInt(state.gold.price));
    setText('[data-live="goldvalue"]', F.money(state.gold.grams * state.gold.price));
    const hist = state.gold.hist;
    const delta = (state.gold.price - (hist[0] || state.gold.price)) / (hist[0] || 1);
    const dEl = document.querySelector('[data-live="golddelta"]');
    if (dEl) {
      dEl.className = 'delta ' + (delta >= 0 ? 'up' : 'down');
      dEl.textContent = (delta >= 0 ? '▲ ' : '▼ ') + F.pct(delta);
    }
    const sparkEl = document.querySelector('[data-live="goldspark"]');
    if (sparkEl) sparkEl.innerHTML = sparkline(hist);
    for (const st of D.STOCKS) {
      const hs = state.stocks[st.id];
      setText('[data-live="stockprice-' + st.id + '"]', F.fmtInt(hs.price));
      const d = (hs.price - (hs.hist[0] || hs.price)) / (hs.hist[0] || 1);
      const el = document.querySelector('[data-live="stockdelta-' + st.id + '"]');
      if (el) {
        el.className = 'delta ' + (d >= 0 ? 'up' : 'down');
        el.textContent = (d >= 0 ? '▲ ' : '▼ ') + F.pct(d);
      }
      const sp = document.querySelector('[data-live="stockspark-' + st.id + '"]');
      if (sp) sp.innerHTML = miniSpark(hs.hist);
    }
  }

  if (tab === 'league') {
    const v = S.leagueView(state);
    setText('[data-live="leagueends"]', F.dur(v.endsAt - Date.now()));
  }
}

/* ---------- الأحداث ---------- */
function onTabClick(e) {
  const btn = e.target.closest('.tab');
  if (!btn) return;
  const next = btn.dataset.tab;
  if (!TABS.includes(next) || next === tab) return;
  tab = next;
  render(false);
  viewEl.scrollTop = 0;
}

function floatChip(zone, text, x, y) {
  if (!zone) return;
  const chip = h(`<span class="float-chip">${text}</span>`);
  chip.style.left = x + 'px';
  chip.style.top = y + 'px';
  zone.appendChild(chip);
  setTimeout(() => chip.remove(), 950);
}

function ripple(zone) {
  if (!zone) return;
  const r = h('<span class="ripple"></span>');
  zone.appendChild(r);
  setTimeout(() => r.remove(), 640);
}

function onClick(e) {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  const id = el.dataset.id;

  switch (act) {
    case 'tap': {
      const zone = el.closest('.tapzone');
      const rect = zone.getBoundingClientRect();
      const x = (e.clientX || rect.left + rect.width / 2) - rect.left;
      const y = (e.clientY || rect.top + rect.height / 2) - rect.top;
      const gain = S.doTap(state);
      floatChip(zone, '+' + F.fmt(gain), x - 16, y - 20);
      ripple(zone);
      vibrate(8);
      sfx('tap');
      setText('[data-live="cash"]', F.money(state.cash, { full: true }));
      break;
    }

    case 'upTap': {
      const r = S.upgradeTap(state);
      if (!r.ok) return toast('الكاش مش كفاية', 'bad');
      sfx('buy'); vibrate(10);
      afterAction('قوة الضغطة بقت مستوى ' + r.level);
      break;
    }

    case 'buyBiz': {
      const r = S.buyBiz(state, id);
      if (!r.ok) return toast(r.reason === 'locked' ? 'المشروع ده لسه مقفول' : 'الكاش مش كفاية', 'bad');
      sfx('buy'); vibrate(10);
      afterAction(r.name + ' مستوى ' + r.level);
      break;
    }

    case 'buyAsset': {
      const r = S.buyAsset(state, id);
      if (!r.ok) return toast('الكاش مش كفاية', 'bad');
      sfx('win'); vibrate(14); confetti(26);
      afterAction('بقيت مالك ' + r.asset.name);
      break;
    }

    case 'segEmpire': empireSeg = el.dataset.seg; render(); break;
    case 'segAsset': assetSeg = el.dataset.seg; render(); break;
    case 'segMarket': marketSeg = el.dataset.seg; render(); break;

    case 'goldQty': {
      const d = Number(el.dataset.d);
      const steps = [1, 2, 5, 10, 25, 50, 100];
      let i = steps.indexOf(goldQty);
      if (i < 0) i = 0;
      i = Math.max(0, Math.min(steps.length - 1, i + d));
      goldQty = steps[i];
      render();
      break;
    }

    case 'buyGold': {
      const r = S.buyGold(state, goldQty);
      if (!r.ok) return toast('الكاش مش كفاية', 'bad');
      sfx('buy');
      afterAction('اشتريت ' + F.grams(goldQty));
      break;
    }

    case 'sellGold': {
      const r = S.sellGold(state, goldQty);
      if (!r.ok) return toast('معندكش دهب كفاية', 'bad');
      sfx('buy');
      afterAction('بعت ' + F.grams(goldQty) + ' بـ ' + F.money(r.gain));
      break;
    }

    case 'openStock': Sheets.stockSheet(state, api, id); break;
    case 'stockQty': {
      const d = Number(el.dataset.d);
      const steps = [1, 5, 10, 50, 100, 500];
      let i = steps.indexOf(stockQty);
      if (i < 0) i = 0;
      i = Math.max(0, Math.min(steps.length - 1, i + d));
      stockQty = steps[i];
      Sheets.stockSheet(state, api, id);
      break;
    }
    case 'buyStock': {
      const r = S.buyStock(state, id, stockQty);
      if (!r.ok) return toast('الكاش مش كفاية', 'bad');
      sfx('buy');
      toast('اشتريت ' + r.shares + ' سهم', 'good');
      Sheets.stockSheet(state, api, id);
      refresh();
      break;
    }
    case 'sellStock': {
      const r = S.sellStock(state, id, stockQty);
      if (!r.ok) return toast('معندكش أسهم كفاية', 'bad');
      sfx('buy');
      toast('بعت ' + r.shares + ' سهم بـ ' + F.money(r.gain), 'good');
      Sheets.stockSheet(state, api, id);
      refresh();
      break;
    }

    case 'buyUnit': {
      const r = S.buyUnit(state, id);
      if (!r.ok) return toast('الكاش مش كفاية', 'bad');
      sfx('buy'); vibrate(10);
      afterAction(r.unit.name + ' بقوا ' + r.level);
      break;
    }

    case 'buyWall': {
      const r = S.buyWall(state);
      if (!r.ok) return toast('الكاش مش كفاية', 'bad');
      sfx('buy');
      afterAction('الأسوار مستوى ' + r.level);
      break;
    }

    case 'gloryUp': {
      const r = S.buyGloryUp(state, id);
      if (!r.ok) return toast('المجد مش كفاية', 'bad');
      sfx('win');
      afterAction('ترقية مجد اتمت');
      break;
    }

    case 'invade': {
      const r = S.battle(state, id);
      if (!r.ok) {
        if (r.reason === 'noarmy') toast('ابنِ جيش الأول', 'bad');
        else toast('المعركة مش متاحة', 'bad');
        return;
      }
      sfx(r.win ? 'win' : 'lose');
      if (r.win) confetti(30); else vibrate([20, 40, 20]);
      Sheets.battleSheet(r, api);
      checkAch();
      refresh();
      break;
    }

    case 'campaign': {
      const r = S.campaignFight(state);
      if (!r.ok) {
        if (r.reason === 'weak') toast('محتاج قوة ' + F.fmt(r.need), 'bad');
        else toast('خلصت الحملات كلها', 'good');
        return;
      }
      sfx('win'); confetti(34);
      Sheets.battleSheet({
        win: true, enemy: { name: r.stage.name }, loot: { cash: r.stage.lootCash, gold: r.stage.lootGold, glory: r.stage.glory }, repair: r.repair
      }, api);
      checkAch();
      refresh();
      break;
    }

    case 'openWheel': Sheets.wheelSheet(state, api); break;
    case 'spin': Sheets.spinAnimation(state, api); break;
    case 'spinAgain': Sheets.spinAnimation(state, api); break;
    case 'openAch': Sheets.achSheet(state, api); break;
    case 'openPrestige': Sheets.prestigeSheet(state, api); break;

    case 'doPrestige': {
      const r = S.doPrestige(state);
      if (!r.ok) return toast('لسه محتاج ثروة أكتر', 'bad');
      closeSheet();
      sfx('win'); confetti(40);
      toast('إعادة تأسيس! +' + r.gain + ' هيبة', 'good');
      checkAch();
      refresh();
      break;
    }

    case 'claimLeague': {
      const r = S.claimLeagueReward(state);
      if (!r.ok) return;
      sfx('win'); confetti(24);
      toast('استلمت ' + F.money(r.amount), 'good');
      refresh();
      break;
    }

    case 'claimOffline': {
      const amount = S.claimOffline(state, state.pending);
      closeSheet();
      if (amount) { sfx('win'); confetti(18); toast('استلمت ' + F.money(amount), 'good'); }
      refresh();
      break;
    }

    case 'toggleSound': {
      state.settings.sound = !state.settings.sound;
      setSound(state.settings.sound);
      S.save(state);
      Sheets.moreSheet(state, api);
      toast(state.settings.sound ? 'الأصوات شغالة' : 'الأصوات مقفولة');
      break;
    }

    case 'openExport': Sheets.exportSheet(state, api); break;
    case 'copyCode': {
      const ta = document.getElementById('save-code');
      if (!ta) return;
      ta.select();
      try {
        navigator.clipboard.writeText(ta.value);
        toast('الكود اتنسخ', 'good');
      } catch (err) {
        toast('انسخ الكود بإيدك', 'bad');
      }
      break;
    }
    case 'openImport': Sheets.importSheet(state, api); break;
    case 'doImport': {
      const ta = document.getElementById('import-code');
      if (!ta || !ta.value.trim()) return toast('الصق الكود الأول', 'bad');
      try {
        const next = S.importCode(ta.value);
        state = next;
        S.save(state);
        closeSheet();
        S.genEnemies(state, Date.now(), true);
        render(false);
        toast('التقدم اتحمّل', 'good');
      } catch (err) {
        toast('الكود مش صحيح', 'bad');
      }
      break;
    }

    case 'resetAsk': {
      const box = document.getElementById('reset-confirm');
      if (box) box.style.display = 'block';
      break;
    }
    case 'doReset': {
      state = S.resetState();
      S.save(state);
      S.genEnemies(state, Date.now(), true);
      closeSheet();
      render(false);
      toast('لعبة جديدة — بالتوفيق', 'good');
      break;
    }

    case 'openAbout': Sheets.aboutSheet(state, api); break;
    case 'openMore': Sheets.moreSheet(state, api); break;
    case 'closeSheet': closeSheet(); break;
    case 'go': {
      if (TABS.includes(el.dataset.tab)) {
        tab = el.dataset.tab;
        closeSheet();
        render(false);
        viewEl.scrollTop = 0;
      }
      break;
    }
    default: break;
  }
}

function afterAction(msg) {
  if (msg) toast(msg, 'good');
  checkAch();
  refresh();
}

function checkAch() {
  const newly = S.checkAchievements(state);
  if (newly.length) {
    const a = newly[0];
    setTimeout(() => toast('إنجاز: ' + a.name + ' (+1% دخل)', 'good'), 420);
    confetti(18);
  }
}

function refresh() {
  S.save(state);
  render();
}

/* ---------- حلقة اللعبة ---------- */
export function loop() {
  if (!state || !booted) return;
  const now = Date.now();
  S.accrue(state, now);
  if (S.tickMarket(state, now)) {
    // السوق اتحرك
  }
  if (now - lastSave > 5000) { S.save(state); lastSave = now; }
  if (now - lastRaidCheck > 60000) {
    lastRaidCheck = now;
    const reports = S.raidCheck(state, now);
    if (reports.length) {
      const win = reports.filter(r => r.win).length;
      const loss = reports.filter(r => !r.win).reduce((n, r) => n + (r.loss || 0), 0);
      if (loss > 0) toast('غارة على أرضك: خسرت ' + F.money(loss), 'bad');
      else toast('صدّيت ' + win + ' غارة على أرضك', 'good');
    }
  }
  S.settleLeague(state, now);
  S.genEnemies(state, now);
  tick();
}

/* ---------- API للشيتات ---------- */
export const api = {
  save: () => S.save(state),
  refresh: () => refresh(),
  getQty: () => stockQty,
  state: () => state
};

export function getState() { return state; }
