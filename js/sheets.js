/* الشيتات: نتيجة المعركة، المزيد، عن اللعبة، الحفظ */

import { STAGES, icon, APP } from './data.js';
import { money } from './format.js';
import { stageUnlocked, totalStars, exportCode } from './state.js';
import { openSheet, closeSheet, esc } from './dom.js';

function shell(title, sub, body) {
  return `<div class="sheet-head">
    <div>
      <div class="sheet-title">${title}</div>
      ${sub ? `<div class="sheet-sub">${sub}</div>` : ''}
    </div>
    <button class="icon-btn" data-act="closeSheet" aria-label="إغلاق">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
    </button>
  </div>${body}`;
}

export function resultSheet(state, res, record, api, startBattle) {
  const stage = STAGES.find(s => s.id === res.stageId);
  const next = STAGES.find(s => s.id === res.stageId + 1);
  const canNext = next && stageUnlocked(state, next);
  const stars = record ? record.stars : 0;
  const starRow = [0, 1, 2].map(i => `<span class="rstar ${i < stars ? 'on' : ''}" style="animation-delay:${0.12 * i + 0.1}s">${icon('star', 30, 1.4)}</span>`).join('');
  const body = `<div class="result ${res.win ? 'win' : 'lose'}">
      <div class="result-badge">${icon(res.win ? 'trophy' : 'skull', 34)}</div>
      <div class="result-title">${res.win ? 'انتصار' : 'قاعدتك وقعت'}</div>
      <div class="result-sub">${esc(stage ? stage.name : '')}</div>
      ${res.win ? `<div class="result-stars">${starRow}</div>` : ''}
    </div>
    <div class="card" style="padding:4px 14px">
      <div class="kv"><span>غنائم المعركة</span><b class="pos">${money(record ? record.cash : 0)}</b></div>
      ${record && record.firstClear ? `<div class="kv"><span>مكافأة أول مرة</span><b class="pos">+60%</b></div>` : ''}
      <div class="kv"><span>نجومك الكلية</span><b><bdi dir="ltr">${totalStars(state)}</bdi></b></div>
      ${record && record.newAch && record.newAch.length ? `<div class="kv"><span>إنجاز جديد</span><b style="color:var(--gold-300)">${esc(record.newAch[0].name)}</b></div>` : ''}
    </div>
    <div class="result-actions">
      ${canNext ? `<button class="btn btn-gold btn-block" data-act="nextStage" data-id="${next.id}">${icon('play', 14)} المرحلة اللي بعدها</button>` : ''}
      <button class="btn btn-block" data-act="play" data-id="${res.stageId}">${icon('play', 14)} العب تاني</button>
      <button class="btn btn-block btn-ghost" data-act="closeSheet">رجوع للحملة</button>
    </div>`;
  openSheet(shell(res.win ? 'كسبت' : 'خسرت', '', body));
}

export function moreSheet(state, api) {
  const body = `<div class="sheet-list">
    <button class="menu-item" data-act="toggleSound">
      <span class="mi-ico">${icon('sound', 18)}</span>
      <span>الأصوات<small>${state.settings.sound ? 'شغالة' : 'مقفولة'}</small></span>
      <span class="chev">${state.settings.sound ? '✓' : '—'}</span>
    </button>
    <button class="menu-item" data-act="exportSave">
      <span class="mi-ico">${icon('flag', 18)}</span>
      <span>تصدير التقدم<small>كود تحفظه أو تنقله</small></span>
      <span class="chev">${icon('back', 16)}</span>
    </button>
    <button class="menu-item" data-act="importSave">
      <span class="mi-ico">${icon('map', 18)}</span>
      <span>استيراد تقدم<small>الصق كود الحفظ</small></span>
      <span class="chev">${icon('back', 16)}</span>
    </button>
    <button class="menu-item" data-act="openAbout">
      <span class="mi-ico">${icon('info', 18)}</span>
      <span>عن اللعبة<small>القواعد والخصوصية</small></span>
      <span class="chev">${icon('back', 16)}</span>
    </button>
  </div>`;
  openSheet(shell('المزيد', 'حفظ تلقائي على جهازك', body));
}

export function aboutSheet(state, api) {
  const body = `<div class="card" style="padding:4px 14px">
      <div class="kv"><span>اللعبة</span><b>${esc(APP.name)}</b></div>
      <div class="kv"><span>الإصدار</span><b>${APP.version}</b></div>
      <div class="kv"><span>الحفظ</span><b>محلي على جهازك</b></div>
      <div class="kv"><span>حساب / تسجيل دخول</span><b>مفيش</b></div>
    </div>
    <p class="hint">إزاي تلعب: اختار وحدة من تحت، اضغط على الخط اللي عايز تنزّلها فيه. الوحدات بتمشي لوحدها وتضرب. دافع عن قاعدتك ودمّر قلعة العدو. غنائم المعركة هي اللي بتطوّر بيها جيشك.</p>
    <p class="hint">الخصوصية: مفيش سيرفر ومفيش حسابات — كل تقدمك محفوظ في متصفحك بس.</p>
    <p class="hint" style="color:var(--gold-300)">تنبيه: لعبة ترفيهية. مفيش فلوس حقيقية، ولا شحن، ولا سحب، ولا أي فرصة ربح.</p>
    <button class="btn btn-block mt12" data-act="resetAsk" style="color:var(--red-400);border-color:rgba(224,122,103,.35)">${icon('trash', 14)} امسح التقدم وابدأ من الأول</button>
    <div id="reset-confirm" style="display:none;margin-top:8px">
      <p class="hint" style="color:var(--red-400)">متأكد؟ ده هيمسح كل حاجة نهائي.</p>
      <button class="btn btn-block" data-act="doReset" style="background:rgba(224,122,103,.2);border-color:rgba(224,122,103,.45)">أيوه امسح كل حاجة</button>
    </div>`;
  openSheet(shell('عن اللعبة', APP.name, body));
}

export function exportSheet(state, api) {
  const code = exportCode(state);
  const body = `<p class="hint">الكود ده فيه تقدمك كله. احفظه أو الصقه في جهاز تاني.</p>
    <textarea id="save-code" readonly style="width:100%;height:110px;margin-top:10px;border-radius:12px;padding:10px;background:rgba(255,255,255,.05);border:1px solid var(--line-soft);color:var(--ink);font-size:11px;direction:ltr">${esc(code)}</textarea>
    <button class="btn btn-gold btn-block mt12" data-act="copyCode">انسخ الكود</button>`;
  openSheet(shell('تصدير التقدم', 'حفظ يدوي', body));
}

export function importSheet(state, api) {
  const body = `<p class="hint">الصق كود الحفظ. الاستيراد بيستبدل التقدم الحالي بالكامل.</p>
    <textarea id="import-code" placeholder="الصق الكود هنا" style="width:100%;height:100px;margin-top:10px;border-radius:12px;padding:10px;background:rgba(255,255,255,.05);border:1px solid var(--line-soft);color:var(--ink);font-size:11px;direction:ltr"></textarea>
    <button class="btn btn-gold btn-block mt12" data-act="doImport">استورد التقدم</button>`;
  openSheet(shell('استيراد تقدم', 'من جهاز تاني', body));
}
