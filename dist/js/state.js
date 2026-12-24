/* حالة اللعبة: حفظ محلي، حسابات، وحركات اللاعب */

import { APP, BUSINESSES, STOCKS, ALL_ASSETS, ACHIEVEMENTS, WHEEL, LEAGUES, RIVAL_FIRST, RIVAL_LAST, TITLES, UNITS, WAR_UPGRADES, CAMPAIGNS, ENEMY_FIRST, ENEMY_TITLE } from './data.js';
import { clamp } from './format.js';

export const PRESTIGE_MIN = 5e6;
export const OFFLINE_CAP_H = 8;
export const OFFLINE_RATE = 0.6;
export const WEEK_MS = 7 * 86400e3;
export const GOLD_SPREAD = 0.015;

/* ---------- أدوات ---------- */
export function hash32(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function startOfWeek(now) {
  const d = new Date(now);
  const day = (d.getDay() + 6) % 7; // Monday = 0
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - day);
  return d.getTime();
}

export function startOfDay(now) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/* ---------- الحالة الافتراضية ---------- */
export function defaultState(now = Date.now()) {
  const s = {
    v: 1,
    created: now,
    lastSeen: now,
    cash: 0,
    totalEarned: 0,
    taps: 0,
    tapLevel: 0,
    biz: {},
    gold: { grams: 0, price: 6250, hist: [6250] },
    stocks: {},
    assets: {},
    ach: {},
    wheel: { last: 0, spins: 0, streak: 0 },
    boosts: [],
    prestige: { points: 0, count: 0 },
    league: {
      weekStart: startOfWeek(now),
      index: 0,
      bestRank: 99,
      earnBase: 0,
      reward: null,
      history: []
    },
    settings: { sound: true },
    army: { units: {}, walls: 0, glory: 0, gloryAtk: 0, gloryDef: 0 },
    war: {
      enemies: [], genAt: 0, genPower: 0, lastRaid: 0, reports: [],
      wins: 0, losses: 0, campaign: 0, log: []
    },
    stats: { goldBought: 0, goldSold: 0, trades: 0, bestNetWorth: 0, offlineEarned: 0, prestigedAt: 0 },
    pending: null
  };
  for (const b of BUSINESSES) s.biz[b.id] = 0;
  for (const u of UNITS) s.army.units[u.id] = 0;
  for (const st of STOCKS) s.stocks[st.id] = { shares: 0, price: st.price, hist: [st.price] };
  return s;
}

/* ---------- حفظ واسترجاع ---------- */
export function load() {
  try {
    const raw = localStorage.getItem(APP.saveKey);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return migrate(parsed);
  } catch (e) {
    console.warn('save load failed', e);
    return defaultState();
  }
}

function migrate(s) {
  const base = defaultState();
  const out = Object.assign({}, base, s);
  out.biz = Object.assign({}, base.biz, s.biz || {});
  out.stocks = Object.assign({}, base.stocks, s.stocks || {});
  out.assets = s.assets || {};
  out.ach = s.ach || {};
  out.wheel = Object.assign({}, base.wheel, s.wheel || {});
  out.prestige = Object.assign({}, base.prestige, s.prestige || {});
  out.league = Object.assign({}, base.league, s.league || {});
  out.settings = Object.assign({}, base.settings, s.settings || {});
  out.stats = Object.assign({}, base.stats, s.stats || {});
  out.gold = Object.assign({}, base.gold, s.gold || {});
  out.army = Object.assign({}, base.army, s.army || {});
  out.army.units = Object.assign({}, base.army.units, (s.army && s.army.units) || {});
  out.war = Object.assign({}, base.war, s.war || {});
  if (!Array.isArray(out.war.enemies)) out.war.enemies = [];
  if (!Array.isArray(out.war.reports)) out.war.reports = [];
  if (!Array.isArray(out.gold.hist) || !out.gold.hist.length) out.gold.hist = [out.gold.price];
  out.boosts = Array.isArray(s.boosts) ? s.boosts : [];
  for (const st of STOCKS) {
    const h = out.stocks[st.id] || { shares: 0, price: st.price, hist: [st.price] };
    if (!Array.isArray(h.hist) || !h.hist.length) h.hist = [h.price];
    out.stocks[st.id] = h;
  }
  return out;
}

export function save(s) {
  try {
    localStorage.setItem(APP.saveKey, JSON.stringify(s));
    return true;
  } catch (e) {
    console.warn('save failed', e);
    return false;
  }
}

/* ---------- حسابات ---------- */
export function bizCost(b, level) {
  return Math.ceil(b.cost * Math.pow(b.growth, level));
}

export function bizUnlocked(s, index) {
  if (index === 0) return true;
  const prev = BUSINESSES[index - 1];
  return (s.biz[prev.id] || 0) >= 3;
}

export function activeBoost(s, now) {
  s.boosts = (s.boosts || []).filter(b => b.until > now);
  let m = 1;
  for (const b of s.boosts) if (b.type === 'income') m *= b.mult;
  return m;
}

export function assetMultiplier(s) {
  let m = 1;
  for (const id in s.assets) {
    if (!s.assets[id]) continue;
    const a = ALL_ASSETS.find(x => x.id === id);
    if (a) m *= a.mult;
  }
  return m;
}

export function stakeBonus(s) {
  let bonus = 0;
  for (const st of STOCKS) {
    const h = s.stocks[st.id];
    if (h && h.shares * h.price >= 50000) bonus += 0.03;
  }
  return bonus;
}

export function calc(s, now = Date.now()) {
  const achCount = Object.keys(s.ach).length;
  const prestigeMult = 1 + s.prestige.points * 0.15;
  const achMult = 1 + achCount * 0.01;
  const assetMult = assetMultiplier(s);
  const stake = 1 + stakeBonus(s);
  const boost = activeBoost(s, now);
  const mult = prestigeMult * achMult * assetMult * stake * boost;

  const bizRate = BUSINESSES.reduce((sum, b) => sum + (s.biz[b.id] || 0) * b.rate, 0);
  const income = bizRate * mult;
  const tapBase = (1 + s.tapLevel * 2) * mult;
  const tapValue = tapBase + income * 0.02;

  const goldValue = s.gold.grams * s.gold.price;
  let stockValue = 0;
  let shares = 0;
  for (const st of STOCKS) {
    const h = s.stocks[st.id];
    if (!h) continue;
    stockValue += h.shares * h.price;
    shares += h.shares;
  }
  let assetValue = 0;
  for (const id in s.assets) {
    if (!s.assets[id]) continue;
    const a = ALL_ASSETS.find(x => x.id === id);
    if (a) assetValue += a.cost;
  }
  const netWorth = s.cash + goldValue + stockValue + assetValue;

  return {
    income, tapValue, tapBase, mult, prestigeMult, achMult, assetMult, stake, boost,
    goldValue, stockValue, shares, assetValue, netWorth,
    achCount,
    bizLevels: BUSINESSES.reduce((n, b) => n + (s.biz[b.id] || 0), 0),
    leagueScore: Math.max(0, s.totalEarned - s.league.earnBase)
  };
}

export function titleFor(netWorth) {
  let t = TITLES[0];
  for (const x of TITLES) if (netWorth >= x.min) t = x;
  return t.name;
}

export function tierFor(netWorth) {
  if (netWorth >= 1e9) return 4;
  if (netWorth >= 1e7) return 3;
  if (netWorth >= 1e6) return 2;
  if (netWorth >= 1e5) return 1;
  return 0;
}

export function topAsset(s, group) {
  let best = null;
  for (const a of ALL_ASSETS) {
    if (group && a.group !== group) continue;
    if (s.assets[a.id]) {
      if (!best || a.cost > best.cost) best = a;
    }
  }
  return best;
}

/* ---------- اقتصاد ---------- */
export function accrue(s, now = Date.now()) {
  const dt = clamp((now - s.lastSeen) / 1000, 0, 5);
  if (dt > 0) {
    const c = calc(s, now);
    const gain = c.income * dt;
    if (gain > 0) {
      s.cash += gain;
      s.totalEarned += gain;
    }
  }
  s.lastSeen = now;
}

export function doTap(s, now = Date.now()) {
  const c = calc(s, now);
  s.cash += c.tapValue;
  s.totalEarned += c.tapValue;
  s.taps += 1;
  return c.tapValue;
}

export function buyBiz(s, id, now = Date.now()) {
  const i = BUSINESSES.findIndex(b => b.id === id);
  if (i < 0) return { ok: false, reason: 'unknown' };
  if (!bizUnlocked(s, i)) return { ok: false, reason: 'locked' };
  const b = BUSINESSES[i];
  const level = s.biz[b.id] || 0;
  const cost = bizCost(b, level);
  if (s.cash < cost) return { ok: false, reason: 'cash' };
  s.cash -= cost;
  s.biz[b.id] = level + 1;
  return { ok: true, cost, level: level + 1, name: b.name };
}

export function upgradeTap(s) {
  const cost = tapUpgradeCost(s);
  if (s.cash < cost) return { ok: false, reason: 'cash' };
  s.cash -= cost;
  s.tapLevel += 1;
  return { ok: true, cost, level: s.tapLevel };
}

export function tapUpgradeCost(s) {
  return Math.ceil(40 * Math.pow(1.52, s.tapLevel));
}

/* الذهب */
export function buyGold(s, g) {
  g = Math.max(0, g);
  const unit = s.gold.price * (1 + GOLD_SPREAD);
  const cost = unit * g;
  if (g <= 0 || s.cash < cost) return { ok: false, reason: 'cash' };
  s.cash -= cost;
  s.gold.grams += g;
  s.stats.goldBought += g;
  return { ok: true, cost, grams: g };
}

export function sellGold(s, g) {
  g = Math.min(g, s.gold.grams);
  const unit = s.gold.price * (1 - GOLD_SPREAD);
  if (g <= 0) return { ok: false, reason: 'none' };
  const gain = unit * g;
  s.gold.grams -= g;
  s.cash += gain;
  s.totalEarned += gain;
  s.stats.goldSold += g;
  return { ok: true, gain, grams: g };
}

/* الأسهم */
export function buyStock(s, id, n) {
  const h = s.stocks[id];
  if (!h) return { ok: false, reason: 'unknown' };
  n = Math.max(0, Math.floor(n));
  const cost = h.price * n;
  if (n <= 0 || s.cash < cost) return { ok: false, reason: 'cash' };
  s.cash -= cost;
  h.shares += n;
  s.stats.trades += 1;
  return { ok: true, cost, shares: n };
}

export function sellStock(s, id, n) {
  const h = s.stocks[id];
  if (!h) return { ok: false, reason: 'unknown' };
  n = Math.min(Math.floor(n), h.shares);
  if (n <= 0) return { ok: false, reason: 'none' };
  const gain = h.price * n;
  h.shares -= n;
  s.cash += gain;
  s.totalEarned += gain;
  s.stats.trades += 1;
  return { ok: true, gain, shares: n };
}

/* الممتلكات */
export function buyAsset(s, id) {
  const a = ALL_ASSETS.find(x => x.id === id);
  if (!a) return { ok: false, reason: 'unknown' };
  if (s.assets[id]) return { ok: false, reason: 'owned' };
  if (s.cash < a.cost) return { ok: false, reason: 'cash' };
  s.cash -= a.cost;
  s.assets[id] = Date.now();
  return { ok: true, cost: a.cost, asset: a };
}

/* السوق بيتحرك */
export function tickMarket(s, now = Date.now()) {
  const slot = Math.floor(now / 2200);
  if (s.marketSlot === slot) return false;
  s.marketSlot = slot;

  // الذهب: حركة عشوائية مع رجوع بسيط للمتوسط
  const g = s.gold;
  const mean = 6250;
  const pull = (mean - g.price) / mean * 0.02;
  const step = (Math.random() - 0.5) * 0.009 + pull;
  g.price = clamp(g.price * (1 + step), 3800, 14000);
  g.hist.push(Math.round(g.price * 100) / 100);
  if (g.hist.length > 42) g.hist.shift();

  for (const st of STOCKS) {
    const h = s.stocks[st.id];
    if (!h) continue;
    const drift = 0.0004;
    const noise = (Math.random() - 0.5) * 0.0075 * st.vol;
    h.price = clamp(h.price * (1 + drift + noise), st.price * 0.25, st.price * 6);
    h.price = Math.round(h.price * 100) / 100;
    h.hist.push(h.price);
    if (h.hist.length > 42) h.hist.shift();
  }
  return true;
}

/* ---------- الإنجازات ---------- */
export function metricValue(s, c, metric) {
  switch (metric) {
    case 'taps': return s.taps;
    case 'bizLevels': return c.bizLevels;
    case 'totalEarned': return s.totalEarned;
    case 'netWorth': return c.netWorth;
    case 'goldGrams': return s.gold.grams;
    case 'shares': return c.shares;
    case 'carsOwned': return countGroup(s, 'cars');
    case 'homesOwned': return countGroup(s, 'homes');
    case 'yachtsOwned': return countGroup(s, 'yachts');
    case 'wheelSpins': return s.wheel.spins;
    case 'prestigeCount': return s.prestige.count;
    case 'income': return c.income;
    case 'leagueBest': return s.league.bestRank;
    case 'wins': return s.war.wins || 0;
    case 'armyPower': return armyPower(s);
    case 'glory': return s.army.glory || 0;
    case 'campaign': return s.war.campaign || 0;
    default: return 0;
  }
}

function countGroup(s, group) {
  return ALL_ASSETS.filter(a => a.group === group && s.assets[a.id]).length;
}

export function checkAchievements(s, now = Date.now()) {
  const c = calc(s, now);
  const unlocked = [];
  for (const a of ACHIEVEMENTS) {
    if (s.ach[a.id]) continue;
    const v = metricValue(s, c, a.metric);
    const hit = a.metric === 'leagueBest' ? v <= a.goal : v >= a.goal;
    if (hit) {
      s.ach[a.id] = now;
      unlocked.push(a);
    }
  }
  return unlocked;
}

/* ---------- العجلة ---------- */
export const WHEEL_COOLDOWN = 24 * 3600e3;

export function wheelReady(s, now = Date.now()) {
  if (!s.wheel.last) return { ready: true, in: 0 };
  const left = s.wheel.last + WHEEL_COOLDOWN - now;
  return { ready: left <= 0, in: Math.max(0, left) };
}

export function spinWheel(s, now = Date.now()) {
  const r = wheelReady(s, now);
  if (!r.ready) return { ok: false, reason: 'cooldown' };
  const c = calc(s, now);
  const idx = Math.floor(Math.random() * WHEEL.length);
  const seg = WHEEL[idx];
  const unit = Math.max(c.income * 60, c.tapValue * 40, 200);
  const out = { ok: true, index: idx, seg, now };

  if (seg.kind === 'cash') {
    const amount = Math.round(unit * seg.minutes);
    s.cash += amount;
    s.totalEarned += amount;
    out.amount = amount;
    out.text = 'كسبت ' + amount.toLocaleString('en-US') + ' ج.م';
  } else if (seg.kind === 'gold') {
    s.gold.grams += seg.grams;
    out.text = 'كسبت ' + seg.grams + ' جرام دهب';
  } else if (seg.kind === 'boost') {
    s.boosts.push({ type: 'income', mult: seg.mult, until: now + seg.minutes * 60e3 });
    out.text = 'دخل ×' + seg.mult + ' لمدة ' + seg.minutes + ' دقايق';
  } else if (seg.kind === 'respin') {
    out.text = 'لفة تانية!';
    out.respin = true;
  }
  s.wheel.spins += 1;
  if (!out.respin) s.wheel.last = now;
  s.wheel.streak = (s.wheel.streak || 0) + 1;
  return out;
}

/* ---------- الدوري ---------- */
export function leagueView(s, now = Date.now()) {
  const weekStart = startOfWeek(now);
  const league = s.league;
  const progress = clamp((now - weekStart) / WEEK_MS, 0, 1);
  const playerScore = Math.max(0, s.totalEarned - league.earnBase);
  const rnd = mulberry32(hash32('league|' + weekStart + '|' + league.index));
  const nameRnd = mulberry32(hash32('names|' + weekStart + '|' + league.index));
  const rows = [];
  const ref = Math.max(playerScore, 400);
  for (let i = 0; i < 30; i++) {
    const strength = 0.28 + rnd() * 1.9;
    const pace = 0.5 + rnd() * 0.9;
    const score = Math.round(ref * strength * Math.pow(progress, pace));
    const first = RIVAL_FIRST[Math.floor(nameRnd() * RIVAL_FIRST.length)];
    const last = RIVAL_LAST[Math.floor(nameRnd() * RIVAL_LAST.length)];
    rows.push({ name: first + ' ' + last, score, me: false });
  }
  rows.push({ name: 'أنت', score: Math.round(playerScore), me: true });
  rows.sort((a, b) => b.score - a.score || (a.me ? -1 : 1));
  rows.forEach((r, i) => { r.rank = i + 1; });
  const me = rows.find(r => r.me);
  return {
    rows, rank: me.rank, score: me.score, progress,
    league: LEAGUES[league.index] || LEAGUES[0],
    index: league.index,
    endsAt: weekStart + WEEK_MS,
    reward: league.reward,
    bestRank: league.bestRank
  };
}

export function settleLeague(s, now = Date.now()) {
  const weekStart = startOfWeek(now);
  if (weekStart === s.league.weekStart) return false;
  const view = leagueView(s, s.league.weekStart + WEEK_MS - 1000);
  const c = calc(s, now);
  const rank = view.rank;
  const index = s.league.index;
  s.league.bestRank = Math.min(s.league.bestRank, rank);

  const rankFactor = 1 + (31 - rank) / 31;
  const amount = Math.round(Math.max(8000, c.income * 1800) * (index + 1) * rankFactor);
  s.league.reward = { amount, rank, league: index, at: now };

  if (rank <= 5 && index < LEAGUES.length - 1) s.league.index = index + 1;
  else if (rank >= 26 && index > 0) s.league.index = index - 1;

  s.league.history = (s.league.history || []).slice(-6);
  s.league.history.push({ week: s.league.weekStart, rank, league: index, score: view.score });

  s.league.weekStart = weekStart;
  s.league.earnBase = s.totalEarned;
  s.league.weekIndex = (s.league.weekIndex || 0) + 1;
  return true;
}

export function claimLeagueReward(s) {
  const r = s.league.reward;
  if (!r || r.claimed) return { ok: false };
  s.cash += r.amount;
  s.totalEarned += r.amount;
  s.league.reward = Object.assign({}, r, { claimed: true });
  return { ok: true, amount: r.amount };
}

/* ---------- إعادة التأسيس ---------- */
export function prestigeGain(s, now = Date.now()) {
  const c = calc(s, now);
  if (c.netWorth < PRESTIGE_MIN) return 0;
  return Math.max(1, Math.floor(Math.sqrt(c.netWorth / PRESTIGE_MIN) * 2));
}

export function doPrestige(s, now = Date.now()) {
  const gain = prestigeGain(s, now);
  if (!gain) return { ok: false, reason: 'min' };
  s.prestige.points += gain;
  s.prestige.count += 1;
  s.stats.prestigedAt = now;
  s.cash = 0;
  s.tapLevel = 0;
  for (const b of BUSINESSES) s.biz[b.id] = 0;
  s.gold.grams = 0;
  for (const st of STOCKS) s.stocks[st.id].shares = 0;
  s.boosts = [];
  s.league.earnBase = s.totalEarned;
  s.lastSeen = now;
  return { ok: true, gain, points: s.prestige.points };
}

/* ---------- الأرباح أثناء الغياب ---------- */
export function offlineCheck(s, now = Date.now()) {
  const away = now - s.lastSeen;
  if (away < 90e3) return null;
  const c = calc(s, now);
  if (c.income <= 0) return null;
  const capped = Math.min(away, OFFLINE_CAP_H * 3600e3);
  const amount = c.income * (capped / 1000) * OFFLINE_RATE;
  if (amount < 1) return null;
  return { amount, awayMs: away, cappedMs: capped, capped: away > capped };
}

export function claimOffline(s, pending, now = Date.now()) {
  if (!pending) return null;
  s.cash += pending.amount;
  s.totalEarned += pending.amount;
  s.stats.offlineEarned += pending.amount;
  s.pending = null;
  s.lastSeen = now;
  return pending.amount;
}

/* ---------- تصدير / استيراد ---------- */
export function exportCode(s) {
  const json = JSON.stringify(s);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

export function importCode(code) {
  const bin = atob(code.trim());
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const json = new TextDecoder().decode(bytes);
  const parsed = JSON.parse(json);
  if (!parsed || typeof parsed !== 'object' || typeof parsed.cash !== 'number') {
    throw new Error('bad save');
  }
  const s = migrate(parsed);
  s.lastSeen = Date.now();
  s.pending = null;
  return s;
}

export function resetState() {
  const s = defaultState();
  return s;
}

/* ================= الجيش والحرب ================= */

export const RAID_MS = 15 * 60e3;
export const ENEMY_REFRESH_MS = 10 * 60e3;

export function armyPower(s) {
  let base = 0;
  for (const u of UNITS) base += (s.army.units[u.id] || 0) * u.power;
  const mult = (1 + s.prestige.points * 0.1) * (1 + Object.keys(s.ach).length * 0.01) * (1 + (s.army.gloryAtk || 0) * 0.1);
  return base * mult;
}

export function defensePower(s) {
  const walls = s.army.walls || 0;
  const wallPower = 50 * Math.pow(walls, 1.4);
  const base = armyPower(s) * 0.45 + wallPower;
  return base * (1 + (s.army.gloryDef || 0) * 0.12);
}

export function unitCost(u, level) {
  return Math.ceil(u.cost * Math.pow(u.growth, level));
}

export function buyUnit(s, id) {
  const u = UNITS.find(x => x.id === id);
  if (!u) return { ok: false };
  const level = s.army.units[u.id] || 0;
  const cost = unitCost(u, level);
  if (s.cash < cost) return { ok: false, reason: 'cash' };
  s.cash -= cost;
  s.army.units[u.id] = level + 1;
  return { ok: true, cost, level: level + 1, unit: u };
}

export function wallCost(s) {
  return Math.ceil(6000 * Math.pow(1.55, s.army.walls || 0));
}

export function buyWall(s) {
  const cost = wallCost(s);
  if (s.cash < cost) return { ok: false, reason: 'cash' };
  s.cash -= cost;
  s.army.walls = (s.army.walls || 0) + 1;
  return { ok: true, cost, level: s.army.walls };
}

export function gloryUpCost(s, kind) {
  const lvl = kind === 'atk' ? (s.army.gloryAtk || 0) : (s.army.gloryDef || 0);
  return Math.ceil(4 * Math.pow(1.6, lvl));
}

export function buyGloryUp(s, kind) {
  const cost = gloryUpCost(s, kind);
  if ((s.army.glory || 0) < cost) return { ok: false, reason: 'glory' };
  s.army.glory -= cost;
  if (kind === 'atk') s.army.gloryAtk = (s.army.gloryAtk || 0) + 1;
  else s.army.gloryDef = (s.army.gloryDef || 0) + 1;
  return { ok: true, cost };
}

function losePower(s, amount) {
  let left = amount;
  const lost = {};
  for (const u of UNITS) {
    let lvl = s.army.units[u.id] || 0;
    while (lvl > 0 && left >= u.power) {
      lvl -= 1;
      left -= u.power;
      lost[u.id] = (lost[u.id] || 0) + 1;
    }
    s.army.units[u.id] = lvl;
  }
  return lost;
}

export function genEnemies(s, now = Date.now(), force = false) {
  const power = Math.max(armyPower(s), 40);
  const bucket = Math.floor(now / ENEMY_REFRESH_MS);
  const near = s.war.genPower || 0;
  const changed = near > 0 && (power > near * 1.6 || power < near * 0.55);
  if (!force && s.war.enemies.length && s.war.genAt === bucket && !changed) return s.war.enemies;

  const rnd = mulberry32(hash32('foes|' + bucket + '|' + Math.round(power)));
  const c = calc(s, now);
  const factors = [0.45, 0.72, 1.0, 1.35, 1.85, 2.6];
  const list = [];
  for (let i = 0; i < factors.length; i++) {
    const f = factors[i] * (0.92 + rnd() * 0.16);
    const ep = Math.max(25, Math.round(power * f));
    const name = ENEMY_FIRST[Math.floor(rnd() * ENEMY_FIRST.length)];
    const title = ENEMY_TITLE[Math.floor(rnd() * ENEMY_TITLE.length)];
    list.push({
      id: 'f' + i,
      name, title,
      power: ep,
      level: Math.max(1, Math.round(Math.log10(ep + 10) * 3.4)),
      lootCash: Math.round(Math.max(ep * 3, c.income * [20, 35, 55, 80, 120, 180][i]) + 300),
      lootGold: Math.min(60, Math.round((ep / 4000) * 10) / 10),
      glory: 1 + Math.floor(i / 2),
      defeated: false
    });
  }
  s.war.enemies = list;
  s.war.genAt = bucket;
  s.war.genPower = power;
  return list;
}

export function enemyPreview(s, e) {
  const atk = armyPower(s);
  const ratio = atk / Math.max(1, e.power);
  return {
    atk, ratio,
    win: atk >= e.power,
    label: ratio >= 1.6 ? 'سهل' : ratio >= 1.05 ? 'متكافئ' : ratio >= 0.75 ? 'صعب' : 'خطر'
  };
}

export function battle(s, id, now = Date.now()) {
  const e = (s.war.enemies || []).find(x => x.id === id);
  if (!e) return { ok: false, reason: 'gone' };
  if (e.defeated) return { ok: false, reason: 'done' };
  const atk = armyPower(s);
  if (atk <= 0) return { ok: false, reason: 'noarmy' };

  if (atk >= e.power) {
    const repair = Math.round(Math.min(s.cash, e.power * 1.4));
    s.cash -= repair;
    s.cash += e.lootCash;
    s.totalEarned += e.lootCash;
    s.gold.grams += e.lootGold;
    s.army.glory = (s.army.glory || 0) + e.glory;
    e.defeated = true;
    s.war.wins += 1;
    s.war.log = [{ win: true, name: e.name, cash: e.lootCash, gold: e.lootGold, glory: e.glory, at: now }].concat(s.war.log || []).slice(0, 10);
    return { ok: true, win: true, enemy: e, repair, loot: { cash: e.lootCash, gold: e.lootGold, glory: e.glory } };
  }

  const cashLoss = Math.round(s.cash * 0.06);
  s.cash -= cashLoss;
  s.war.losses += 1;
  s.war.log = [{ win: false, name: e.name, cash: cashLoss, at: now }].concat(s.war.log || []).slice(0, 10);
  return { ok: true, win: false, enemy: e, cashLoss };
}

export function raidCheck(s, now = Date.now()) {
  if (!s.war.lastRaid) { s.war.lastRaid = now; return []; }
  const elapsed = now - s.war.lastRaid;
  const count = Math.min(6, Math.floor(elapsed / RAID_MS));
  if (count <= 0) return [];
  const reports = [];
  const def = defensePower(s);
  for (let i = 0; i < count; i++) {
    const power = Math.round(Math.max(25, armyPower(s) * (0.3 + Math.random() * 0.6)));
    const name = ENEMY_FIRST[Math.floor(Math.random() * ENEMY_FIRST.length)] + ' — ' + ENEMY_TITLE[Math.floor(Math.random() * ENEMY_TITLE.length)];
    if (def >= power) {
      reports.push({ win: true, name, power, def });
    } else {
      const loss = Math.round(s.cash * 0.04);
      s.cash -= loss;
      reports.push({ win: false, name, power, def, loss });
    }
  }
  s.war.lastRaid = now;
  s.war.reports = reports.concat(s.war.reports || []).slice(0, 12);
  return reports;
}

export function nextCampaign(s) {
  return CAMPAIGNS[s.war.campaign || 0] || null;
}

export function campaignFight(s, now = Date.now()) {
  const c = nextCampaign(s);
  if (!c) return { ok: false, reason: 'done' };
  const atk = armyPower(s);
  if (atk < c.power) return { ok: false, reason: 'weak', need: c.power, atk };
  const repair = Math.round(Math.min(s.cash, c.power * 1.2));
  s.cash -= repair;
  s.cash += c.lootCash;
  s.totalEarned += c.lootCash;
  s.gold.grams += c.lootGold;
  s.army.glory = (s.army.glory || 0) + c.glory;
  s.war.campaign = (s.war.campaign || 0) + 1;
  s.war.wins += 1;
  s.war.log = [{ win: true, name: c.name, cash: c.lootCash, gold: c.lootGold, glory: c.glory, at: now }].concat(s.war.log || []).slice(0, 10);
  return { ok: true, stage: c, repair, next: nextCampaign(s) };
}
