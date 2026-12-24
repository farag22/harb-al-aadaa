// يبني حفظ تجريبي غني (للتصوير والمراجعة فقط) — مش بيتشحن مع اللعبة
import fs from 'node:fs';
import { defaultState, calc, armyPower } from '../js/state.js';

const s = defaultState();
const now = Date.now();

s.created = now - 6 * 3600e3;
s.lastSeen = now;
s.cash = 4_200_000;
s.totalEarned = 9_800_000;
s.taps = 1840;
s.tapLevel = 9;

Object.assign(s.biz, { cart: 16, koshk: 12, cafe: 10, mobile: 8, workshop: 6, grill: 4, showroom: 2, factory: 0, contract: 0, tower: 0, port: 0, bank: 0 });

s.gold.grams = 64;
s.gold.price = 6312;
s.gold.hist = Array.from({ length: 40 }, (_, i) => 6150 + Math.sin(i / 4) * 90 + i * 3.4);

s.stocks.nile_cement.shares = 420;
s.stocks.delta_food.shares = 160;
s.stocks.cairo_tech.shares = 35;
s.stocks.alex_ship.shares = 0;

s.assets = { car1: now, car2: now, home1: now, home2: now, yacht1: now };

['tap1','tap100','tap1000','biz1','biz25','earn10k','earn1m','net100k','gold10','stk1','car1','home1','yacht1','win1','army1k','wheel7'].forEach(id => { s.ach[id] = now - 3600e3; });

s.wheel.last = now - 30 * 3600e3;
s.wheel.spins = 7;

s.army.units = { infantry: 46, armor: 14, artillery: 4, airforce: 0, navy: 0 };
s.army.walls = 6;
s.army.glory = 27;
s.army.gloryAtk = 2;
s.army.gloryDef = 1;

s.war.wins = 9;
s.war.losses = 2;
s.war.campaign = 2;
s.war.lastRaid = now - 20 * 60e3;
s.war.reports = [
  { win: true, name: 'دياب', power: 900, def: 1500 },
  { win: false, name: 'غريب', power: 2400, def: 1500, loss: 84000 },
  { win: true, name: 'نمر', power: 700, def: 1500 }
];

s.league.earnBase = s.totalEarned - 1_240_000;
s.league.bestRank = 4;
s.league.index = 1;
s.league.history = [
  { week: now - 14 * 86400e3, rank: 4, league: 0, score: 980000 },
  { week: now - 7 * 86400e3, rank: 7, league: 1, score: 760000 }
];

s.prestige = { points: 0, count: 0 };

const c = calc(s, now);
console.log('income', Math.round(c.income), 'netWorth', Math.round(c.netWorth), 'power', Math.round(armyPower(s)));
fs.writeFileSync('shots/seed.json', JSON.stringify(s));
