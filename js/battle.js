/* محرك المعركة: خطوط، وحدات، موجات، زعماء، ورسم على canvas */

import { UNITS, ENEMIES } from './data.js';
import { unitStats, unitLevel } from './state.js';


/* ---------- الأصول المرسومة ---------- */
const ART = { units: {}, foes: {}, bases: {}, bg: {} };
const ART_PATHS = {
  units: { spear: 'assets/units/spear.png', sword: 'assets/units/sword.png', archer: 'assets/units/archer.png', tank: 'assets/units/tank.png', cannon: 'assets/units/cannon.png' },
  foes: { grunt: 'assets/foes/grunt.png', runner: 'assets/foes/runner.png', brute: 'assets/foes/brute.png', archer: 'assets/foes/archer.png', boss: 'assets/foes/boss.png' },
  bases: { ally: 'assets/bases/ally.png', foe: 'assets/bases/foe.png' },
  bg: { desert: 'assets/bg/desert.jpg', fortress: 'assets/bg/fortress.jpg', city: 'assets/bg/city.jpg' }
};
let artQueue = 0;
function loadArt() {
  for (const group in ART_PATHS) {
    for (const key in ART_PATHS[group]) {
      const img = new Image();
      artQueue++;
      img.onload = () => { ART[group][key] = img; artQueue--; };
      img.onerror = () => { artQueue--; };
      img.src = ART_PATHS[group][key];
    }
  }
}
loadArt();

export function artReady() { return artQueue <= 0; }

function stageBg(stage) {
  if (stage.id <= 4) return 'desert';
  if (stage.id <= 8) return 'fortress';
  return 'city';
}

const LANES = 3;
const BASE_HP = 100;
const ENERGY_MAX = 10;
const ENERGY_RATE = 1 / 1.05;   // طاقة كل ثانية
const FIELD_H = 384;
const TIME_LIMIT = 180;

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function rand(a, b) { return a + Math.random() * (b - a); }

export function createBattle(canvas, opts) {
  const stage = opts.stage;
  const state = opts.state;
  const onTick = opts.onTick || (() => {});
  const onEnd = opts.onEnd || (() => {});
  const sfx = opts.sfx || (() => {});

  const ctx = canvas.getContext('2d');
  let W = 360, H = FIELD_H, dpr = 1;
  let raf = 0, last = 0, time = 0, running = true, ended = false;

  const battle = {
    stage,
    mode: stage.mode,
    energy: 4,
    wave: 0,
    waves: stage.waves,
    allyBase: BASE_HP,
    foeBase: stage.mode === 'attack' ? BASE_HP : 0,
    enemiesLeft: 0,
    units: [],
    projectiles: [],
    particles: [],
    floats: [],
    shake: 0,
    message: '',
    messageT: 0
  };

  /* ---------- قياس الرسم ---------- */
  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(280, Math.round(rect.width));
    H = Math.round(rect.height) || FIELD_H;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const laneH = () => (H - 34) / LANES;
  const laneY = (i) => 26 + laneH() * (i + 0.5);
  const allyBaseX = () => 30;
  const foeBaseX = () => W - 30;

  /* ---------- إنشاء وحدات ---------- */
  function makeAlly(unitId, lane) {
    const def = UNITS.find(u => u.id === unitId);
    if (!def) return null;
    const lv = unitLevel(state, unitId);
    if (lv <= 0) return null;
    const st = unitStats(def, lv);
    return {
      side: 'ally', id: unitId, name: def.name, lane,
      x: allyBaseX() + 16, y: laneY(lane),
      hp: st.hp, maxHp: st.hp, dmg: st.dmg, rate: st.rate, range: st.range,
      speed: st.speed, ranged: st.ranged, splash: st.splash,
      cd: 0, size: 11, phase: Math.random() * 6.28, flash: 0, anim: 0, dead: false,
      bob: Math.random() * 6.28
    };
  }

  function makeFoe(kind, lane, opts = {}) {
    const def = ENEMIES[kind];
    const hpMul = stage.hpMul * (opts.hpMul || 1);
    const dmgMul = stage.dmgMul;
    return {
      side: 'foe', id: kind, name: def.name, lane,
      x: opts.x != null ? opts.x : foeBaseX() - 16, y: laneY(lane),
      hp: Math.round(def.hp * hpMul), maxHp: Math.round(def.hp * hpMul),
      dmg: Math.round(def.dmg * dmgMul), rate: def.rate, range: def.range,
      speed: def.speed, ranged: !!def.ranged, splash: 0,
      cd: rand(0.2, 0.8), size: def.size * 1.35, boss: !!def.boss,
      color: def.color, phase: Math.random() * 6.28, flash: 0, anim: 0, dead: false,
      bob: Math.random() * 6.28
    };
  }

  /* ---------- الموجات ---------- */
  let spawnQueue = [];
  let waveTimer = 0;
  let waveState = 'idle'; // idle | spawning | fighting | done

  function wavePool() {
    if (stage.id <= 2) return ['grunt'];
    if (stage.id <= 4) return ['grunt', 'runner'];
    if (stage.id <= 7) return ['grunt', 'runner', 'brute'];
    if (stage.id <= 9) return ['grunt', 'runner', 'brute', 'archer'];
    return ['grunt', 'brute', 'runner', 'archer', 'brute'];
  }

  function startWave(index) {
    battle.wave = index + 1;
    waveState = 'spawning';
    const pool = wavePool();
    const size = Math.min(9, 3 + index + Math.floor(stage.id / 2));
    spawnQueue = [];
    for (let i = 0; i < size; i++) {
      const kind = pool[Math.floor(Math.random() * pool.length)];
      spawnQueue.push({ kind, lane: Math.floor(Math.random() * LANES), delay: 0.75 + i * (0.85 - Math.min(0.35, index * 0.05)) });
    }
    if (stage.boss && index === stage.waves - 1) {
      spawnQueue.unshift({ kind: 'boss', lane: 1, delay: 1.4, boss: true });
    }
    waveTimer = 0;
    showMessage(stage.boss && index === stage.waves - 1 ? 'الزعيم وصل!' : 'الموجة ' + (index + 1), 1.6);
    sfx('wave');
  }

  function updateWaves(dt) {
    if (waveState === 'idle') { waveTimer += dt; if (waveTimer > 1.2) startWave(0); return; }
    if (waveState === 'spawning') {
      waveTimer += dt;
      for (let i = spawnQueue.length - 1; i >= 0; i--) {
        if (waveTimer >= spawnQueue[i].delay) {
          const item = spawnQueue[i];
          spawnQueue.splice(i, 1);
          const foe = makeFoe(item.kind, item.lane);
          battle.units.push(foe);
          if (item.boss) { battle.shake = Math.max(battle.shake, 8); sfx('boss'); }
        }
      }
      if (!spawnQueue.length) { waveState = 'fighting'; waveTimer = 0; }
      return;
    }
    if (waveState === 'fighting') {
      const foes = battle.units.filter(u => u.side === 'foe' && !u.dead).length;
      if (foes === 0) {
        if (battle.wave >= stage.waves) {
          waveState = 'done';
          if (stage.mode === 'defend') finish(true);
          else showMessage('الطريق فاضي — اهجم على القلعة!', 2);
        } else {
          waveState = 'idle'; waveTimer = 0;
          showMessage('موجة صافية', 1.2);
        }
      }
    }
  }

  /* ---------- القتال ---------- */
  function findTarget(u) {
    let best = null, bestD = Infinity;
    for (const o of battle.units) {
      if (o.dead || o.side === u.side || o.lane !== u.lane) continue;
      const d = Math.abs(o.x - u.x) - o.size;
      if (d < bestD) { bestD = d; best = o; }
    }
    if (best && bestD <= u.range) return best;
    return null;
  }

  function damage(target, amount, from) {
    if (target.dead) return;
    target.hp -= amount;
    target.flash = 0.18;
    battle.floats.push({ x: target.x + rand(-4, 4), y: target.y - target.size - 6, text: '-' + Math.round(amount), life: 0.75, color: from === 'ally' ? '#ffe6a8' : '#ff9a86' });
    for (let i = 0; i < 3; i++) {
      battle.particles.push({ x: target.x, y: target.y - 4, vx: rand(-40, 40), vy: rand(-60, -10), life: 0.35, color: from === 'ally' ? '#f2dfa8' : '#e08a7a', size: rand(1.4, 2.6) });
    }
    if (target.hp <= 0) {
      target.dead = true;
      for (let i = 0; i < 9; i++) {
        battle.particles.push({ x: target.x, y: target.y - 4, vx: rand(-70, 70), vy: rand(-90, 10), life: rand(0.4, 0.8), color: target.side === 'ally' ? '#8fd9c0' : '#d0735f', size: rand(1.5, 3.4) });
      }
      sfx('death');
    }
  }

  function attackTarget(u, target) {
    u.cd = u.rate;
    u.anim = 0.18;
    if (u.ranged) {
      const dx = target.x - u.x, dy = target.y - u.y;
      const dist = Math.hypot(dx, dy) || 1;
      battle.projectiles.push({
        x: u.x + Math.sign(dx) * 6, y: u.y - 6,
        vx: dx / dist * 260, vy: dy / dist * 260,
        dmg: u.dmg, side: u.side, splash: u.splash || 0,
        target, life: 1.6, color: u.side === 'ally' ? '#ffe6a8' : '#ff9a86'
      });
      sfx('arrow');
    } else {
      damage(target, u.dmg, u.side);
      sfx('hit');
    }
  }

  function attackBase(u) {
    u.cd = u.rate;
    u.anim = 0.18;
    if (u.side === 'ally' && stage.mode === 'attack') {
      battle.foeBase = Math.max(0, battle.foeBase - u.dmg * 0.55);
      battle.shake = Math.max(battle.shake, 4);
      for (let i = 0; i < 4; i++) battle.particles.push({ x: foeBaseX() - 10, y: u.y - 4, vx: rand(-50, -10), vy: rand(-70, 0), life: 0.5, color: '#ffd27a', size: rand(1.5, 3) });
      sfx('base');
      if (battle.foeBase <= 0) finish(true);
    } else if (u.side === 'foe') {
      battle.allyBase = Math.max(0, battle.allyBase - u.dmg * 0.5);
      battle.shake = Math.max(battle.shake, 5);
      sfx('base');
      if (battle.allyBase <= 0) finish(false);
    }
  }

  /* ---------- التحديث ---------- */
  function update(dt) {
    if (!running) return;
    time += dt;
    battle.energy = clamp(battle.energy + ENERGY_RATE * dt, 0, ENERGY_MAX);
    updateWaves(dt);

    for (const u of battle.units) {
      if (u.dead) continue;
      u.cd = Math.max(0, u.cd - dt);
      u.flash = Math.max(0, u.flash - dt);
      u.anim = Math.max(0, u.anim - dt);

      const target = findTarget(u);
      if (target) {
        if (u.cd <= 0) attackTarget(u, target);
      } else {
        const dir = u.side === 'ally' ? 1 : -1;
        const edge = u.side === 'ally' ? foeBaseX() - 12 : allyBaseX() + 12;
        const reached = u.side === 'ally' ? u.x + u.size >= edge : u.x - u.size <= edge;
        if (reached) {
          if (u.cd <= 0) attackBase(u);
        } else {
          u.x += dir * u.speed * dt;
          u.bob += dt * 7;
        }
      }
    }

    // المقذوفات
    for (const p of battle.projectiles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const t = p.target;
      if (t && !t.dead) {
        const d = Math.hypot(t.x - p.x, (t.y - 6) - p.y);
        if (d < 12) {
          if (p.splash > 0) {
            for (const o of battle.units) {
              if (o.dead || o.side === p.side) continue;
              if (Math.hypot(o.x - t.x, o.y - t.y) <= p.splash) damage(o, p.dmg * (o === t ? 1 : 0.6), p.side);
            }
          } else {
            damage(t, p.dmg, p.side);
          }
          p.life = 0;
          for (let i = 0; i < 6; i++) battle.particles.push({ x: p.x, y: p.y, vx: rand(-60, 60), vy: rand(-60, 20), life: 0.4, color: p.color, size: rand(1.4, 3) });
        }
      }
      if (p.x < -20 || p.x > W + 20) p.life = 0;
    }
    battle.projectiles = battle.projectiles.filter(p => p.life > 0);

    // الجزيئات والأرقام
    for (const p of battle.particles) {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt;
    }
    battle.particles = battle.particles.filter(p => p.life > 0);
    for (const f of battle.floats) { f.life -= dt; f.y -= 22 * dt; }
    battle.floats = battle.floats.filter(f => f.life > 0);

    battle.units = battle.units.filter(u => !u.dead);
    battle.shake = Math.max(0, battle.shake - dt * 22);
    if (battle.messageT > 0) battle.messageT -= dt;

    if (time > TIME_LIMIT) finish(false);
  }

  /* ---------- الرسم ---------- */
  function drawBackground() {
    const bg = ART.bg[stageBg(stage)];
    if (bg) {
      const scale = Math.max(W / bg.width, H / bg.height);
      const bw = bg.width * scale, bh = bg.height * scale;
      ctx.drawImage(bg, (W - bw) / 2, (H - bh) / 2, bw, bh);
      ctx.fillStyle = 'rgba(6,14,24,.52)';
      ctx.fillRect(0, 0, W, H);
      const ft = 26, fb = 26 + laneH() * LANES;
      const fg0 = ctx.createLinearGradient(0, ft, 0, fb);
      fg0.addColorStop(0, 'rgba(12,26,38,.45)');
      fg0.addColorStop(1, 'rgba(8,18,28,.62)');
      ctx.fillStyle = fg0;
      ctx.fillRect(0, ft, W, fb - ft);
      for (let i = 1; i < LANES; i++) {
        const y = 26 + laneH() * i;
        ctx.strokeStyle = 'rgba(215,182,112,.26)';
        ctx.lineWidth = 1;
        ctx.setLineDash([6, 8]);
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.strokeStyle = 'rgba(215,182,112,.26)';
      ctx.beginPath(); ctx.moveTo(0, fb); ctx.lineTo(W, fb); ctx.stroke();
      drawBase(allyBaseX() - 6, true, battle.allyBase);
      if (stage.mode === 'attack') drawBase(foeBaseX() + 6, false, battle.foeBase);
      return;
    }
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0b1a2b');
    g.addColorStop(0.34, '#13293f');
    g.addColorStop(0.62, '#1a3346');
    g.addColorStop(1, '#0a1622');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    const sunX = W * 0.72, sunY = H * 0.13;
    const sg = ctx.createRadialGradient(sunX, sunY, 2, sunX, sunY, 46);
    sg.addColorStop(0, 'rgba(240,214,150,.5)');
    sg.addColorStop(1, 'rgba(240,214,150,0)');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(sunX, sunY, 46, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    const horizon = 26 + laneH() * LANES * 0.42;
    ctx.fillStyle = 'rgba(28,58,80,.85)';
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    for (let x = 0; x <= W; x += 18) {
      const y = horizon - Math.sin(x * 0.017 + 1.2) * 13 - Math.sin(x * 0.006) * 9;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, horizon + 40);
    ctx.lineTo(0, horizon + 40);
    ctx.closePath();
    ctx.fill();

    if (stage.mode === 'attack') {
      const fx = W - 54, fy = horizon - 4;
      ctx.fillStyle = 'rgba(58,32,44,.9)';
      ctx.fillRect(fx, fy - 34, 30, 38);
      ctx.fillRect(fx - 6, fy - 44, 10, 12);
      ctx.fillRect(fx + 26, fy - 44, 10, 12);
      ctx.fillStyle = 'rgba(224,122,103,.55)';
      ctx.fillRect(fx + 11, fy - 26, 8, 10);
    }

    const fieldTop = 26;
    const fieldBottom = 26 + laneH() * LANES;
    const fg = ctx.createLinearGradient(0, fieldTop, 0, fieldBottom);
    fg.addColorStop(0, '#233c46');
    fg.addColorStop(0.5, '#1d3441');
    fg.addColorStop(1, '#152734');
    ctx.fillStyle = fg;
    ctx.fillRect(0, fieldTop, W, fieldBottom - fieldTop);

    ctx.fillStyle = 'rgba(255,255,255,.05)';
    for (let i = 0; i < 70; i++) {
      const px = ((i * 97) % W);
      const py = fieldTop + ((i * 61) % (fieldBottom - fieldTop));
      ctx.fillRect(px, py, 2, 1.6);
    }

    for (let i = 1; i < LANES; i++) {
      const y = 26 + laneH() * i;
      ctx.strokeStyle = 'rgba(215,182,112,.22)';
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 8]);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.strokeStyle = 'rgba(215,182,112,.22)';
    ctx.beginPath(); ctx.moveTo(0, fieldBottom); ctx.lineTo(W, fieldBottom); ctx.stroke();

    drawBase(allyBaseX() - 6, true, battle.allyBase);
    if (stage.mode === 'attack') drawBase(foeBaseX() + 6, false, battle.foeBase);
  }

  function drawBase(x, ally, hp) {
    const top = 26, bottom = 26 + laneH() * LANES;
    const sprite = ART.bases[ally ? 'ally' : 'foe'];
    if (sprite) {
      const bw = 64;
      const bh = bw * (sprite.height / sprite.width);
      const bx = ally ? 0 : W - bw;
      const byy = top + ((bottom - top) - bh) / 2;
      ctx.save();
      ctx.globalAlpha = 0.97;
      ctx.drawImage(sprite, bx, byy, bw, bh);
      ctx.restore();
      const edge = ctx.createLinearGradient(ally ? 0 : W, ally ? 14 : W - 14, 0, 0);
      edge.addColorStop(0, ally ? 'rgba(47,143,107,.26)' : 'rgba(143,59,69,.26)');
      edge.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = edge;
      ctx.fillRect(ally ? 0 : W - 14, top, 14, bottom - top);
      const pct = clamp(hp / 100, 0, 1);
      const bwid = 54, bh2 = 4;
      const bx2 = ally ? 5 : W - bwid - 5;
      const by2 = byy + bh + 6;
      ctx.fillStyle = 'rgba(0,0,0,.55)';
      ctx.fillRect(bx2, by2, bwid, bh2);
      ctx.fillStyle = pct > 0.35 ? (ally ? '#4bbd92' : '#e07a67') : '#e0b03a';
      ctx.fillRect(ally ? bx2 : bx2 + bwid * (1 - pct), by2, bwid * pct, bh2);
      return;
    }
    const w = 26;
    const x0 = ally ? 0 : W - w;
    const grad = ctx.createLinearGradient(x0, 0, x0 + w, 0);
    if (ally) { grad.addColorStop(0, '#1d4a3c'); grad.addColorStop(1, '#2f8f6b'); }
    else { grad.addColorStop(0, '#5b2330'); grad.addColorStop(1, '#8f3b45'); }
    ctx.fillStyle = grad;
    ctx.fillRect(x0, top, w, bottom - top);
    ctx.strokeStyle = ally ? 'rgba(143,217,192,.55)' : 'rgba(224,122,103,.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ally ? w : W - w, top);
    ctx.lineTo(ally ? w : W - w, bottom);
    ctx.stroke();
    // أبراج
    ctx.fillStyle = ally ? '#8fd9c0' : '#e0a07a';
    for (let i = 0; i < 3; i++) {
      const cy = top + (bottom - top) * (i + 0.5) / 3;
      ctx.fillRect(ally ? w - 6 : W - w, cy - 3, 6, 6);
    }
    // شريط صحة القاعدة
    const pct = clamp(hp / 100, 0, 1);
    const bw = 6, bh = (bottom - top) * 0.7;
    const by = top + (bottom - top) * 0.15;
    ctx.fillStyle = 'rgba(0,0,0,.45)';
    ctx.fillRect(ally ? 4 : W - 10, by, bw, bh);
    ctx.fillStyle = pct > 0.35 ? (ally ? '#4bbd92' : '#e07a67') : '#e0b03a';
    const hh = bh * pct;
    ctx.fillRect(ally ? 4 : W - 10, by + (bh - hh), bw, hh);
  }


  function drawSpriteUnit(u, img) {
    const bob = Math.sin(u.bob) * 1.8;
    const lunge = u.anim > 0 ? (u.side === 'ally' ? 5 : -5) : 0;
    const x = u.x + lunge;
    const y = u.y + bob;
    const lh = laneH();
    const h = Math.min(u.boss ? lh * 0.94 : lh * 0.60, u.boss ? 150 : 108);
    const w = h * (img.width / img.height);

    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.34)';
    ctx.beginPath();
    ctx.ellipse(u.x, u.y + u.size * 0.85, w * 0.34, u.size * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();

    const top = Math.max(-h * 0.92, 2 - y);
    ctx.translate(x, y);
    if (u.side === 'foe') ctx.scale(-1, 1);
    if (u.flash > 0) ctx.filter = 'brightness(2.2) saturate(.4)';
    ctx.drawImage(img, -w / 2, top, w, h);
    ctx.filter = 'none';
    ctx.restore();

    const hpPct = clamp(u.hp / u.maxHp, 0, 1);
    const bw = Math.max(16, Math.min(w * 0.7, 46));
    const by = Math.max(y - h * 0.92 - 6, 8);
    ctx.fillStyle = 'rgba(0,0,0,.55)';
    ctx.fillRect(x - bw / 2, by, bw, 3);
    ctx.fillStyle = u.side === 'ally' ? '#6fd7ae' : (hpPct > 0.35 ? '#e07a67' : '#e0b03a');
    ctx.fillRect(x - bw / 2, by, bw * hpPct, 3);
  }

  function drawUnit(u) {
    const sprite = u.side === 'ally' ? ART.units[u.id] : ART.foes[u.id];
    if (sprite) { drawSpriteUnit(u, sprite); return; }
    const s = u.size;
    const bob = Math.sin(u.bob) * 1.6;
    const lunge = u.anim > 0 ? (u.side === 'ally' ? 4 : -4) : 0;
    const x = u.x + lunge;
    const y = u.y + bob;
    const ally = u.side === 'ally';
    const body = ally ? '#4bbd92' : (u.color || '#d0735f');
    const dark = ally ? '#1f6b52' : 'rgba(0,0,0,.35)';

    ctx.save();
    // ظل
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.beginPath();
    ctx.ellipse(x, u.y + s * 0.9, s * 0.85, s * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();

    // جسم
    ctx.fillStyle = u.flash > 0 ? '#ffffff' : body;
    roundRect(x - s * 0.5, y - s * 0.85, s, s * 1.35, s * 0.32);
    ctx.fill();
    ctx.strokeStyle = dark;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // رأس
    ctx.fillStyle = u.flash > 0 ? '#ffffff' : (ally ? '#e7f7f0' : '#ffd9c9');
    ctx.beginPath();
    ctx.arc(x, y - s * 1.05, s * 0.42, 0, Math.PI * 2);
    ctx.fill();

    // سلاح
    ctx.strokeStyle = u.flash > 0 ? '#fff' : (ally ? '#f2dfa8' : '#f0b0a0');
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    if (u.id === 'archer' || u.ranged) {
      ctx.arc(x + (ally ? s * 0.55 : -s * 0.55), y - s * 0.5, s * 0.45, -1.2, 1.2);
    } else if (u.id === 'tank') {
      ctx.moveTo(x + (ally ? s * 0.1 : -s * 0.9), y - s * 0.7);
      ctx.lineTo(x + (ally ? s * 1.0 : -s * 1.0), y - s * 0.7);
    } else {
      ctx.moveTo(x + (ally ? s * 0.35 : -s * 0.35), y - s * 0.9);
      ctx.lineTo(x + (ally ? s * 1.1 : -s * 1.1), y - s * 1.7);
    }
    ctx.stroke();

    if (u.boss) {
      ctx.fillStyle = '#e7c87c';
      ctx.beginPath();
      ctx.moveTo(x - s * 0.5, y - s * 1.55);
      ctx.lineTo(x - s * 0.28, y - s * 1.95);
      ctx.lineTo(x, y - s * 1.6);
      ctx.lineTo(x + s * 0.28, y - s * 1.95);
      ctx.lineTo(x + s * 0.5, y - s * 1.55);
      ctx.closePath();
      ctx.fill();
    }

    // شريط صحة
    const hpPct = clamp(u.hp / u.maxHp, 0, 1);
    const bw = s * 1.7;
    ctx.fillStyle = 'rgba(0,0,0,.5)';
    ctx.fillRect(x - bw / 2, y - s * (u.boss ? 2.35 : 1.75), bw, 3);
    ctx.fillStyle = ally ? '#6fd7ae' : (hpPct > 0.35 ? '#e07a67' : '#e0b03a');
    ctx.fillRect(x - bw / 2, y - s * (u.boss ? 2.35 : 1.75), bw * hpPct, 3);
    ctx.restore();
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function draw() {
    ctx.save();
    if (battle.shake > 0) {
      ctx.translate(rand(-battle.shake, battle.shake) * 0.5, rand(-battle.shake, battle.shake) * 0.5);
    }
    drawBackground();

    // الوحدات مرتبة بالخط
    const sorted = battle.units.slice().sort((a, b) => a.y - b.y);
    for (const u of sorted) drawUnit(u);

    // المقذوفات
    for (const p of battle.projectiles) {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = p.color;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // الجزيئات
    for (const p of battle.particles) {
      ctx.globalAlpha = clamp(p.life * 2, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    // أرقام الضرر
    ctx.textAlign = 'center';
    ctx.font = '700 11px Cairo, system-ui, sans-serif';
    for (const f of battle.floats) {
      ctx.globalAlpha = clamp(f.life * 1.6, 0, 1);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;

    // رسالة وسط الميدان
    if (battle.messageT > 0 && battle.message) {
      ctx.globalAlpha = clamp(battle.messageT, 0, 1);
      ctx.font = '800 17px Cairo, system-ui, sans-serif';
      ctx.fillStyle = '#f2dfa8';
      ctx.shadowColor = 'rgba(0,0,0,.7)';
      ctx.shadowBlur = 8;
      ctx.fillText(battle.message, W / 2, H * 0.16);
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function showMessage(text, dur) {
    battle.message = text;
    battle.messageT = dur || 1.4;
  }

  /* ---------- الحلقة ---------- */
  function frame(ts) {
    if (!last) last = ts;
    const dt = Math.min(0.05, (ts - last) / 1000);
    last = ts;
    update(dt);
    draw();
    if (running) raf = requestAnimationFrame(frame);
  }

  function finish(win) {
    if (ended) return;
    ended = true;
    running = false;
    const hpPct = battle.allyBase / 100;
    setTimeout(() => onEnd({ win, hpPct, stageId: stage.id, mode: stage.mode, foeBase: battle.foeBase, time }), 500);
  }

  /* ---------- واجهة التحكم ---------- */
  function deploy(lane, unitId) {
    const def = UNITS.find(u => u.id === unitId);
    if (!def || ended) return { ok: false };
    if (unitLevel(state, unitId) <= 0) return { ok: false, reason: 'locked' };
    if (battle.energy < def.cost) return { ok: false, reason: 'energy' };
    const laneUnits = battle.units.filter(u => u.side === 'ally' && u.lane === lane).length;
    if (laneUnits >= 6) return { ok: false, reason: 'full' };
    battle.energy -= def.cost;
    const u = makeAlly(unitId, lane);
    if (!u) return { ok: false };
    u.x = allyBaseX() + 18 + Math.random() * 8;
    battle.units.push(u);
    for (let i = 0; i < 5; i++) battle.particles.push({ x: u.x, y: u.y + 6, vx: rand(-40, 40), vy: rand(-40, -5), life: 0.35, color: '#8fd9c0', size: rand(1.5, 3) });
    sfx('deploy');
    return { ok: true };
  }

  function laneFromY(clientY) {
    const rect = canvas.getBoundingClientRect();
    const y = clientY - rect.top;
    const i = Math.floor((y - 26) / laneH());
    return clamp(i, 0, LANES - 1);
  }

  function snapshot() {
    return {
      energy: battle.energy,
      wave: battle.wave,
      waves: battle.waves,
      allyBase: battle.allyBase,
      foeBase: battle.foeBase,
      mode: stage.mode,
      ended,
      alive: battle.units.filter(u => u.side === 'foe').length
    };
  }

  function destroy() {
    running = false;
    cancelAnimationFrame(raf);
  }

  resize();
  raf = requestAnimationFrame(frame);
  const ro = new ResizeObserver(() => { if (!ended) { const oldLaneH = laneH(); resize(); } });
  ro.observe(canvas);

  return { deploy, laneFromY, snapshot, destroy, battle, resize };
}
