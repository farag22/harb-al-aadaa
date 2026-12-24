/* الشيتات: العجلة، الإنجازات، إعادة التأسيس، تفاصيل السهم، نتيجة المعركة، الحفظ، عن اللعبة */

import { WHEEL, ACHIEVEMENTS, LEAGUES, STOCKS, UNITS, icon, APP } from './data.js';
import { fmt, fmtInt, money, moneyShort, grams, pct, dur, durLong } from './format.js';
import {
  calc, armyPower, defensePower, prestigeGain, PRESTIGE_MIN, spinWheel, wheelReady,
  WHEEL_COOLDOWN, exportCode, importCode, buyStock, sellStock, unitCost, titleFor, topAsset
} from './state.js';
import { openSheet, closeSheet, toast, confetti, sparkline, esc, sfx } from './dom.js';

/* ---------- شيت عام ---------- */
function shell(title, sub, body, extra = '') {
  return `<div class="sheet-head">
    <div>
      <div class="sheet-title">${title}</div>
      ${sub ? `<div class="sheet-sub">${sub}</div>` : ''}
    </div>
    <button class="icon-btn" data-act="closeSheet" aria-label="إغلاق">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
    </button>
  </div>${body}${extra}`;
}

/* ---------- القائمة الرئيسية ---------- */
export function moreSheet(s, api) {
  const c = calc(s);
  const ach = Object.keys(s.ach).length;
  const wr = wheelReady(s);
  const body = `<div class="sheet-list">
    <button class="menu-item" data-act="openWheel">
      <span class="mi-ico">${icon('wheel', 18)}</span>
      <span>عجلة الحرب${wr.ready ? ' <span class="pill green">جاهزة</span>' : ''}<small>${wr.ready ? 'لفة واحدة كل يوم' : 'بعد ' + dur(wr.in)}</small></span>
      <span class="chev">${icon('arrow', 16)}</span>
    </button>
    <button class="menu-item" data-act="openAch">
      <span class="mi-ico">${icon('star', 18)}</span>
      <span>الإنجازات<small>${ach} من ${ACHIEVEMENTS.length} · كل إنجاز +1% دخل</small></span>
      <span class="chev">${icon('arrow', 16)}</span>
    </button>
    <button class="menu-item" data-act="openPrestige">
      <span class="mi-ico">${icon('refresh', 18)}</span>
      <span>إعادة التأسيس<small>${s.prestige.points} هيبة · ×${fmt(1 + s.prestige.points * 0.15, 2)} دخل</small></span>
      <span class="chev">${icon('arrow', 16)}</span>
    </button>
    <button class="menu-item" data-act="toggleSound">
      <span class="mi-ico">${icon('sound', 18)}</span>
      <span>الأصوات<small>${s.settings.sound ? 'شغالة' : 'مقفولة'}</small></span>
      <span class="chev">${s.settings.sound ? '✓' : '—'}</span>
    </button>
    <button class="menu-item" data-act="openExport">
      <span class="mi-ico">${icon('download', 18)}</span>
      <span>تصدير التقدم<small>كود تحفظه أو تنقله لجهاز تاني</small></span>
      <span class="chev">${icon('arrow', 16)}</span>
    </button>
    <button class="menu-item" data-act="openImport">
      <span class="mi-ico">${icon('upload', 18)}</span>
      <span>استيراد تقدم<small>الصق كود الحفظ</small></span>
      <span class="chev">${icon('arrow', 16)}</span>
    </button>
    <button class="menu-item" data-act="openAbout">
      <span class="mi-ico">${icon('info', 18)}</span>
      <span>عن اللعبة<small>القواعد والخصوصية</small></span>
      <span class="chev">${icon('arrow', 16)}</span>
    </button>
  </div>`;
  openSheet(shell('المزيد', 'حفظ تلقائي على جهازك', body));
}

/* ---------- العجلة ---------- */
function wheelSvg() {
  const n = WHEEL.length, R = 118, cx = 130, cy = 130;
  let out = '';
  WHEEL.forEach((w, i) => {
    const a0 = (i / n) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
    const x0 = cx + R * Math.cos(a0), y0 = cy + R * Math.sin(a0);
    const x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1);
    out += `<path d="M${cx} ${cy} L${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z"
      fill="${i % 2 ? '#1b3651' : '#0f2033'}" stroke="rgba(215,182,112,.28)" stroke-width="1"/>`;
    const mid = (a0 + a1) / 2;
    const tx = cx + R * 0.62 * Math.cos(mid);
    const ty = cy + R * 0.62 * Math.sin(mid);
    let rot = (mid * 180) / Math.PI;
    if (rot > 90 && rot < 270) rot -= 180;
    out += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" fill="#f0d9a3" font-size="9" font-weight="700"
      text-anchor="middle" dominant-baseline="middle" direction="rtl"
      transform="rotate(${rot.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})">${esc(w.label)}</text>`;
  });
  out += `<circle cx="130" cy="130" r="${R}" fill="none" stroke="#d3aa52" stroke-width="2.5"/>`;
  out += `<circle cx="130" cy="130" r="${R - 7}" fill="none" stroke="rgba(211,170,82,.35)" stroke-width="1"/>`;
  return `<div class="wheel-wrap">
    <div class="wheel-pointer"></div>
    <svg class="wheel" id="wheel-svg" viewBox="0 0 260 260">${out}</svg>
    <div class="wheel-hub">${icon('crown', 18)}</div>
  </div>`;
}

export function wheelSheet(s, api) {
  const wr = wheelReady(s);
  const body = `<div style="text-align:center;margin-bottom:6px">
      <div class="sec-sub">لفة مجانية كل 24 ساعة — من غير أي مقابل</div>
    </div>
    ${wheelSvg()}
    <div class="mt12" id="wheel-result" style="text-align:center;min-height:24px;font-weight:800;color:var(--gold-300)"></div>
    <button class="btn btn-gold btn-block mt12" id="wheel-btn" data-act="spin" ${wr.ready ? '' : 'disabled'}>
      ${wr.ready ? 'لف العجلة' : 'العجلة جاهزة بعد ' + dur(wr.in)}
    </button>
    <p class="hint" style="text-align:center">اللفة بتدي فلوس أو دهب أو مضاعف دخل — مفيش فيها خسارة.</p>`;
  openSheet(shell('عجلة الحرب', 'جوايز كل يوم', body));
}

export function spinAnimation(s, api) {
  const svg = document.getElementById('wheel-svg');
  const btn = document.getElementById('wheel-btn');
  const res = document.getElementById('wheel-result');
  if (!svg || !btn) return;
  if (btn.disabled) return;
  btn.disabled = true;

  const result = spinWheel(s, Date.now());
  if (!result.ok) { toast('العجلة لسه مش جاهزة', 'bad'); btn.disabled = false; return; }

  const n = WHEEL.length;
  const segAngle = 360 / n;
  const target = 360 * 6 + (360 - (result.index * segAngle + segAngle / 2));
  svg.style.transition = 'transform 4.2s cubic-bezier(.16,.9,.12,1)';
  svg.style.transform = `rotate(${target}deg)`;
  sfx('win');
  api.save();

  setTimeout(() => {
    res.innerHTML = `${esc(result.text)}`;
    confetti(result.seg.kind === 'cash' ? 34 : 22);
    btn.textContent = result.respin ? 'لف تاني' : 'تمام';
    btn.disabled = result.respin ? false : true;
    if (result.respin) {
      btn.dataset.act = 'spinAgain';
    }
    api.refresh();
  }, 4300);
}

/* ---------- الإنجازات ---------- */
export function achSheet(s, api) {
  const unlocked = Object.keys(s.ach).length;
  const body = `<div class="row-between" style="margin-bottom:10px">
      <span class="pill" dir="ltr">${unlocked} / ${ACHIEVEMENTS.length}</span>
      <span class="sec-sub"><bdi dir="ltr">+${unlocked}%</bdi> دخل دايم</span>
    </div>
    <div class="ach-grid">
      ${ACHIEVEMENTS.map(a => `<div class="ach ${s.ach[a.id] ? 'on' : ''}">
        <span class="ach-ico">${icon(a.icon, 15)}</span>
        <span><b>${esc(a.name)}</b><small>${esc(a.desc)}</small></span>
      </div>`).join('')}
    </div>`;
  openSheet(shell('الإنجازات', 'كل إنجاز بيفضل معاك', body));
}

/* ---------- إعادة التأسيس ---------- */
export function prestigeSheet(s, api) {
  const c = calc(s);
  const gain = prestigeGain(s);
  const body = `<div class="card" style="padding:14px">
      <div class="kv"><span>ثروتك الحالية</span><b>${money(c.netWorth)}</b></div>
      <div class="kv"><span>الحد المطلوب</span><b>${money(PRESTIGE_MIN)}</b></div>
      <div class="kv"><span>الهيبة الحالية</span><b>${s.prestige.points} (×${fmt(1 + s.prestige.points * 0.15, 2)} دخل)</b></div>
      <div class="kv"><span>هتكسب لو عملتها دلوقتي</span><b style="color:var(--gold-300)">${gain} هيبة</b></div>
    </div>
    <p class="hint">إعادة التأسيس بتصفّر الكاش والمشاريع والدهب والأسهم، لكن بتحافظ على: الممتلكات، الإنجازات، المجد، والجيش. كل نقطة هيبة بتزود دخلك 15% للأبد.</p>
    <button class="btn ${gain ? 'btn-gold' : ''} btn-block mt12" data-act="doPrestige" ${gain ? '' : 'disabled'}>
      ${gain ? 'اعمل إعادة تأسيس (+' + gain + ' هيبة)' : 'لسه محتاج ' + money(PRESTIGE_MIN - c.netWorth) + ' زيادة'}
    </button>`;
  openSheet(shell('إعادة التأسيس', 'بداية أقوى', body));
}

/* ---------- تفاصيل سهم ---------- */
export function stockSheet(s, api, id) {
  const st = STOCKS.find(x => x.id === id);
  if (!st) return;
  const h = s.stocks[id];
  const qty = api.getQty();
  const cost = h.price * qty;
  const value = h.shares * h.price;
  const body = `<div class="market-hero">
      <div class="mh-top">
        <div>
          <div class="mh-title">${esc(st.name)} · ${esc(st.sector)}</div>
          <div class="mh-price num">${fmtInt(h.price)}<small>ج.م / سهم</small></div>
        </div>
        <span class="pill">${h.shares ? fmtInt(h.shares) + ' سهم' : 'مش شاري'}</span>
      </div>
      ${sparkline(h.hist, { w: 320, h: 64 })}
      <div class="hold"><span>قيمة حصتك</span><b>${money(value)}</b></div>
    </div>
    <div class="trade">
      <div class="stepper">
        <button data-act="stockQty" data-d="-1">−</button>
        <span class="val">${qty} سهم</span>
        <button data-act="stockQty" data-d="1">+</button>
      </div>
      <div class="stack-8">
        <button class="btn btn-green btn-sm" data-act="buyStock" data-id="${id}">اشتري · ${moneyShort(cost)}</button>
        <button class="btn btn-sm" data-act="sellStock" data-id="${id}" ${h.shares < 1 ? 'disabled' : ''}>بيع · ${moneyShort(h.price * Math.min(qty, h.shares))}</button>
      </div>
    </div>
    <p class="hint">امتلاك 500 سهم بقيمة 50 ألف ج.م أو أكتر بيديك +3% دخل دايم من الشركة دي.</p>`;
  openSheet(shell('تفاصيل السهم', 'بورصة محلية', body));
}

/* ---------- نتيجة معركة ---------- */
export function battleSheet(res, api) {
  const body = res.win
    ? `<div style="text-align:center;padding:8px 0 4px">
        <div style="font-size:40px;line-height:1">${icon('trophy', 46)}</div>
        <div style="font-size:18px;font-weight:900;margin-top:8px;color:var(--gold-300)">انتصار</div>
        <div class="sec-sub" style="margin-top:4px">${esc(res.enemy.name)}</div>
      </div>
      <div class="card mt12" style="padding:4px 14px">
        <div class="kv"><span>غنيمة كاش</span><b>${money(res.loot.cash)}</b></div>
        ${res.loot.gold ? `<div class="kv"><span>غنيمة دهب</span><b>${grams(res.loot.gold)}</b></div>` : ''}
        <div class="kv"><span>مجد</span><b>+${res.loot.glory}</b></div>
        <div class="kv"><span>تعويضات عتاد</span><b>${money(res.repair || 0)}</b></div>
      </div>`
    : `<div style="text-align:center;padding:8px 0 4px">
        <div style="font-size:40px;line-height:1;color:var(--red-400)">${icon('skull', 46)}</div>
        <div style="font-size:18px;font-weight:900;margin-top:8px;color:var(--red-400)">انسحاب</div>
        <div class="sec-sub" style="margin-top:4px">قوتك كانت أقل من ${esc(res.enemy.name)}</div>
      </div>
      <div class="card mt12" style="padding:4px 14px">
        <div class="kv"><span>كاش ضايع</span><b>${money(res.cashLoss || 0)}</b></div>
        <div class="kv"><span>جيشك</span><b>سليم — محتاج تدريب أكتر</b></div>
      </div>
      <p class="hint">زوّد وحدات الجيش أو رقّي شرف الهجوم بالمجنّد قبل ما تحاول تاني.</p>`;
  openSheet(shell(res.win ? 'كسبت المعركة' : 'خسرت المعركة', '', body,
    `<button class="btn btn-gold btn-block mt12" data-act="closeSheet">تمام</button>`));
}

/* ---------- أرباح الغياب ---------- */
export function offlineSheet(pending, api) {
  const body = `<div style="text-align:center;padding:6px 0">
      <div style="font-size:13px;color:var(--ink-3);font-weight:700">كنت غايب ${durLong(pending.awayMs)}</div>
      <div class="hero-value num gold-text" style="justify-content:center;font-size:28px">${money(pending.amount)}</div>
      <div class="sec-sub">دخل إمبراطوريتك وانت مش موجود (${Math.round(60)}% من الدخل${pending.capped ? ' — بحد أقصى 8 ساعات' : ''})</div>
    </div>
    <button class="btn btn-gold btn-block mt16" data-act="claimOffline">استلم الأرباح</button>`;
  openSheet(shell('أرباح الغياب', '', body));
}

/* ---------- الحفظ ---------- */
export function exportSheet(s, api) {
  const code = exportCode(s);
  const body = `<p class="hint">الكود ده فيه تقدمك كله. احفظه في مكان آمن، أو الصقه في جهاز تاني لاستكمال اللعب.</p>
    <textarea id="save-code" readonly style="width:100%;height:120px;margin-top:10px;border-radius:12px;padding:10px;background:rgba(255,255,255,.05);border:1px solid var(--line-soft);color:var(--ink);font-size:11px;direction:ltr">${code}</textarea>
    <button class="btn btn-gold btn-block mt12" data-act="copyCode">انسخ الكود</button>`;
  openSheet(shell('تصدير التقدم', 'حفظ يدوي', body), { onOpen: () => {} });
}

export function importSheet(s, api) {
  const body = `<p class="hint">الصق كود الحفظ هنا. الاستيراد بيستبدل التقدم الحالي بالكامل.</p>
    <textarea id="import-code" placeholder="الصق الكود هنا" style="width:100%;height:110px;margin-top:10px;border-radius:12px;padding:10px;background:rgba(255,255,255,.05);border:1px solid var(--line-soft);color:var(--ink);font-size:11px;direction:ltr"></textarea>
    <button class="btn btn-gold btn-block mt12" data-act="doImport">استورد التقدم</button>`;
  openSheet(shell('استيراد تقدم', 'من جهاز تاني', body));
}

/* ---------- عن اللعبة ---------- */
export function aboutSheet(s, api) {
  const body = `<div class="card" style="padding:4px 14px">
      <div class="kv"><span>اللعبة</span><b>${esc(APP.name)}</b></div>
      <div class="kv"><span>الإصدار</span><b>${APP.version}</b></div>
      <div class="kv"><span>الحفظ</span><b>محلي على جهازك</b></div>
      <div class="kv"><span>حساب / تسجيل دخول</span><b>مفيش</b></div>
    </div>
    <p class="hint">إزاي تلعب: اضغط على العملة لجمع الجنيه، افتح مشاريع بتدر دخل تلقائي، استثمر في الدهب والبورصة، اشتري ممتلكات، وابنِ جيش يغزو الأعداء ويحمي أرضك. الدوري بيتصفّر كل يوم اتنين، والعجلة كل 24 ساعة.</p>
    <p class="hint">الخصوصية: اللعبة مش بتجمع أي بيانات، ومفيش سيرفر ولا حساب — كل حاجة محفوظة في متصفحك.</p>
    <p class="hint" style="color:var(--gold-300)">تنبيه: دي لعبة ترفيهية. كل الأرقام والعملات داخل اللعبة وهمية، ومفيش فيها فلوس حقيقية ولا شحن ولا سحب ولا أي فرصة ربح.</p>
    <button class="btn btn-block mt12" data-act="resetAsk" style="color:var(--red-400);border-color:rgba(224,122,103,.35)">${icon('trash', 14)} امسح التقدم وابدأ من الأول</button>
    <div id="reset-confirm" style="display:none;margin-top:8px">
      <p class="hint" style="color:var(--red-400)">متأكد؟ ده هيمسح كل حاجة نهائي.</p>
      <button class="btn btn-block" data-act="doReset" style="background:rgba(224,122,103,.2);border-color:rgba(224,122,103,.45)">أيوه امسح كل حاجة</button>
    </div>`;
  openSheet(shell('عن اللعبة', 'حرب الأعداء', body));
}

/* ---------- تقرير الغارات ---------- */
export function raidSheet(reports, api) {
  const losses = reports.filter(r => !r.win).reduce((n, r) => n + (r.loss || 0), 0);
  const body = `<p class="hint">وانت بعيد، ${reports.length} غارة وصلت لأرضك — ${reports.filter(r => r.win).length} اتصدّت و${losses ? money(losses) + ' خسارة' : 'مفيش خسارة'}.</p>
    <div class="list mt8">
      ${reports.map(r => `<div class="biz">
        <div class="biz-ico">${icon(r.win ? 'shield' : 'flame', 20)}</div>
        <div class="biz-main">
          <div class="biz-name">${esc(r.name)}</div>
          <div class="biz-rate">قوة الغارة <b>${fmt(r.power)}</b> · دفاعك ${fmt(r.def)}</div>
        </div>
        <span class="pill ${r.win ? 'green' : 'dim'}">${r.win ? 'صدّ' : 'خسرت ' + moneyShort(r.loss || 0)}</span>
      </div>`).join('')}
    </div>
    <button class="btn btn-gold btn-block mt12" data-act="closeSheet">تمام</button>`;
  openSheet(shell('غارات على أرضك', 'وانت بعيد', body));
}
