/* شاشات اللعبة — كل الشاشات بتتبني كـ HTML نصي وبعدين بتتحدث أرقامها */

import {
  BUSINESSES, STOCKS, ASSET_GROUPS, ALL_ASSETS, UNITS, WAR_UPGRADES,
  CAMPAIGNS, LEAGUES, ACHIEVEMENTS, WHEEL, TIPS, icon
} from './data.js';
import { fmt, fmtInt, money, moneyShort, grams, pct, dur, durLong, clamp } from './format.js';
import {
  bizCost, bizUnlocked, tapUpgradeCost, calc, armyPower, defensePower, unitCost,
  wallCost, gloryUpCost, enemyPreview, leagueView, wheelReady, prestigeGain,
  PRESTIGE_MIN, topAsset, titleFor, tierFor, nextCampaign, WHEEL_COOLDOWN
} from './state.js';
import { sparkline, miniSpark, esc } from './dom.js';

/* ---------- قطع مشتركة ---------- */

export function profileCard(s, c) {
  const tier = tierFor(c.netWorth);
  const car = topAsset(s, 'cars');
  const home = topAsset(s, 'homes');
  const yacht = topAsset(s, 'yachts');
  const badges = [];
  if (car) badges.push(`<span class="badge">${icon('car', 13)} ${esc(car.name)}</span>`);
  if (home) badges.push(`<span class="badge">${icon('home', 13)} ${esc(home.name)}</span>`);
  if (yacht) badges.push(`<span class="badge">${icon('yacht', 13)} ${esc(yacht.name)}</span>`);
  return `<div class="profile">
    <div class="profile-row">
      <div class="avatar t${tier}">${icon('crown', 28, 1.5)}</div>
      <div style="min-width:0">
        <div class="profile-name">إمبراطوريتك</div>
        <div class="profile-title">${esc(titleFor(c.netWorth))}</div>
        <div class="profile-meta">قوة الجيش ${fmt(armyPower(s))} · مجد ${fmtInt(s.army.glory || 0)}</div>
      </div>
      <button class="icon-btn" data-act="go" data-tab="assets" aria-label="الممتلكات" style="margin-inline-start:auto">${icon('arrow', 18)}</button>
    </div>
    ${badges.length ? `<div class="profile-badges">${badges.join('')}</div>` : ''}
  </div>`;
}

function heroCard(s, c) {
  return `<div class="hero">
    <div class="hero-top">
      <span class="hero-label">ثروة الإمبراطورية</span>
      <span class="pill ${s.prestige.points ? 'green' : ''}">${s.prestige.points ? 'هيبة ×' + fmt(1 + s.prestige.points * 0.15, 2) : 'بداية الطريق'}</span>
    </div>
    <div class="hero-value num gold-text"><span data-live="cash">${money(s.cash, { full: true })}</span></div>
    <div class="hero-sub">دخل تلقائي <b data-live="income">${moneyShort(c.income)}</b> في الثانية</div>
    <div class="hero-stats">
      <div class="stat"><span class="stat-k">الدهب</span><span class="stat-v" data-live="goldhold">${grams(s.gold.grams)}</span></div>
      <div class="stat"><span class="stat-k">الأسهم</span><span class="stat-v">${fmtInt(c.shares)}</span></div>
      <div class="stat"><span class="stat-k">قوة الجيش</span><span class="stat-v" data-live="power">${fmt(armyPower(s))}</span></div>
    </div>
  </div>`;
}

function tapZone(s, c) {
  const cost = tapUpgradeCost(s);
  return `<div class="tapzone">
    <div class="tap-wrap">
      <div class="tap-ring"></div>
      <div class="tap-ring inner"></div>
      <button class="tap-coin" data-act="tap" aria-label="اجمع جنيه">
        <span class="coin-inner">
          ${icon('coin', 32, 1.5)}
          <b data-live="tapvalue" dir="ltr">+${fmt(c.tapValue)}</b>
          <span>اضغط واجمع</span>
        </span>
      </button>
    </div>
    <button class="btn btn-sm btn-ghost" data-act="upTap" ${s.cash < cost ? 'disabled' : ''}>
      ${icon('bolt', 13)} قوة الضغطة ${s.tapLevel} — ${money(cost)}
    </button>
  </div>`;
}

function quickGrid(s, c) {
  const wr = wheelReady(s);
  const ach = Object.keys(s.ach).length;
  const gain = prestigeGain(s);
  const prog = clamp(c.netWorth / PRESTIGE_MIN, 0, 1);
  return `<div class="quick-grid">
    <button class="qcard" data-act="openWheel">
      ${wr.ready ? '<span class="dot"></span>' : ''}
      <span class="q-ico">${icon('wheel', 18)}</span>
      <b>عجلة الحرب</b>
      <small>${wr.ready ? 'جاهزة للّفة النهاردة' : 'بعد ' + dur(wr.in)}</small>
    </button>
    <button class="qcard" data-act="openAch">
      <span class="q-ico">${icon('star', 18)}</span>
      <b>الإنجازات</b>
      <small><bdi dir="ltr">${ach} / ${ACHIEVEMENTS.length}</bdi> · <bdi dir="ltr">+${ach}%</bdi> دخل</small>
    </button>
    <button class="qcard" data-act="openPrestige">
      <span class="q-ico">${icon('refresh', 18)}</span>
      <b>إعادة التأسيس</b>
      <small>${gain ? 'تكسب ' + gain + ' هيبة دلوقتي' : 'باقي ' + fmt(Math.max(0, PRESTIGE_MIN - c.netWorth)) + ' ج.م'}</small>
    </button>
    <button class="qcard" data-act="go" data-tab="war">
      <span class="q-ico">${icon('sword', 18)}</span>
      <b>الجبهة</b>
      <small>${(s.war.enemies || []).filter(e => !e.defeated).length} أعداء في انتظارك</small>
    </button>
  </div>
  <div class="progress mt12" aria-hidden="true"><i style="width:${(prog * 100).toFixed(1)}%"></i></div>`;
}

function warTeaser(s) {
  const enemies = (s.war.enemies || []).filter(e => !e.defeated);
  const next = enemies[0];
  if (!next) return '';
  const p = enemyPreview(s, next);
  return `<div class="section">
    <div class="sec-head"><h2 class="sec-title">أقرب هدف</h2><span class="sec-sub">${p.label}</span></div>
    <div class="biz">
      <div class="biz-ico">${icon('skull', 22)}</div>
      <div class="biz-main">
        <div class="biz-name">${esc(next.name)}</div>
        <div class="biz-rate">قوته <b>${fmt(next.power)}</b> · غنيمة ${moneyShort(next.lootCash)}</div>
      </div>
      <button class="buy ${p.win ? 'can' : 'off'}" data-act="invade" data-id="${next.id}">
        <span>${p.win ? 'اهجم' : 'قوتك أقل'}</span><b>${fmt(p.atk)} / ${fmt(next.power)}</b>
      </button>
    </div>
  </div>`;
}

export function renderHome(s, c) {
  const tip = TIPS[Math.floor((Date.now() / 36e5)) % TIPS.length];
  return `<section class="screen">
    ${profileCard(s, c)}
    <div class="mt12">${heroCard(s, c)}</div>
    ${tapZone(s, c)}
    ${quickGrid(s, c)}
    ${warTeaser(s)}
    <p class="hint">${icon('info', 12)} ${esc(tip)}</p>
    <p class="disclaimer">لعبة ترفيهية بالكامل — كل الأرقام داخل اللعبة وهمية.<br>مفيش فلوس حقيقية، ولا شحن، ولا سحب.</p>
  </section>`;
}

/* ---------- الإمبراطورية ---------- */

function bizRow(s, b, i, c) {
  const level = s.biz[b.id] || 0;
  const unlocked = bizUnlocked(s, i);
  const cost = bizCost(b, level);
  const can = s.cash >= cost;
  const prev = i > 0 ? BUSINESSES[i - 1] : null;
  const rateNow = level * b.rate;
  const barPct = unlocked ? clamp(s.cash / cost, 0, 1) * 100 : 0;
  if (!unlocked) {
    return `<div class="biz is-locked">
      <div class="biz-ico">${icon('lock', 20)}</div>
      <div class="biz-main">
        <div class="biz-name">${esc(b.name)}</div>
        <div class="lockline">يفتح لما ${esc(prev.name)} يوصل مستوى 3 (عندك ${s.biz[prev.id] || 0})</div>
      </div>
      <button class="buy off" disabled><span>مقفول</span><b>—</b></button>
    </div>`;
  }
  return `<div class="biz">
    <div class="biz-ico">${icon(b.icon, 22)}</div>
    <div class="biz-main">
      <div class="biz-name">${esc(b.name)} <span class="lvl">مستوى ${level}</span></div>
      <div class="biz-rate">${icon('bolt', 11)} <b>${moneyShort(rateNow)}</b> في الثانية</div>
    </div>
    <button class="buy ${can ? 'can' : ''}" data-act="buyBiz" data-id="${b.id}" data-cost="${cost}">
      <span>${level ? 'ترقية' : 'افتح'}</span><b>${moneyShort(cost)}</b>
    </button>
    <div class="biz-bar"><i style="width:${barPct.toFixed(1)}%"></i></div>
  </div>`;
}

function assetCard(s, a, c) {
  const owned = !!s.assets[a.id];
  const can = s.cash >= a.cost;
  const perk = Math.round((a.mult - 1) * 100);
  return `<div class="asset">
    <div class="asset-art">${assetArt(a.group)}</div>
    <div>
      <div class="asset-name">${esc(a.name)}</div>
      <div class="asset-perk"><bdi dir="ltr">+${perk}%</bdi> دخل دايم</div>
      <div class="asset-actions">
        ${owned
          ? `<span class="owned">${icon('check', 13)} في ملكك</span>`
          : `<button class="btn btn-sm ${can ? 'btn-gold' : ''}" data-act="buyAsset" data-id="${a.id}" data-cost="${a.cost}">${moneyShort(a.cost)}</button>`}
      </div>
    </div>
  </div>`;
}

function assetArt(group) {
  if (group === 'homes') return icon('home', 44, 1.3);
  if (group === 'yachts') return icon('yacht', 44, 1.3);
  return icon('car', 44, 1.3);
}

export function renderEmpire(s, c, seg, assetSeg) {
  const group = ASSET_GROUPS.find(g => g.id === assetSeg) || ASSET_GROUPS[0];
  const ownedCount = ALL_ASSETS.filter(a => s.assets[a.id]).length;
  return `<section class="screen">
    <div class="seg">
      <button class="${seg === 'biz' ? 'on' : ''}" data-act="segEmpire" data-seg="biz">المشاريع</button>
      <button class="${seg === 'assets' ? 'on' : ''}" data-act="segEmpire" data-seg="assets">الممتلكات</button>
    </div>

    <div class="card mt12" style="padding:12px 14px">
      <div class="row-between">
        <div>
          <div class="sec-sub">دخل الإمبراطورية</div>
          <div class="num" style="font-size:20px;font-weight:900" data-live="income">${moneyShort(c.income)}/ث</div>
        </div>
        <div style="text-align:end">
          <div class="sec-sub">مضاعف الدخل</div>
          <div class="num" style="font-size:16px;font-weight:900;color:var(--gold-300)">×${fmt(c.mult, 2)}</div>
        </div>
      </div>
    </div>

    ${seg === 'biz'
      ? `<div class="section">
          <div class="sec-head"><h2 class="sec-title">المشاريع</h2><span class="sec-sub">${c.bizLevels} مستوى</span></div>
          <div class="list">${BUSINESSES.map((b, i) => bizRow(s, b, i, c)).join('')}</div>
          <p class="hint">كل مستوى بيزود الدخل التلقائي. المشروع اللي بعده بيفتح لما توصل 3 مستويات في اللي قبله.</p>
        </div>`
      : `<div class="section">
          <div class="sec-head"><h2 class="sec-title">الممتلكات</h2><span class="sec-sub"><bdi dir="ltr">${ownedCount} / ${ALL_ASSETS.length}</bdi></span></div>
          <div class="seg" style="margin-bottom:10px">
            ${ASSET_GROUPS.map(g => `<button class="${g.id === group.id ? 'on' : ''}" data-act="segAsset" data-seg="${g.id}">${esc(g.name)}</button>`).join('')}
          </div>
          <div class="list">${group.items.map(a => assetCard(s, a, c)).join('')}</div>
          <p class="hint">الممتلكات بتزود دخلك للأبد وبتغير شكل حسابك، ومش بتتصفّر مع إعادة التأسيس.</p>
        </div>`}
  </section>`;
}

/* ---------- السوق ---------- */

function goldCard(s, c, qty) {
  const hist = s.gold.hist;
  const first = hist[0] || s.gold.price;
  const delta = (s.gold.price - first) / first;
  const buyUnit = s.gold.price * 1.015;
  const sellUnit = s.gold.price * 0.985;
  return `<div class="market-hero">
    <div class="mh-top">
      <div>
        <div class="mh-title">سعر جرام الدهب</div>
        <div class="mh-price num"><span data-live="goldprice">${fmtInt(s.gold.price)}</span><small>ج.م / جرام</small></div>
      </div>
      <span class="delta ${delta >= 0 ? 'up' : 'down'}" data-live="golddelta" dir="ltr">${delta >= 0 ? '▲' : '▼'} ${pct(delta)}</span>
    </div>
    <div data-live="goldspark">${sparkline(hist)}</div>
    <div class="hold">
      <span>عندك <b data-live="goldhold">${grams(s.gold.grams)}</b> = <b data-live="goldvalue">${money(s.gold.grams * s.gold.price)}</b></span>
      <span>فرق البيع والشرا <bdi dir="ltr">${pct(-0.015, 1)}</bdi></span>
    </div>
    <div class="trade">
      <div class="stepper">
        <button data-act="goldQty" data-d="-1" aria-label="أقل">−</button>
        <span class="val" data-live="goldqty">${qty} جم</span>
        <button data-act="goldQty" data-d="1" aria-label="أكتر">+</button>
      </div>
      <div class="stack-8">
        <button class="btn btn-green btn-sm" data-act="buyGold" data-cost="${Math.ceil(buyUnit * qty)}">اشتري · ${moneyShort(buyUnit * qty)}</button>
        <button class="btn btn-sm" data-act="sellGold" data-cost="0" ${s.gold.grams < qty ? 'disabled' : ''}>بيع · ${moneyShort(sellUnit * qty)}</button>
      </div>
    </div>
  </div>`;
}

function stockRow(s, st) {
  const h = s.stocks[st.id];
  const hist = h.hist;
  const first = hist[0] || h.price;
  const delta = (h.price - first) / first;
  const val = h.shares * h.price;
  return `<button class="stock" data-act="openStock" data-id="${st.id}" data-stock="${st.id}">
    <div class="stock-l">
      <div class="stock-name">${esc(st.name)}</div>
      <div class="stock-sector">${esc(st.sector)}${h.shares ? ' · ' + fmtInt(h.shares) + ' سهم' : ''}</div>
      <div class="stock-hold">${h.shares ? 'قيمة ' + moneyShort(val) : 'مش شاري'}</div>
    </div>
    <div class="stock-r">
      <span class="stock-price num" data-live="stockprice-${st.id}">${fmtInt(h.price)}</span>
      <span class="delta ${delta >= 0 ? 'up' : 'down'}" data-live="stockdelta-${st.id}" dir="ltr">${delta >= 0 ? '▲' : '▼'} ${pct(delta)}</span>
      <span data-live="stockspark-${st.id}">${miniSpark(hist)}</span>
    </div>
  </button>`;
}

function portfolioCard(s, c) {
  const invested = c.goldValue + c.stockValue;
  const share = c.netWorth > 0 ? invested / c.netWorth : 0;
  return `<div class="card mt12" style="padding:4px 14px">
    <div class="kv"><span>قيمة الدهب</span><b>${money(c.goldValue)}</b></div>
    <div class="kv"><span>قيمة الأسهم</span><b>${money(c.stockValue)}</b></div>
    <div class="kv"><span>إجمالي الاستثمارات</span><b style="color:var(--gold-300)">${money(invested)}</b></div>
    <div class="kv"><span>نسبتها من ثروتك</span><b><bdi dir="ltr">${pct(share, 0)}</bdi></b></div>
  </div>`;
}

export function renderMarket(s, c, seg, qty) {
  return `<section class="screen">
    <div class="seg">
      <button class="${seg === 'gold' ? 'on' : ''}" data-act="segMarket" data-seg="gold">الدهب</button>
      <button class="${seg === 'stocks' ? 'on' : ''}" data-act="segMarket" data-seg="stocks">البورصة</button>
    </div>
    ${seg === 'gold'
      ? `<div class="section">${goldCard(s, c, qty)}
          ${portfolioCard(s, c)}
          <p class="hint">جرام الدهب بيتحرك باستمرار. اشتري في الهابط وبيع في الطالع — الدهب والأسهم داخلين في ثروتك.</p>
        </div>`
      : `<div class="section">
          <div class="sec-head"><h2 class="sec-title">البورصة</h2><span class="sec-sub">قيمة المحفظة ${moneyShort(c.stockValue)}</span></div>
          <div class="list">${STOCKS.map(st => stockRow(s, st)).join('')}</div>
          <p class="hint">امتلاك 500 سهم أو أكتر (بقيمة 50 ألف ج.م) في أي شركة بيديك +3% دخل دايم — لحد 6 شركات.</p>
        </div>`}
  </section>`;
}

/* ---------- الحرب ---------- */

function unitRow(s, u) {
  const level = s.army.units[u.id] || 0;
  const cost = unitCost(u, level);
  const can = s.cash >= cost;
  return `<div class="biz">
    <div class="biz-ico">${icon(u.icon, 22)}</div>
    <div class="biz-main">
      <div class="biz-name">${esc(u.name)} <span class="lvl">×${level}</span></div>
      <div class="biz-rate">${icon('sword', 11)} قوة الوحدة <b>${fmt(u.power)}</b></div>
    </div>
    <button class="buy ${can ? 'can' : ''}" data-act="buyUnit" data-id="${u.id}" data-cost="${cost}">
      <span>جنّد</span><b>${moneyShort(cost)}</b>
    </button>
  </div>`;
}

function enemyRow(s, e) {
  const p = enemyPreview(s, e);
  return `<div class="biz ${e.defeated ? 'is-locked' : ''}">
    <div class="biz-ico">${icon(e.defeated ? 'check' : 'skull', 22)}</div>
    <div class="biz-main">
      <div class="biz-name">${esc(e.name)} <span class="lvl">مستوى ${e.level}</span></div>
      <div class="biz-rate">${esc(e.title || '')} · قوة <b>${fmt(e.power)}</b></div>
      <div class="biz-rate">غنيمة ${moneyShort(e.lootCash)}${e.lootGold ? ' + ' + e.lootGold + ' جم' : ''}</div>
    </div>
    ${e.defeated
      ? `<button class="buy off" disabled><span>خلص</span><b>&#10003;</b></button>`
      : `<button class="buy ${p.win ? 'can' : ''}" data-act="invade" data-id="${e.id}">
          <span>${p.label}</span><b>${p.win ? 'اهجم' : 'قوتك أقل'}</b>
        </button>`}
  </div>`;
}

function campaignCard(s) {
  const cur = nextCampaign(s);
  const atk = armyPower(s);
  if (!cur) {
    return `<div class="card" style="padding:14px;text-align:center">
      <div style="font-size:14px;font-weight:900">كل الحملات خلصت ${icon('crown', 16)}</div>
      <p class="hint">الزعيم الأخير وقع. استمر في غزو الأعداء اليوميين وجمع المجد.</p>
    </div>`;
  }
  const can = atk >= cur.power;
  const pctDone = clamp(atk / cur.power, 0, 1) * 100;
  return `<div class="card" style="padding:14px">
    <div class="row-between">
      <div>
        <div class="sec-sub">الحملة <bdi dir="ltr">${s.war.campaign + 1} / ${CAMPAIGNS.length}</bdi></div>
        <div style="font-size:14px;font-weight:900;margin-top:2px">${esc(cur.name)}</div>
      </div>
      <span class="pill ${can ? 'green' : ''}">${can ? 'جاهز' : 'محتاج قوة'}</span>
    </div>
    <div class="kv mt8"><span>قوة العدو</span><b>${fmt(cur.power)}</b></div>
    <div class="kv"><span>قوتك</span><b data-live="power">${fmt(atk)}</b></div>
    <div class="kv"><span>الغنيمة</span><b>${moneyShort(cur.lootCash)}${cur.lootGold ? ' + ' + cur.lootGold + ' جم' : ''} + ${cur.glory} مجد</b></div>
    <div class="progress mt8"><i style="width:${pctDone.toFixed(1)}%"></i></div>
    <button class="btn ${can ? 'btn-gold' : ''} btn-block mt12" data-act="campaign" ${can ? '' : 'disabled'}>
      ${can ? 'ابدأ المعركة' : 'قوّي جيشك الأول'}
    </button>
  </div>`;
}

function reportsCard(s) {
  const reports = (s.war.reports || []).slice(0, 4);
  if (!reports.length) return '';
  return `<div class="section">
    <div class="sec-head"><h2 class="sec-title">غارات على أرضك</h2><span class="sec-sub">آخر ${reports.length}</span></div>
    <div class="list">
      ${reports.map(r => `<div class="biz">
        <div class="biz-ico">${icon(r.win ? 'shield' : 'flame', 20)}</div>
        <div class="biz-main">
          <div class="biz-name">${esc(r.name)}</div>
          <div class="biz-rate">${r.win ? 'الغارة اتصدّت' : 'خسرت ' + moneyShort(r.loss || 0)} · قوة الغارة <b>${fmt(r.power)}</b></div>
        </div>
        <span class="pill ${r.win ? 'green' : 'dim'}">${r.win ? 'صدّ' : 'خرق'}</span>
      </div>`).join('')}
    </div>
  </div>`;
}

export function renderWar(s, c) {
  const atk = armyPower(s);
  const def = defensePower(s);
  const wall = s.army.walls || 0;
  const wCost = wallCost(s);
  const enemies = s.war.enemies || [];
  return `<section class="screen">
    <div class="hero" style="padding:14px">
      <div class="hero-top">
        <span class="hero-label">الجبهة</span>
        <span class="pill">${s.war.wins} انتصار · ${s.war.losses} خسارة</span>
      </div>
      <div class="hero-value num" style="font-size:26px"><span data-live="power">${fmt(atk)}</span><small>قوة هجوم</small></div>
      <div class="hero-stats">
        <div class="stat"><span class="stat-k">قوة الدفاع</span><span class="stat-v" data-live="defense">${fmt(def)}</span></div>
        <div class="stat"><span class="stat-k">المجد</span><span class="stat-v" data-live="glory">${fmtInt(s.army.glory || 0)}</span></div>
        <div class="stat"><span class="stat-k">الأسوار</span><span class="stat-v">مستوى ${wall}</span></div>
      </div>
      <button class="btn btn-sm btn-ghost btn-block mt12" data-act="buyWall" data-cost="${wCost}" ${s.cash < wCost ? 'disabled' : ''}>
        ${icon('fort', 13)} قوّي الأسوار — ${moneyShort(wCost)}
      </button>
    </div>

    <div class="section">
      <div class="sec-head"><h2 class="sec-title">أعداء على الحدود</h2><span class="sec-sub">بيتجددوا كل 10 دقايق</span></div>
      <div class="list">${enemies.length ? enemies.map(e => enemyRow(s, e)).join('') : '<div class="empty">جارٍ تجهيز الأعداء…</div>'}</div>
      <p class="hint">النتيجة محسوبة على قوتك مقابل قوة العدو: قوتك أعلى = انتصار وغنيمة، أقل = خسارة عتاد. مش عشوائية.</p>
    </div>

    <div class="section">
      <div class="sec-head"><h2 class="sec-title">الجيش</h2><span class="sec-sub">${UNITS.reduce((n, u) => n + (s.army.units[u.id] || 0), 0)} وحدة</span></div>
      <div class="list">${UNITS.map(u => unitRow(s, u)).join('')}</div>
    </div>

    <div class="section">
      <div class="sec-head"><h2 class="sec-title">ترقيات المجد</h2><span class="sec-sub">بتفضل معاك للأبد</span></div>
      <div class="list">
        ${WAR_UPGRADES.map(w => {
          const lvl = w.id === 'atk' ? (s.army.gloryAtk || 0) : (s.army.gloryDef || 0);
          const cost = gloryUpCost(s, w.id);
          const can = (s.army.glory || 0) >= cost;
          return `<div class="biz">
            <div class="biz-ico">${icon(w.icon, 20)}</div>
            <div class="biz-main">
              <div class="biz-name">${esc(w.name)} <span class="lvl">مستوى ${lvl}</span></div>
              <div class="biz-rate">${esc(w.desc)}</div>
            </div>
            <button class="buy ${can ? 'can' : 'off'}" data-act="gloryUp" data-id="${w.id}">
              <span>مجد</span><b>${cost}</b>
            </button>
          </div>`;
        }).join('')}
      </div>
    </div>

    <div class="section">
      <div class="sec-head"><h2 class="sec-title">الحملات</h2><span class="sec-sub"><bdi dir="ltr">${s.war.campaign} / ${CAMPAIGNS.length}</bdi></span></div>
      ${campaignCard(s)}
    </div>

    ${reportsCard(s)}
  </section>`;
}

/* ---------- الدوري ---------- */

export function renderLeague(s, c) {
  const v = leagueView(s);
  const rows = v.rows;
  const me = rows.find(r => r.me);
  const top = rows.slice(0, 5);
  const middle = rows.slice(5, 26).filter(r => !r.me);
  const bottom = rows.slice(26).filter(r => !r.me);
  const pinned = me.rank > 5 ? me : null;
  const reward = v.reward && !v.reward.claimed ? v.reward : null;
  const hist = (s.league.history || []).slice(-3).reverse();

  const rowHtml = (r) => `<div class="lrow ${r.me ? 'me' : ''} ${r.rank <= 3 ? 'top' : ''}">
    <span class="rank">${r.rank}</span>
    <span class="lname">${esc(r.name)}${r.me ? ' <span class="pill">أنت</span>' : ''}</span>
    <span class="lscore">${fmt(r.score)}</span>
  </div>`;

  return `<section class="screen">
    <div class="league-hero">
      <div class="medal" style="color:${v.league.color}">${icon(v.league.icon, 26)}</div>
      <div style="min-width:0">
        <div class="league-name">${esc(v.league.name)}</div>
        <div class="league-meta">مركزك <bdi dir="ltr">${v.rank} / 31</bdi> · باقي <span data-live="leagueends">${dur(v.endsAt - Date.now())}</span></div>
        <div class="league-meta">نقاطك هذا الأسبوع ${fmt(v.score)}</div>
      </div>
    </div>

    ${reward ? `<div class="card mt12" style="padding:12px 14px">
      <div class="row-between">
        <div>
          <div class="sec-sub">مكافأة الأسبوع اللي فات</div>
          <div style="font-weight:900;font-size:15px">${money(reward.amount)} · مركز ${reward.rank}</div>
        </div>
        <button class="btn btn-gold btn-sm" data-act="claimLeague">استلم</button>
      </div>
    </div>` : ''}

    <div class="section">
      <div class="sec-head"><h2 class="sec-title">الترتيب الأسبوعي</h2><span class="sec-sub">أفضل مركز ${v.bestRank === 99 ? '—' : v.bestRank}</span></div>
      <div class="zone">منطقة الترقية</div>
      ${top.map(rowHtml).join('')}
      ${pinned ? `<div class="zone" style="color:var(--gold-300)">مركزك</div>${rowHtml(pinned)}<div class="zone">باقي الدوري</div>` : ''}
      ${middle.map(rowHtml).join('')}
      <div class="zone danger">منطقة الهبوط</div>
      ${bottom.map(rowHtml).join('')}
      <p class="hint">نقاطك = إجمالي اللي كسبته من يوم الاتنين. أول 5 بيطلعوا دوري أعلى، وآخر 5 بينزلوا. المنافسين تجريبيين والترتيب بيتحسب على جهازك.</p>
    </div>

    ${hist.length ? `<div class="section">
      <div class="sec-head"><h2 class="sec-title">أسابيع فاتت</h2></div>
      <div class="card" style="padding:4px 14px">
        ${hist.map(h => `<div class="kv"><span>${esc(LEAGUES[h.league] ? LEAGUES[h.league].name : '')}</span><b>مركز ${h.rank} · ${fmt(h.score)}</b></div>`).join('')}
      </div>
    </div>` : ''}
  </section>`;
}
