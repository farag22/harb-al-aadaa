/* شاشات: الحملة، الجيش، السجل والإنجازات */

import { UNITS, STAGES, ACHIEVEMENTS, TIPS, icon } from './data.js';
import { fmt, fmtInt, money } from './format.js';
import {
  unitLevel, unitStats, upgradeCost, unitUnlocked, stageUnlocked, totalStars,
  clearedCount, metricValue, MAX_LEVEL
} from './state.js';
import { esc } from './dom.js';

function starsHtml(n, total = 3) {
  let out = '<span class="stars">';
  for (let i = 0; i < total; i++) {
    out += `<span class="star ${i < n ? 'on' : ''}">${icon('star', 13, 1.6)}</span>`;
  }
  return out + '</span>';
}

export function renderCampaign(s) {
  const stars = totalStars(s);
  const cleared = clearedCount(s);
  const next = STAGES.find(st => !s.stars[st.id]) || STAGES[STAGES.length - 1];
  return `<section class="screen">
    <div class="hero camp-hero">
      <div class="hero-top">
        <span class="hero-label">حملة حرب الأعداء</span>
        <span class="pill"><bdi dir="ltr">${cleared} / ${STAGES.length}</bdi> مرحلة</span>
      </div>
      <div class="hero-value num gold-text" style="font-size:26px">${esc(next.name)}</div>
      <div class="hero-sub">غنائمك <b>${money(s.cash)}</b> · نجومك <b>${stars}</b> من ${STAGES.length * 3}</div>
      <button class="btn btn-gold btn-block mt12" data-act="play" data-id="${next.id}">
        ${icon('play', 15)} ${s.stars[next.id] ? 'العب تاني' : 'ابدأ المعركة'}
      </button>
    </div>

    <div class="hero" style="margin-top:10px;background:linear-gradient(160deg,rgba(47,143,107,.24),rgba(10,20,33,.35));border:1px solid rgba(231,200,124,.28)">
      <div class="hero-top">
        <span class="hero-label">جديد</span>
        <span class="pill">نسخة تجريبية</span>
      </div>
      <div class="hero-value" style="font-size:19px">معركة ثلاثية الأبعاد</div>
      <div class="hero-sub">جيش حقيقي في ميدان: مشاة ورماحين ورماة وفرسان، بيتحركوا وبيضربوا وبيموتوا</div>
      <a class="btn btn-gold btn-block mt12" href="battle3d.html">افتح المعركة 3D</a>
    </div>

    <div class="section">
      <div class="sec-head"><h2 class="sec-title">المراحل</h2><span class="sec-sub">اكسب نجوم لفتح اللي بعدها</span></div>
      <div class="list">
        ${STAGES.map(st => {
          const locked = !stageUnlocked(s, st);
          const stStars = s.stars[st.id] || 0;
          return `<div class="stage ${locked ? 'locked' : ''} ${st.id === next.id && !locked ? 'current' : ''}">
            <div class="stage-num">${locked ? icon('lock', 16) : st.id}</div>
            <div class="stage-main">
              <div class="stage-name">${esc(st.name)}
                ${st.mode === 'defend' ? '<span class="pill dim">دفاع</span>' : ''}
                ${st.boss ? '<span class="pill danger">زعيم</span>' : ''}
              </div>
              <div class="stage-meta">${st.waves} موجات · غنيمة ${money(st.reward)}</div>
              ${starsHtml(stStars)}
            </div>
            <button class="btn btn-sm ${locked ? '' : 'btn-gold'}" data-act="play" data-id="${st.id}" ${locked ? 'disabled' : ''}>
              ${locked ? 'مقفول' : stStars ? 'تاني' : 'ابدأ'}
            </button>
          </div>`;
        }).join('')}
      </div>
      <p class="hint">${icon('info', 12)} ${esc(TIPS[Math.floor(Date.now() / 36e5) % TIPS.length])}</p>
    </div>
  </section>`;
}

export function renderArmy(s) {
  return `<section class="screen">
    <div class="card mt8" style="padding:12px 14px">
      <div class="row-between">
        <div>
          <div class="sec-sub">غنائم الحرب</div>
          <div class="num" style="font-size:20px;font-weight:900" data-live="cash">${money(s.cash)}</div>
        </div>
        <div style="text-align:end">
          <div class="sec-sub">وحدات مفتوحة</div>
          <div class="num" style="font-size:16px;font-weight:900;color:var(--gold-300)">${UNITS.filter(u => unitUnlocked(s, u)).length} / ${UNITS.length}</div>
        </div>
      </div>
    </div>

    <div class="section">
      <div class="sec-head"><h2 class="sec-title">جيشك</h2><span class="sec-sub">طوّر بالغنائم</span></div>
      <div class="list">
        ${UNITS.map(u => {
          const unlocked = unitUnlocked(s, u);
          const lv = unitLevel(s, u.id);
          if (!unlocked) {
            const stage = STAGES.find(st => st.unlock === u.id);
            return `<div class="unit locked">
              <div class="unit-ico">${icon('lock', 20)}</div>
              <div class="unit-main">
                <div class="unit-name">${esc(u.name)}</div>
                <div class="unit-meta">يتفتح بعد ما تخلص «${esc(stage ? stage.name : '')}»</div>
              </div>
            </div>`;
          }
          const st = unitStats(u, lv);
          const cost = upgradeCost(u, lv);
          const can = s.cash >= cost && lv < MAX_LEVEL;
          return `<div class="unit">
            <div class="unit-ico">${icon(u.icon, 22)}</div>
            <div class="unit-main">
              <div class="unit-name">${esc(u.name)} <span class="lvl">مستوى ${lv}</span></div>
              <div class="unit-meta">${esc(u.desc)}</div>
              <div class="unit-stats">
                <span>${icon('shield', 11)} ${fmtInt(st.hp)}</span>
                <span>${icon('sword', 11)} ${fmtInt(st.dmg)}</span>
                <span>${icon('bolt', 11)} ${u.cost} طاقة</span>
              </div>
            </div>
            <button class="buy ${can ? 'can' : 'off'}" data-act="upgrade" data-id="${u.id}" data-cost="${cost}" ${lv >= MAX_LEVEL ? 'disabled' : ''}>
              <span>${lv >= MAX_LEVEL ? 'أقصى' : 'ترقية'}</span><b>${lv >= MAX_LEVEL ? '—' : fmt(cost)}</b>
            </button>
          </div>`;
        }).join('')}
      </div>
      <p class="hint">كل مستوى بيزود صحة وضرر الوحدة 12%. الغنائم بتيجي من المعارك بس — مفيش شرا بالفلوس الحقيقية ولا بورصة.</p>
    </div>
  </section>`;
}

export function renderLog(s) {
  const achCount = Object.keys(s.achievements).length;
  return `<section class="screen">
    <div class="card mt8" style="padding:12px 14px">
      <div class="row-between">
        <div>
          <div class="sec-sub">إنجازاتك</div>
          <div class="num" style="font-size:20px;font-weight:900"><bdi dir="ltr">${achCount} / ${ACHIEVEMENTS.length}</bdi></div>
        </div>
        <div style="text-align:end">
          <div class="sec-sub">انتصارات</div>
          <div class="num" style="font-size:16px;font-weight:900;color:var(--gold-300)">${s.wins} · خسائر ${s.losses}</div>
        </div>
      </div>
    </div>

    <div class="section">
      <div class="sec-head"><h2 class="sec-title">الإنجازات</h2><span class="sec-sub">بتتفتح لوحدها</span></div>
      <div class="ach-grid">
        ${ACHIEVEMENTS.map(a => `<div class="ach ${s.achievements[a.id] ? 'on' : ''}">
          <span class="ach-ico">${icon(a.icon, 15)}</span>
          <span><b>${esc(a.name)}</b><small>${esc(a.desc)}</small></span>
        </div>`).join('')}
      </div>
    </div>

    <div class="section">
      <div class="sec-head"><h2 class="sec-title">سجل المعارك</h2></div>
      ${(s.log || []).length
        ? `<div class="card" style="padding:4px 14px">
            ${s.log.slice(0, 8).map(l => `<div class="kv">
              <span>${esc(l.name)}</span>
              <b class="${l.win ? 'pos' : 'neg'}">${l.win ? 'انتصار' : 'خسارة'} · ${money(l.cash)}</b>
            </div>`).join('')}
          </div>`
        : '<div class="empty">لسه معركتك الأولى مستنياك</div>'}
    </div>
  </section>`;
}
