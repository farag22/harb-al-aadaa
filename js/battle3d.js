/* معركة ثلاثية الأبعاد — حرب الأعداء
   محرك: three.js (MIT). كل المجسمات مبنية بالكود داخل الملف ده (شغل أصلي)،
   مفيش موديلات خارجية، فمفيش أي ترخيص طرف تالت على الأصول. */
import * as THREE from './vendor/three.module.min.js';
import { FBXLoader } from './vendor/three/examples/jsm/loaders/FBXLoader.js';
import { clone as cloneSkeleton } from './vendor/three/examples/jsm/utils/SkeletonUtils.js';
import { GLTFLoader } from './vendor/three/examples/jsm/loaders/GLTFLoader.js';

const canvas = document.getElementById('c3d');
const isMobile = Math.min(window.innerWidth, window.innerHeight) < 520;

/* ---------------- المشهد ---------------- */
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.75 : 2));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog('#cfd9df', 70, 165);
{
  const c = document.createElement('canvas');
  c.width = 8; c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#5f8fbf');
  grad.addColorStop(0.45, '#9dc0dc');
  grad.addColorStop(0.72, '#d8e2e6');
  grad.addColorStop(1, '#e8dcc4');
  g.fillStyle = grad; g.fillRect(0, 0, 8, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(190, 20, 14),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, depthWrite: false, fog: false })
  );
  scene.add(sky);
}

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.5, 260);
const camState = { x: 7, y: 13.5, z: 21, lookZ: -4, shake: 0 };

const hemi = new THREE.HemisphereLight('#e6f0f8', '#a08a63', 0.95);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff2d6', 1.35);
sun.position.set(-28, 46, 34);
sun.castShadow = true;
sun.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
const sc = sun.shadow.camera;
sc.left = -42; sc.right = 42; sc.top = 42; sc.bottom = -42; sc.near = 1; sc.far = 160;
sun.shadow.bias = -0.0012;
scene.add(sun);
scene.add(new THREE.AmbientLight('#93a7b8', 0.35));

/* ---------------- الأرض ---------------- */
const groundGeo = new THREE.PlaneGeometry(120, 190, 48, 72);
{
  const p = groundGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    const h = Math.sin(x * 0.12) * 0.22 + Math.cos(y * 0.09) * 0.28 + (Math.random() - 0.5) * 0.1;
    p.setZ(i, h);
  }
  groundGeo.computeVertexNormals();
}
{
  const pos = groundGeo.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const cA = new THREE.Color('#d0ac68'), cB = new THREE.Color('#b8944f'), cC = new THREE.Color('#e0c184');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const n = Math.sin(x * 0.31) * Math.cos(y * 0.27) * 0.5 + 0.5;
    const m = Math.random() * 0.35;
    const c = cA.clone().lerp(n > 0.5 ? cB : cC, 0.25 + m);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  groundGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
}
const groundMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// خطوط توجيه خفيفة على الأرض (مسارات التقدم)
{
  const lineMat = new THREE.MeshBasicMaterial({ color: '#a98f60', transparent: true, opacity: 0.35 });
  for (const x of [-7, 0, 7]) {
    const g = new THREE.PlaneGeometry(0.18, 60);
    const m = new THREE.Mesh(g, lineMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.03, 0);
    scene.add(m);
  }
}

/* ---------------- مواد مساعدة ---------------- */
const MAT = {};
function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!MAT[key]) MAT[key] = new THREE.MeshLambertMaterial({ color, flatShading: true, ...opts });
  return MAT[key];
}
function box(w, h, d, color) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

/* ---------------- البيئة: خيام، أسوار، أعلام، نخيل ---------------- */
const ENV = new THREE.Group();
scene.add(ENV);

function tent(color, cloth) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ConeGeometry(2.6, 3.2, 6), mat(cloth));
  body.position.y = 1.6; body.castShadow = true; body.receiveShadow = true;
  g.add(body);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 4.2, 5), mat(color));
  pole.position.y = 2.1; g.add(pole);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.9), mat(color, { side: THREE.DoubleSide }));
  flag.position.set(0.75, 3.7, 0); flag.castShadow = true;
  g.add(flag);
  g.userData.flag = flag;
  return g;
}

function flagPole(color, h = 6) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, h, 6), mat('#6b5334'));
  pole.position.y = h / 2; pole.castShadow = true; g.add(pole);
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3, 6, 3), mat(color, { side: THREE.DoubleSide }));
  cloth.position.set(1.1, h - 0.8, 0); cloth.castShadow = true;
  g.add(cloth);
  g.userData.flag = cloth;
  return g;
}

function palm(x, z, s = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 4.4, 6), mat('#8a6a44'));
  trunk.position.y = 2.2; trunk.castShadow = true; g.add(trunk);
  for (let i = 0; i < 6; i++) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.4, 4), mat('#5e7f45'));
    leaf.position.set(0, 4.4, 0);
    leaf.rotation.z = Math.PI / 2.4;
    leaf.rotation.y = (i / 6) * Math.PI * 2;
    leaf.translateY(1.1);
    leaf.castShadow = true;
    g.add(leaf);
  }
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  return g;
}

function rock(x, z, s = 1) {
  const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6, 0), mat('#9c8f7a'));
  m.position.set(x, 0.25 * s, z);
  m.scale.set(s, s * 0.7, s);
  m.rotation.set(Math.random(), Math.random(), Math.random());
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

function wallSegment(len, h, color) {
  const g = new THREE.Group();
  const body = box(len, h, 1.1, color);
  body.position.y = h / 2;
  g.add(body);
  const merlonW = 0.9, gap = 0.7;
  const n = Math.floor(len / (merlonW + gap));
  for (let i = 0; i < n; i++) {
    const m = box(merlonW, 0.7, 1.1, color);
    m.position.set(-len / 2 + 0.45 + i * (merlonW + gap), h + 0.35, 0);
    g.add(m);
  }
  return g;
}

// معسكر الحليف (قريب من الكاميرا، z موجب)
{
  const camp = new THREE.Group();
  const t1 = tent('#2f8f6b', '#e6dcc2'); t1.position.set(-10, 0, 30); camp.add(t1);
  const t2 = tent('#2f8f6b', '#dcd2b6'); t2.position.set(0, 0, 33); t2.scale.setScalar(1.15); camp.add(t2);
  const t3 = tent('#2f8f6b', '#e6dcc2'); t3.position.set(10, 0, 30); camp.add(t3);
  const f1 = flagPole('#2f8f6b', 7); f1.position.set(-16, 0, 29); camp.add(f1);
  const f2 = flagPole('#d3aa52', 6.4); f2.position.set(16, 0, 29); camp.add(f2);
  ENV.add(camp);
  ENV.userData.allyFlags = [t1, t2, t3, f1, f2];
}

// معسكر العدو (بعيد، z سالب)
{
  const camp = new THREE.Group();
  const t1 = tent('#8f3b45', '#a08a76'); t1.position.set(-10, 0, -32); t1.scale.setScalar(1.1); camp.add(t1);
  const t2 = tent('#8f3b45', '#a8947e'); t2.position.set(1, 0, -35); t2.scale.setScalar(1.25); camp.add(t2);
  const t3 = tent('#8f3b45', '#a08a76'); t3.position.set(10, 0, -32); camp.add(t3);
  const f1 = flagPole('#8f3b45', 7.4); f1.position.set(-17, 0, -31); camp.add(f1);
  const f2 = flagPole('#8f3b45', 6.6); f2.position.set(17, 0, -31); camp.add(f2);
  const w = wallSegment(26, 2.4, '#8d7d63'); w.position.set(0, 0, -34); camp.add(w);
  ENV.add(camp);
  ENV.userData.foeFlags = [t1, t2, t3, f1, f2];
}

// سور قصير جانبي + نخيل + صخور
{
  const wl = wallSegment(12, 1.8, '#a2917a'); wl.position.set(-24, 0, -12); wl.rotation.y = Math.PI / 2; ENV.add(wl);
  const wr = wallSegment(12, 1.8, '#a2917a'); wr.position.set(24, 0, -12); wr.rotation.y = Math.PI / 2; ENV.add(wr);
  [[-20, 18], [20, 16], [-22, -22], [22, -26], [-26, 2], [26, 0]].forEach(([x, z], i) => ENV.add(palm(x, z, 0.9 + (i % 3) * 0.12)));
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, r = 18 + Math.random() * 26;
    ENV.add(rock(Math.cos(a) * r * 0.9, Math.sin(a) * r, 0.5 + Math.random() * 1.2));
  }
}

/* ---------------- غبار ---------------- */
const DUST_N = isMobile ? 90 : 180;
const dustGeo = new THREE.BufferGeometry();
const dustPos = new Float32Array(DUST_N * 3);
const dustVel = new Float32Array(DUST_N * 3);
for (let i = 0; i < DUST_N; i++) {
  dustPos[i * 3] = (Math.random() - 0.5) * 40;
  dustPos[i * 3 + 1] = Math.random() * 3;
  dustPos[i * 3 + 2] = (Math.random() - 0.5) * 50;
  dustVel[i * 3] = (Math.random() - 0.5) * 0.35;
  dustVel[i * 3 + 1] = 0.08 + Math.random() * 0.16;
  dustVel[i * 3 + 2] = (Math.random() - 0.5) * 0.35;
}
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#e3d3b4', size: 0.2, transparent: true, opacity: 0.3, depthWrite: false }));
scene.add(dust);

/* ---------------- الوحدات ---------------- */
const UNITS = {
  militia: { label: 'مشاة', cost: 2, hp: 70, dmg: 22, range: 1.5, speed: 2.6, cd: 0.7, weapon: 'sword' },
  spear:   { label: 'رماحين', cost: 3, hp: 95, dmg: 28, range: 2.1, speed: 2.2, cd: 0.85, weapon: 'spear' },
  archer:  { label: 'رماة', cost: 4, hp: 58, dmg: 20, range: 15, speed: 2.0, cd: 1.4, weapon: 'bow', ranged: true },
  cavalry: { label: 'فرسان', cost: 5, hp: 130, dmg: 38, range: 1.9, speed: 4.6, cd: 0.85, weapon: 'lance', horse: true }
};
const FOES = {
  raider:  { label: 'غزاة', hp: 66, dmg: 19, range: 1.5, speed: 2.5, cd: 0.75, weapon: 'sword' },
  brute:   { label: 'أشدّاء', hp: 150, dmg: 32, range: 1.7, speed: 1.8, cd: 1.0, weapon: 'axe', scale: 1.18 },
  skirm:   { label: 'رماة', hp: 58, dmg: 18, range: 14, speed: 2.1, cd: 1.5, weapon: 'bow', ranged: true },
  rider:   { label: 'فرسان', hp: 115, dmg: 32, range: 1.9, speed: 4.3, cd: 0.9, weapon: 'lance', horse: true },
  captain: { label: 'قائد', hp: 320, dmg: 42, range: 2.1, speed: 2.2, cd: 0.95, weapon: 'sword', scale: 1.35, boss: true }
};

const ALLY_COLORS = { tunic: '#e8e2d2', armor: '#d9c9a3', trim: '#2f8f6b', skin: '#b9845b', metal: '#cfd6da', helm: '#b9b2a6' };
const FOE_COLORS = { tunic: '#8a3b3f', armor: '#6d3236', trim: '#3d2326', skin: '#a8734f', metal: '#b9b2a6', helm: '#7d6a5e' };

function buildHorse() {
  const g = new THREE.Group();
  const bodyH = box(0.6, 0.68, 1.7, '#6b4a34');
  bodyH.position.y = 1.0; g.add(bodyH);
  const neckH = box(0.34, 0.6, 0.4, '#6b4a34');
  neckH.position.set(0, 1.42, -0.75); neckH.rotation.x = -0.4; g.add(neckH);
  const headH = box(0.3, 0.3, 0.6, '#5d4030');
  headH.position.set(0, 1.62, -1.05); g.add(headH);
  const legs = [];
  [[-0.22, 0.62], [0.22, 0.62], [-0.22, -0.62], [0.22, -0.62]].forEach(([x, z]) => {
    const l = limb(0.14, 0.95, 0.16, '#5d4030', x, 0.95, z);
    g.add(l); legs.push(l);
  });
  const tail = box(0.1, 0.5, 0.1, '#3f2b20');
  tail.position.set(0, 1.2, 0.9); g.add(tail);
  g.userData.legs = legs;
  return g;
}

function limb(w, h, d, color, px, py, pz, opt = {}) {
  const pivot = new THREE.Group();
  const geo = new THREE.CylinderGeometry(w * 0.5, (w * 0.5) * (opt.taper || 0.82), h, opt.seg || 7);
  const m = new THREE.Mesh(geo, mat(color));
  m.castShadow = true;
  m.position.y = -h / 2;
  pivot.add(m);
  if (opt.boot) {
    const boot = box(w * 1.15, 0.18, d * 1.9, opt.boot);
    boot.position.set(0, -h + 0.06, d * 0.35);
    pivot.add(boot);
  }
  if (opt.hand) {
    const hand = new THREE.Mesh(new THREE.SphereGeometry(w * 0.62, 7, 6), mat(opt.hand));
    hand.position.y = -h - 0.02;
    hand.castShadow = true;
    pivot.add(hand);
  }
  pivot.position.set(px, py, pz);
  return pivot;
}

function buildSoldier(cfg, colors, scale = 1) {
  const g = new THREE.Group();
  const parts = {};

  const hips = new THREE.Group();
  hips.position.y = 0.92;
  g.add(hips);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.8, 7), mat(colors.armor));
  torso.castShadow = true;
  torso.scale.z = 0.72;
  torso.position.y = 0.42;
  hips.add(torso);
  for (const sx of [-1, 1]) {
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), mat(colors.metal));
    pad.position.set(sx * 0.3, 0.72, 0);
    pad.scale.set(1, 0.8, 1);
    pad.castShadow = true;
    hips.add(pad);
  }
  const belt = box(0.66, 0.12, 0.4, colors.trim);
  belt.position.y = 0.06;
  hips.add(belt);
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.42, 7), mat(colors.tunic));
  skirt.castShadow = true;
  skirt.scale.z = 0.8;
  skirt.position.y = -0.12;
  hips.add(skirt);

  const neck = box(0.16, 0.1, 0.16, colors.skin);
  neck.position.y = 0.86;
  hips.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.165, 10, 8), mat(colors.skin));
  head.position.y = 1.03; head.castShadow = true;
  hips.add(head);
  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.185, 10, 6, 0, Math.PI * 2, 0, Math.PI / 1.7), mat(colors.helm));
  helm.position.y = 1.05; helm.castShadow = true;
  hips.add(helm);
  const nose = box(0.07, 0.14, 0.08, colors.metal);
  nose.position.set(0, 1.0, 0.2);
  hips.add(nose);

  parts.legL = limb(0.24, 0.92, 0.24, colors.tunic, -0.15, 0, 0, { boot: '#4a3a2a' });
  parts.legR = limb(0.24, 0.92, 0.24, colors.tunic, 0.15, 0, 0, { boot: '#4a3a2a' });
  hips.add(parts.legL, parts.legR);

  parts.armL = limb(0.18, 0.68, 0.18, colors.armor, -0.34, 0.72, 0, { hand: colors.skin });
  parts.armR = limb(0.18, 0.68, 0.18, colors.armor, 0.34, 0.72, 0, { hand: colors.skin });
  hips.add(parts.armL, parts.armR);

  // سلاح في اليد اليمنى
  const wType = cfg.weapon;
  const weapon = new THREE.Group();
  if (wType === 'spear') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.5, 5), mat('#8a6a44'));
    shaft.position.y = 0.2; shaft.castShadow = true; weapon.add(shaft);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.34, 5), mat('#cfd6da'));
    tip.position.y = 1.55; weapon.add(tip);
  } else if (wType === 'bow') {
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 5, 10, Math.PI * 1.15), mat('#8a6a44'));
    bow.rotation.z = Math.PI / 2; weapon.add(bow);
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.8, 3), mat('#efe7d2'));
    str.position.x = -0.18; weapon.add(str);
  } else if (wType === 'axe') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 5), mat('#7a5a3a'));
    shaft.position.y = 0.35; weapon.add(shaft);
    const head2 = box(0.5, 0.4, 0.1, '#cfd6da');
    head2.position.set(0.2, 0.95, 0);
    weapon.add(head2);
  } else if (wType === 'lance') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.2, 5), mat('#8a6a44'));
    shaft.rotation.x = Math.PI / 2.6; shaft.position.set(0, 0.5, 0.7); shaft.castShadow = true;
    weapon.add(shaft);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.4, 5), mat('#cfd6da'));
    tip.rotation.x = Math.PI / 2.6; tip.position.set(0, 1.15, 1.55);
    weapon.add(tip);
  } else {
    const blade = box(0.07, 0.9, 0.16, '#cfd6da');
    blade.position.y = 0.42; weapon.add(blade);
    const hilt = box(0.12, 0.16, 0.12, '#6b5334');
    weapon.add(hilt);
  }
  weapon.position.set(0, -0.62, 0.06);
  parts.armR.add(weapon);
  parts.weapon = weapon;

  // درع في الشمال
  const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 10), mat(colors.trim));
  shield.rotation.x = Math.PI / 2;
  shield.position.set(0, -0.45, 0.12);
  shield.castShadow = true;
  parts.armL.add(shield);
  parts.shield = shield;

  if (cfg.horse) {
    const horse = new THREE.Group();
    const bodyH = box(0.6, 0.68, 1.7, '#6b4a34');
    bodyH.position.y = 1.0; horse.add(bodyH);
    const neckH = box(0.34, 0.6, 0.4, '#6b4a34');
    neckH.position.set(0, 1.42, -0.75); neckH.rotation.x = -0.4; horse.add(neckH);
    const headH = box(0.3, 0.3, 0.6, '#5d4030');
    headH.position.set(0, 1.62, -1.05); horse.add(headH);
    const legs = [];
    [[-0.22, 0.62], [0.22, 0.62], [-0.22, -0.62], [0.22, -0.62]].forEach(([x, z]) => {
      const l = limb(0.14, 0.95, 0.16, '#5d4030', x, 0.95, z);
      horse.add(l); legs.push(l);
    });
    const tail = box(0.1, 0.5, 0.1, '#3f2b20');
    tail.position.set(0, 1.2, 0.9); horse.add(tail);
    g.add(horse);
    parts.horseLegs = legs;
    hips.position.y = 1.55;
  }

  if (cfg.boss) {
    const cape = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.2), mat(colors.trim, { side: THREE.DoubleSide }));
    cape.position.set(0, 0.25, 0.24);
    cape.rotation.x = 0.12;
    cape.castShadow = true;
    hips.add(cape);
    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.42, 6), mat('#c9a24a'));
    plume.position.set(0, 1.28, 0);
    hips.add(plume);
  }
  g.scale.setScalar(scale * 1.12);
  g.userData.parts = parts;
  return g;
}

/* ---------------- موديلات مجسّمة CC0 (Quaternius) ---------------- */
const MODEL_FILES = {
  knight: 'Knight_Male', soldier: 'Soldier_Male', elf: 'Elf',
  pirate: 'Pirate_Male', viking: 'Viking_Male'
};
const MODEL_BY_TYPE = {
  ally: { militia: 'knight', spear: 'soldier', archer: 'elf', cavalry: 'knight' },
  foe: { raider: 'pirate', brute: 'viking', skirm: 'elf', rider: 'pirate', captain: 'viking' }
};
// ألوان الجيشين: نفس الموديلات بلوحة ألوان مختلفة لكل جيش
const PALETTE = {
  ally: { skin: '#c08a5e', face: '#c08a5e', armor: '#d9c48a', armorDark: '#b49a63', cloth: '#efe7d2',
          clothLight: '#f6efdd', trim: '#2f8f6b', accent: '#d3aa52', leather: '#6b4a34', hair: '#2f2118', dark: '#2b2b2b' },
  foe: { skin: '#a8734f', face: '#a8734f', armor: '#6d3236', armorDark: '#4a2024', cloth: '#8a3b3f',
         clothLight: '#9c4b50', trim: '#3a2124', accent: '#c9a24a', leather: '#4a3126', hair: '#241812', dark: '#1f1a18' }
};
const MAT_ROLE = {
  Skin: 'skin', Face: 'face', Armor: 'armor', Armor_Dark: 'armorDark', Main: 'armor', Clothes: 'cloth',
  Light: 'clothLight', Pants: 'armorDark', Beige: 'clothLight', Brown: 'leather', Detail: 'trim',
  Belt: 'leather', Gold: 'accent', Hat: 'cloth', Hair: 'hair', Black: 'dark', Red: 'trim'
};
const MODELS = {};

let HORSE = null;

function loadModels(onProgress) {
  const loader = new FBXLoader();
  const keys = Object.keys(MODEL_FILES);
  let done = 0;
  const horsePromise = new GLTFLoader().loadAsync('./assets/models/Horse.glb')
    .then(g => {
      let meshBox = null;
      g.scene.updateMatrixWorld(true);
      g.scene.traverse(o => {
        if (o.isMesh && !meshBox) {
          o.geometry.computeBoundingBox();
          const bb = o.geometry.boundingBox.clone();
          bb.applyMatrix4(o.matrixWorld);
          meshBox = bb;
        }
      });
      const box = meshBox || new THREE.Box3().setFromObject(g.scene);
      HORSE = { scene: g.scene, clips: g.animations || [], height: Math.max(0.01, box.max.y - box.min.y), minY: box.min.y };
      window.__horseDebug = { h: box.max.y - box.min.y, minY: box.min.y, maxY: box.max.y };
    })
    .catch(e => console.warn('horse failed', e));
  return Promise.all([horsePromise, ...keys.map(k => loader.loadAsync('./assets/models/' + MODEL_FILES[k] + '.fbx')
    .then(obj => {
      const box = new THREE.Box3().setFromObject(obj);
      MODELS[k] = { scene: obj, clips: obj.animations || [], height: Math.max(0.01, box.max.y - box.min.y), minY: box.min.y };
      done++; if (onProgress) onProgress(done / keys.length);
    })
    .catch(err => { console.warn('model failed', k, err); done++; if (onProgress) onProgress(done / keys.length); })
  )]);
}

function makeHorseRig() {
  if (!HORSE) return null;
  const root = cloneSkeleton(HORSE.scene);
  const s = 1.75 / HORSE.height;
  root.scale.setScalar(s);
  root.position.y = -HORSE.minY * s;
  root.traverse(o => {
    if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; }
  });
  const mixer = new THREE.AnimationMixer(root);
  const actions = {};
  for (const c of HORSE.clips) {
    const key = c.name.toLowerCase();
    const a = mixer.clipAction(c);
    if (key === 'idle') actions.idle = a;
    else if (key === 'walk') actions.walk = a;
    else if (key === 'attack') actions.attack = a;
    else if (key === 'dead') actions.dead = a;
  }
  return { root, mixer, actions, state: null };
}

function makeRig(side, type, cfg) {
  const key = (MODEL_BY_TYPE[side] || {})[type];
  const src = key && MODELS[key];
  if (!src) return null;
  const root = cloneSkeleton(src.scene);
  const targetH = 2.35 * (cfg.scale || 1);
  const s = targetH / src.height;
  root.scale.setScalar(s);
  root.position.y = -src.minY * s;
  const pal = PALETTE[side] || PALETTE.ally;
  const dim = cfg.boss ? 0.82 : 1;
  root.traverse(o => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      o.frustumCulled = false;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      const recolored = mats.map(m => {
        const role = MAT_ROLE[m.name] || 'cloth';
        const col = new THREE.Color(pal[role] || '#cccccc');
        if (dim !== 1) col.multiplyScalar(dim);
        return new THREE.MeshLambertMaterial({ color: col, flatShading: true });
      });
      o.material = Array.isArray(o.material) ? recolored : recolored[0];
    }
  });
  root.traverse(o => {
    if (o.isBone && /head/i.test(o.name) && !/headwear|headgear/i.test(o.name)) {
      o.scale.multiplyScalar(0.8);
    }
  });
  const mixer = new THREE.AnimationMixer(root);
  const actions = {};
  const find = (n) => src.clips.find(c => c.name.toLowerCase().includes(n));
  const add = (slot, clipName, opts = {}) => {
    const clip = find(clipName);
    if (!clip) return;
    const a = mixer.clipAction(clip);
    if (opts.once) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
    actions[slot] = a;
  };
  add('idle', 'idle');
  add('walk', 'walk');
  add('attack', 'punch');
  add('shoot', 'shoot');
  add('hit', 'recievehit', { once: true });
  add('death', 'defeat', { once: true });
  return { root, mixer, actions };
}

/* ---------------- حالة المعركة ---------------- */
const state = {
  running: false,
  over: false,
  energy: 4,
  maxEnergy: 10,
  wave: 0,
  waveTotal: 3,
  allyCampHp: 100,
  foeHp: 100,
  kills: 0,
  lost: 0,
  selected: 'militia',
  units: [],
  arrows: [],
  spawnQueue: [],
  time: 0
};

const WAVES = [
  [['raider', 5], ['skirm', 1]],
  [['raider', 5], ['brute', 2], ['skirm', 1]],
  [['raider', 4], ['brute', 2], ['rider', 2], ['captain', 1]]
];

const field = new THREE.Group();
scene.add(field);

function sideColor(side, cfg) {
  return side === 'ally' ? ALLY_COLORS : FOE_COLORS;
}

function spawnUnit(side, type, x, z) {
  const cfg = side === 'ally' ? UNITS[type] : FOES[type];
  const mesh = new THREE.Group();
  const rig = makeRig(side, type, cfg);
  let horse = null;
  if (rig) {
    if (cfg.horse) {
      horse = makeHorseRig();
      if (horse) {
        mesh.add(horse.root);
        rig.root.position.y += 1.12;
        rig.root.position.z = 0.05;
      } else {
        horse = buildHorse();
        mesh.add(horse);
        rig.root.position.y += 1.02;
      }
    }
    mesh.add(rig.root);
  } else {
    const fallback = buildSoldier(cfg, sideColor(side, cfg), cfg.scale || 1);
    mesh.add(fallback);
    if (cfg.horse) { horse = buildHorse(); mesh.add(horse); fallback.position.y = 1.02; }
  }
  mesh.position.set(x, 0, z);
  // العدو بيبص ناحية الحليف (z موجب) والحليف بيبص ناحية العدو (z سالب)
  mesh.rotation.y = side === 'ally' ? Math.PI : 0;
  field.add(mesh);
  const u = {
    side, type, cfg, mesh, rig, horse, animState: null,
    hp: cfg.hp, maxHp: cfg.hp,
    x, z, speed: cfg.speed, dmg: cfg.dmg, range: cfg.range, cd: cfg.cd,
    cooldown: Math.random() * 0.4,
    phase: Math.random() * 6.28,
    walkSpeed: 0,
    attack: 0,
    dead: false,
    deadT: 0,
    hitFlash: 0,
    knock: new THREE.Vector3(),
    target: null,
    retarget: 0,
    offX: (Math.random() - 0.5) * 3.2,
    lane: x
  };
  state.units.push(u);
  return u;
}

function alive(side) {
  return state.units.filter(u => !u.dead && (!side || u.side === side));
}

/* ---------------- سهام ---------------- */
const arrowGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.75, 4);
arrowGeo.rotateX(Math.PI / 2);
const arrowMat = mat('#4a3a28');

function shootArrow(from, to, dmg, side) {
  const mesh = new THREE.Mesh(arrowGeo, arrowMat);
  mesh.castShadow = false;
  scene.add(mesh);
  const dist = from.distanceTo(to);
  state.arrows.push({ mesh, from: from.clone(), to: to.clone(), t: 0, dur: Math.max(0.35, dist / 22), dmg, side, arc: 1.2 + dist * 0.09 });
}

function updateArrows(dt) {
  for (let i = state.arrows.length - 1; i >= 0; i--) {
    const a = state.arrows[i];
    a.t += dt / a.dur;
    if (a.t >= 1) {
      scene.remove(a.mesh);
      state.arrows.splice(i, 1);
      // ضرر في منطقة صغيرة حوالين نقطة الوصول
      const hitR = 1.4;
      for (const u of state.units) {
        if (u.dead || u.side === a.side) continue;
        const d = Math.hypot(u.x - a.to.x, u.z - a.to.z);
        if (d < hitR) { damage(u, a.dmg, a.side); break; }
      }
      continue;
    }
    const p = a.mesh.position;
    p.lerpVectors(a.from, a.to, a.t);
    p.y += Math.sin(a.t * Math.PI) * a.arc;
    a.mesh.lookAt(a.to.x, a.to.y, a.to.z);
  }
}

/* ---------------- نفخة غبار عند الضربة ---------------- */
const puffGeo = new THREE.SphereGeometry(0.22, 6, 5);
const puffs = [];
function puff(x, z) {
  const m = new THREE.Mesh(puffGeo, mat('#d9c9a8', { transparent: true, opacity: 0.55 }));
  m.position.set(x, 0.9, z);
  scene.add(m);
  puffs.push({ m, t: 0 });
}
function updatePuffs(dt) {
  for (let i = puffs.length - 1; i >= 0; i--) {
    const p = puffs[i];
    p.t += dt;
    p.m.scale.setScalar(1 + p.t * 2.6);
    p.m.material.opacity = Math.max(0, 0.5 - p.t * 1.2);
    p.m.position.y += dt * 0.5;
    if (p.t > 0.45) { scene.remove(p.m); puffs.splice(i, 1); }
  }
}

/* ---------------- ضرر وموت ---------------- */
function damage(u, dmg, fromSide) {
  if (u.dead) return;
  u.hp -= dmg;
  u.hitFlash = 0.16;
  puff(u.x, u.z);
  const dir = fromSide === 'ally' ? 1 : -1;
  u.knock.z += dir * 0.5;
  if (u.hp <= 0) die(u);
}

function die(u) {
  u.dead = true;
  u.deadT = 0;
  if (u.rig) { playState(u, 'death'); }
  u.deathDir = Math.random() > 0.5 ? 1 : -1;
  const wp = u.mesh.userData.parts && u.mesh.userData.parts.weapon;
  if (wp) wp.visible = Math.random() > 0.4;
  if (u.side === 'foe') state.kills++; else state.lost++;
  updateHud();
}

/* ---------------- حركة وأنيميشن ---------------- */
function playState(u, want) {
  const a = u.rig && u.rig.actions;
  if (!a || !a[want] || u.animState === want) return;
  const prev = u.animState ? a[u.animState] : null;
  const next = a[want];
  next.reset();
  next.setEffectiveWeight(1);
  next.fadeIn(0.16).play();
  if (prev && prev !== next) prev.fadeOut(0.16);
  u.animState = want;
}

function animateUnit(u, dt) {
  if (u.rig) {
    if (u.dead) {
      u.deadT += dt;
      playState(u, 'death');
      u.rig.mixer.update(dt);
      if (u.deadT > 2.6) u.mesh.position.y = -Math.max(0, u.deadT - 2.6) * 0.5;
      if (u.deadT > 4.2) u.gone = true;
      return;
    }
    const walking = u.walkSpeed > 0.05;
    playState(u, u.attack > 0 ? (u.cfg.ranged ? 'shoot' : 'attack') : (walking ? 'walk' : 'idle'));
    if (u.rig.actions.walk) u.rig.actions.walk.timeScale = Math.max(0.7, Math.min(1.9, u.walkSpeed / 2.2));
    u.rig.mixer.update(dt);
    if (u.attack > 0) u.attack = Math.max(0, u.attack - dt / 0.5);
    if (u.horse && u.horse.mixer) {
      const want = walking ? 'walk' : 'idle';
      if (u.horse.state !== want && u.horse.actions[want]) {
        const prev = u.horse.actions[u.horse.state];
        u.horse.actions[want].reset().fadeIn(0.18).play();
        if (prev) prev.fadeOut(0.18);
        u.horse.state = want;
      }
      u.horse.mixer.update(dt);
    } else if (u.horse && u.horse.userData.legs) {
      const hs = Math.sin(state.time * 12 + u.phase) * (walking ? 0.7 : 0.05);
      const legs = u.horse.userData.legs;
      legs[0].rotation.x = hs; legs[1].rotation.x = -hs;
      legs[2].rotation.x = -hs; legs[3].rotation.x = hs;
    }
    u.mesh.position.x += (u.x - u.mesh.position.x) * Math.min(1, dt * 12);
    u.mesh.position.z = u.z;
    return;
  }

  const parts = u.mesh.userData.parts;
  if (u.dead) {
    u.deadT += dt;
    const t = Math.min(1, u.deadT / 0.7);
    const dir = u.deathDir || 1;
    u.mesh.rotation.z = dir * t * Math.PI / 2;
    u.mesh.position.y = -Math.max(0, u.deadT - 1.4) * 0.55;
    if (u.deadT > 3.2) {
      field.remove(u.mesh);
      u.gone = true;
    }
    return;
  }

  const walking = u.walkSpeed > 0.05;
  if (walking) {
    u.phase += dt * (u.cfg.horse ? 7 : 5.4) * (0.7 + u.speed * 0.14);
  }
  const swing = Math.sin(u.phase) * (walking ? (u.cfg.horse ? 0.75 : 0.6) : 0.06);
  parts.legL.rotation.x = swing;
  parts.legR.rotation.x = -swing;
  parts.armL.rotation.x = -swing * 0.6;

  if (u.cfg.horse && parts.horseLegs) {
    const hs = Math.sin(u.phase * 1.1) * (walking ? 0.7 : 0.05);
    parts.horseLegs[0].rotation.x = hs;
    parts.horseLegs[1].rotation.x = -hs;
    parts.horseLegs[2].rotation.x = -hs;
    parts.horseLegs[3].rotation.x = hs;
  }

  // هجوم
  if (u.attack > 0) {
    u.attack = Math.max(0, u.attack - dt / 0.45);
    const p = 1 - u.attack; // 0..1
    const sw = Math.sin(p * Math.PI);
    if (u.cfg.weapon === 'spear' || u.cfg.weapon === 'lance') {
      parts.armR.rotation.x = -1.5 * sw;
      parts.armR.rotation.z = 0.2 * sw;
    } else if (u.cfg.weapon === 'bow') {
      parts.armR.rotation.x = -1.1 * sw;
      parts.armL.rotation.x = -1.1 * sw;
    } else {
      parts.armR.rotation.x = -2.2 * sw;
      parts.armR.rotation.z = -0.5 * sw;
    }
  } else {
    parts.armR.rotation.x += (-0.15 - parts.armR.rotation.x) * Math.min(1, dt * 10);
    parts.armR.rotation.z += (0 - parts.armR.rotation.z) * Math.min(1, dt * 10);
  }

  // ارتداد عند الإصابة
  if (u.hitFlash > 0) {
    u.hitFlash -= dt;
    const f = Math.max(0, u.hitFlash / 0.16);
    u.mesh.position.x = u.x + Math.sin(f * 20) * 0.05;
  } else {
    u.mesh.position.x += (u.x - u.mesh.position.x) * Math.min(1, dt * 14);
  }
  u.mesh.position.z = u.z;
  u.mesh.position.y = walking ? Math.abs(Math.sin(u.phase * 2)) * 0.03 : 0;
}

/* ---------------- الذكاء: اقترب واقتل ---------------- */
function updateCombat(dt) {
  for (const u of state.units) {
    if (u.dead) continue;
    u.cooldown -= dt;
    u.retarget -= dt;
    if (u.retarget <= 0 || !u.target || u.target.dead) {
      u.retarget = 0.35 + Math.random() * 0.2;
      let best = null, bestD = 1e9;
      for (const e of state.units) {
        if (e.dead || e.side === u.side) continue;
        const d = Math.hypot(e.x - u.x, e.z - u.z);
        if (d < bestD) { bestD = d; best = e; }
      }
      u.target = best;
    }

    const tgt = u.target;
    const dz = tgt ? tgt.z - u.z : 0;
    const dx = tgt ? tgt.x - u.x : 0;
    const dist = Math.hypot(dx, dz);

    // اتجاه الحركة
    let moveX = 0, moveZ = 0;
    if (tgt && dist > u.range) {
      const aimX = tgt.x + u.offX;
      const adx = aimX - u.x;
      const adz = tgt.z - u.z;
      const ad = Math.hypot(adx, adz) || 1;
      moveX = (adx / ad) * u.speed;
      moveZ = (adz / ad) * u.speed;
    } else if (!tgt) {
      moveZ = (u.side === 'ally' ? -1 : 1) * u.speed * 0.6;
    }

    // تباعد بسيط بين الوحدات
    for (const o of state.units) {
      if (o === u || o.dead) continue;
      const ox = u.x - o.x, oz = u.z - o.z;
      const d2 = Math.hypot(ox, oz);
      const minD = u.cfg.horse ? 2.8 : 2.3;
      if (d2 > 0.001 && d2 < minD) {
        const push = (minD - d2) / minD;
        moveX += (ox / d2) * push * u.speed * 1.6;
        moveZ += (oz / d2) * push * u.speed * 1.6;
      }
    }

    u.x += moveX * dt;
    u.z += moveZ * dt;
    u.walkSpeed = Math.hypot(moveX, moveZ);

    // حدود الميدان
    u.x = THREE.MathUtils.clamp(u.x, -15, 15);
    u.z = THREE.MathUtils.clamp(u.z, -26, 22);
    if (u.mesh.rotation.y !== (u.side === 'ally' ? Math.PI : 0)) {
      // الحليف بيتحرك ناحية -z فبيبص لقدام
    }

    // هجوم
    if (tgt && dist <= u.range + 0.2 && u.cooldown <= 0) {
      u.cooldown = u.cd;
      u.attack = 1;
      if (u.cfg.ranged) {
        const from = new THREE.Vector3(u.x, 1.5, u.z);
        const to = new THREE.Vector3(tgt.x, 1.1, tgt.z);
        shootArrow(from, to, u.dmg, u.side);
      } else {
        // الضربة بتقع في نص الأنيميشن
        const tt = tgt;
        setTimeout(() => { if (!tt.dead && Math.hypot(tt.x - u.x, tt.z - u.z) < u.range + 1.2) damage(tt, u.dmg, u.side); }, 170);
      }
    }

    // عدوك وصل معسكرنا
    if (u.side === 'foe' && u.z > 21 && !state.over) {
      state.allyCampHp = Math.max(0, state.allyCampHp - u.dmg * 0.5 * dt);
      updateHud();
    }
  }

  state.units = state.units.filter(u => !u.gone);
}

/* ---------------- الموجات ---------------- */
function startWave(n) {
  state.wave = n;
  const list = WAVES[n - 1] || [];
  let delay = 0;
  for (const [type, count] of list) {
    for (let i = 0; i < count; i++) {
      const x = -8 + Math.random() * 16;
      state.spawnQueue.push({ t: delay, type, x, z: -12 - Math.random() * 3 });
      delay += 0.55 + Math.random() * 0.4;
    }
  }
  updateHud();
}

function updateWaves(dt) {
  for (let i = state.spawnQueue.length - 1; i >= 0; i--) {
    const s = state.spawnQueue[i];
    s.t -= dt;
    if (s.t <= 0) {
      spawnUnit('foe', s.type, s.x, s.z);
      state.spawnQueue.splice(i, 1);
    }
  }
  const foes = alive('foe').length;
  if (!state.over && foes === 0 && state.spawnQueue.length === 0) {
    if (state.wave < state.waveTotal) {
      startWave(state.wave + 1);
    } else if (!state.over) {
      endBattle(true);
    }
  }
  if (!state.over && state.allyCampHp <= 0) endBattle(false);
  state.foeHp = Math.max(0, (foes / 8) * 100);
}

/* ---------------- الواجهة ---------------- */
const hud = {
  wave: document.getElementById('b3-wave'),
  ally: document.getElementById('b3-ally'),
  foe: document.getElementById('b3-foe'),
  energy: document.getElementById('b3-energy'),
  energyN: document.getElementById('b3-energy-n'),
  cards: document.getElementById('b3-cards'),
  hint: document.getElementById('b3-hint')
};

function buildCards() {
  hud.cards.innerHTML = '';
  for (const [id, cfg] of Object.entries(UNITS)) {
    const b = document.createElement('button');
    b.className = 'b3-card' + (id === state.selected ? ' sel' : '');
    b.dataset.id = id;
    b.innerHTML = `<span>${cfg.label}</span><small>${cfg.cost} طاقة</small>`;
    b.addEventListener('click', () => {
      state.selected = id;
      [...hud.cards.children].forEach(c => c.classList.toggle('sel', c.dataset.id === id));
    });
    hud.cards.appendChild(b);
  }
}

function updateHud() {
  hud.wave.textContent = `${state.wave} / ${state.waveTotal}`;
  hud.ally.style.width = state.allyCampHp + '%';
  hud.foe.style.width = state.foeHp + '%';
  hud.energy.style.width = (state.energy / state.maxEnergy) * 100 + '%';
  hud.energyN.textContent = Math.floor(state.energy);
  [...hud.cards.children].forEach(c => {
    c.classList.toggle('dis', state.energy < UNITS[c.dataset.id].cost);
  });
}

/* ---------------- النقر للتنزيل ---------------- */
const ray = new THREE.Raycaster();
const ptr = new THREE.Vector2();
let lastDeploy = 0;

function deployAt(clientX, clientY) {
  const cfg = UNITS[state.selected];
  if (state.energy < cfg.cost) {
    hud.hint.textContent = 'الطاقة مش كفاية — استنى شوية';
    hud.hint.style.opacity = 1;
    return;
  }
  ptr.x = (clientX / window.innerWidth) * 2 - 1;
  ptr.y = -(clientY / window.innerHeight) * 2 + 1;
  ray.setFromCamera(ptr, camera);
  const hit = ray.intersectObject(ground, false)[0];
  if (!hit) return;
  const x = THREE.MathUtils.clamp(hit.point.x, -13, 13);
  const z = THREE.MathUtils.clamp(hit.point.z, 1, 12);
  state.energy -= cfg.cost;
  spawnUnit('ally', state.selected, x, z);
  hud.hint.style.opacity = 0;
  updateHud();
}

canvas.addEventListener('pointerdown', e => {
  if (!state.running || state.over) return;
  deployAt(e.clientX, e.clientY);
});

/* ---------------- الكاميرا السينمائية ---------------- */
function updateCamera(dt) {
  const t = state.time;
  const fighters = state.units.filter(u => !u.dead);
  let focusZ = -4, focusX = 0;
  if (fighters.length) {
    let sz = 0, sx = 0;
    for (const u of fighters) { sz += u.z; sx += u.x; }
    focusZ = sz / fighters.length;
    focusX = sx / fighters.length;
  }
  const aspect = window.innerWidth / window.innerHeight;
  const back = aspect < 0.7 ? 18.5 : 21;
  const height = aspect < 0.7 ? 12.5 : 12;
  const side = 3.2;
  const targetX = THREE.MathUtils.clamp(focusX * 0.35, -5, 5) + side + Math.sin(t * 0.12) * 1.2;
  const targetZ = THREE.MathUtils.clamp(focusZ, -12, 8) + back;
  camState.x += (targetX - camState.x) * Math.min(1, dt * 0.9);
  camState.y += (height - camState.y) * Math.min(1, dt * 0.9);
  camState.z += (targetZ - camState.z) * Math.min(1, dt * 0.9);
  camState.lookZ += (THREE.MathUtils.clamp(focusZ, -12, 8) - camState.lookZ) * Math.min(1, dt * 1.2);
  const shake = camState.shake;
  camera.position.set(camState.x + (Math.random() - 0.5) * shake, camState.y + (Math.random() - 0.5) * shake, camState.z);
  camera.lookAt(THREE.MathUtils.clamp(focusX * 0.5, -5, 5), 1.5, camState.lookZ);
  camState.shake *= 0.9;
}

/* ---------------- الدورة ---------------- */
let last = performance.now();
let fpsAcc = 0, fpsN = 0, qualityChecked = false;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.running && !state.over) {
    state.time += dt;
    state.energy = Math.min(state.maxEnergy, state.energy + dt * 0.95);
    updateCombat(dt);
    updateWaves(dt);
    updateArrows(dt);
    updatePuffs(dt);
    updateHud();
  }

  for (const u of state.units) animateUnit(u, dt);

  // غبار
  const pos = dustGeo.attributes.position.array;
  for (let i = 0; i < DUST_N; i++) {
    pos[i * 3] += dustVel[i * 3] * dt;
    pos[i * 3 + 1] += dustVel[i * 3 + 1] * dt * 0.35;
    pos[i * 3 + 2] += dustVel[i * 3 + 2] * dt;
    if (pos[i * 3 + 1] > 4) pos[i * 3 + 1] = 0;
  }
  dustGeo.attributes.position.needsUpdate = true;

  // أعلام بتتحرك
  for (const key of ['allyFlags', 'foeFlags']) {
    for (const g of ENV.userData[key] || []) {
      const f = g.userData.flag;
      if (f) f.rotation.y = Math.sin(now * 0.0016 + g.position.x) * 0.22;
    }
  }

  updateCamera(dt);
  renderer.render(scene, camera);

  if (!qualityChecked) {
    fpsAcc += dt; fpsN++;
    if (fpsAcc > 2.5) {
      qualityChecked = true;
      const fps = fpsN / fpsAcc;
      if (fps < 38) {
        renderer.shadowMap.enabled = false;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
      }
    }
  }
  requestAnimationFrame(frame);
}

/* ---------------- تشغيل / إعادة ---------------- */
function reset() {
  for (const u of state.units) field.remove(u.mesh);
  for (const a of state.arrows) scene.remove(a.mesh);
  state.units = [];
  state.arrows = [];
  state.spawnQueue = [];
  state.energy = 4;
  state.wave = 0;
  state.allyCampHp = 100;
  state.foeHp = 100;
  state.kills = 0;
  state.lost = 0;
  state.over = false;
  state.time = 0;
  updateHud();
}

function start() {
  reset();
  state.running = true;
  spawnUnit('ally', 'militia', -3, 7);
  spawnUnit('ally', 'militia', 3, 8);
  spawnUnit('ally', 'spear', 0, 5);
  spawnUnit('ally', 'archer', -6, 4);
  document.getElementById('b3-start').classList.add('hide');
  document.getElementById('b3-end').classList.add('hide');
  startWave(1);
}

function endBattle(win) {
  state.over = true;
  const el = document.getElementById('b3-end');
  document.getElementById('b3-end-title').textContent = win ? 'انتصار' : 'انهزام';
  document.getElementById('b3-end-sub').textContent = win ? 'صدّيت الموجات التلاتة' : 'العدو وصل معسكرك';
  document.getElementById('b3-kills').textContent = state.kills;
  document.getElementById('b3-lost').textContent = state.lost;
  document.getElementById('b3-left').textContent = alive('ally').length;
  el.classList.remove('hide');
}

document.getElementById('b3-go').addEventListener('click', start);
document.getElementById('b3-again').addEventListener('click', start);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight, false);
});

buildCards();
updateHud();
requestAnimationFrame(frame);

const goBtn = document.getElementById('b3-go');
goBtn.disabled = true;
goBtn.textContent = 'جاري تحميل الجنود… 0%';
loadModels(p => { goBtn.textContent = `جاري تحميل الجنود… ${Math.round(p * 100)}%`; }).then(() => {
  goBtn.disabled = false;
  goBtn.textContent = 'ابدأ المعركة';
});

// للتجربة الآلية
window.__b3 = { state, start, spawnUnit, endBattle };
