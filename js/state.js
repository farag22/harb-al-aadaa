/* حالة اللعبة: تقدّم اللاعب، الوحدات، النجوم، الحفظ المحلي */

import { APP, UNITS, STAGES, ACHIEVEMENTS } from './data.js';

export const MAX_LEVEL = 25;

export function defaultState() {
  const s = {
    v: 2,
    created: Date.now(),
    cash: 0,
    units: {},          // id -> level
    stars: {},          // stageId -> 1..3
    achievements: {},   // id -> ts
    wins: 0,
    losses: 0,
    bosses: 0,
    defends: 0,
    battles: 0,
    log: [],            // آخر المعارك
    settings: { sound: true },
    lastStage: 1
  };
  for (const u of UNITS) s.units[u.id] = u.unlockStage === 0 ? 1 : 0;
  return s;
}

export function load() {
  try {
    const raw = localStorage.getItem(APP.saveKey);
    if (!raw) return defaultState();
    return migrate(JSON.parse(raw));
  } catch (e) {
    console.warn('load failed', e);
    return defaultState();
  }
}

function migrate(s) {
  const base = defaultState();
  const out = Object.assign({}, base, s || {});
  out.units = Object.assign({}, base.units, s && s.units ? s.units : {});
  out.stars = (s && s.stars) || {};
  out.achievements = (s && s.achievements) || {};
  out.settings = Object.assign({}, base.settings, s && s.settings ? s.settings : {});
  out.log = Array.isArray(s && s.log) ? s.log.slice(0, 20) : [];
  return out;
}

export function save(s) {
  try { localStorage.setItem(APP.saveKey, JSON.stringify(s)); return true; }
  catch (e) { console.warn('save failed', e); return false; }
}

/* ---------- الوحدات ---------- */
export function unitLevel(s, id) {
  return s.units[id] || 0;
}

export function unitStats(unit, level) {
  const lv = Math.max(1, level);
  const mult = 1 + (lv - 1) * 0.12;
  return {
    hp: Math.round(unit.hp * mult),
    dmg: Math.round(unit.dmg * mult),
    range: unit.range,
    rate: unit.rate,
    speed: unit.speed,
    cost: unit.cost,
    ranged: !!unit.ranged,
    splash: unit.splash || 0
  };
}

export function upgradeCost(unit, level) {
  return Math.round(unit.cost * 26 * Math.pow(1.34, Math.max(0, level - 1)));
}

export function canUpgrade(s, unit) {
  const lv = unitLevel(s, unit.id);
  if (lv <= 0) return false;
  if (lv >= MAX_LEVEL) return false;
  return s.cash >= upgradeCost(unit, lv);
}

export function buyUpgrade(s, id) {
  const u = UNITS.find(x => x.id === id);
  if (!u) return { ok: false };
  const lv = unitLevel(s, id);
  if (lv <= 0) return { ok: false, reason: 'locked' };
  if (lv >= MAX_LEVEL) return { ok: false, reason: 'max' };
  const cost = upgradeCost(u, lv);
  if (s.cash < cost) return { ok: false, reason: 'cash' };
  s.cash -= cost;
  s.units[id] = lv + 1;
  return { ok: true, level: lv + 1, cost };
}

export function unitUnlocked(s, unit) {
  if (unit.unlockStage === 0) return true;
  const stage = STAGES.find(st => st.unlock === unit.id);
  if (!stage) return true;
  return !!s.stars[stage.id];
}

export function unlockedUnits(s) {
  return UNITS.filter(u => unitUnlocked(s, u));
}

/* ---------- المراحل ---------- */
export function stageUnlocked(s, stage) {
  if (stage.id === 1) return true;
  return !!s.stars[stage.id - 1];
}

export function totalStars(s) {
  return Object.values(s.stars).reduce((n, v) => n + v, 0);
}

export function clearedCount(s) {
  return Object.keys(s.stars).length;
}

export function starsFor(hpPct, win) {
  if (!win) return 0;
  if (hpPct >= 0.75) return 3;
  if (hpPct >= 0.35) return 2;
  return 1;
}

export function rewardFor(stage, stars) {
  const base = stage.reward * (0.6 + 0.4 * stars);
  return Math.round(base);
}

/** يسجّل نتيجة المعركة ويرجّع تفاصيل المكافأة */
export function recordBattle(s, res) {
  const stage = STAGES.find(x => x.id === res.stageId);
  if (!stage) return null;
  const win = !!res.win;
  const stars = starsFor(res.hpPct, win);
  const firstClear = win && !s.stars[stage.id];
  let cash = 0;
  if (win) {
    cash = rewardFor(stage, stars);
    if (firstClear) cash = Math.round(cash * 1.6);
    s.cash += cash;
    s.stars[stage.id] = Math.max(s.stars[stage.id] || 0, stars);
    s.wins += 1;
    if (stage.boss) s.bosses += 1;
    if (stage.mode === 'defend') s.defends += 1;
    s.lastStage = Math.min(STAGES.length, Math.max(s.lastStage, stage.id + 1));
  } else {
    s.losses += 1;
    cash = Math.round(stage.reward * 0.12);
    s.cash += cash;
  }
  s.battles += 1;
  s.log = [{ stageId: stage.id, name: stage.name, win, stars, cash, at: Date.now() }].concat(s.log || []).slice(0, 12);
  const newAch = checkAchievements(s);
  return { stars, cash, firstClear, win, newAch };
}

/* ---------- الإنجازات ---------- */
export function metricValue(s, metric) {
  switch (metric) {
    case 'wins': return s.wins || 0;
    case 'stars': return totalStars(s);
    case 'cleared': return clearedCount(s);
    case 'bosses': return s.bosses || 0;
    case 'defends': return s.defends || 0;
    case 'units': return unlockedUnits(s).length;
    case 'threeStars': return Object.values(s.stars).filter(v => v >= 3).length;
    default: return 0;
  }
}

export function checkAchievements(s) {
  const out = [];
  for (const a of ACHIEVEMENTS) {
    if (s.achievements[a.id]) continue;
    if (metricValue(s, a.metric) >= a.goal) {
      s.achievements[a.id] = Date.now();
      out.push(a);
    }
  }
  return out;
}

/* ---------- الحفظ اليدوي ---------- */
export function exportCode(s) {
  const bytes = new TextEncoder().encode(JSON.stringify(s));
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

export function importCode(code) {
  const bin = atob(String(code).trim());
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const parsed = JSON.parse(new TextDecoder().decode(bytes));
  if (!parsed || typeof parsed !== 'object' || typeof parsed.cash !== 'number') throw new Error('bad');
  return migrate(parsed);
}

export function resetState() {
  return defaultState();
}
