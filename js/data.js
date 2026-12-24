/* بيانات اللعبة — حرب الأعداء: وحدات، أعداء، مراحل. كل المحتوى أصلي. */

export const APP = {
  name: 'حرب الأعداء',
  short: 'حرب الأعداء',
  tagline: 'معارك إمبراطورية',
  version: '2.0.0',
  saveKey: 'harb-al-aadaa.battle.v2'
};

export const ICONS = {
  spear: '<path d="M6 20 17.4 8.6"/><path d="M17.4 8.6 20 4l-4.6 2.6z"/><path d="M6.6 17.4 9.4 20"/>',
  sword: '<path d="M6 20 17.6 8.4"/><path d="M15 6l4 4"/><path d="M6.6 17.4 9.4 20"/>',
  bow: '<path d="M7 4c6 3 6 13 0 16"/><path d="M7 4v16"/><path d="M7 12h12"/><path d="M16 9.4 19.4 12 16 14.6"/>',
  tank: '<rect x="4" y="10" width="14" height="7" rx="2"/><path d="M18 13h3"/><circle cx="8" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/><path d="M9 10V7h4v3"/>',
  cannon: '<circle cx="9" cy="15" r="4"/><path d="M11.5 12.5 20 6"/><path d="M6 19h8"/>',
  shield: '<path d="M12 3.4 19 6v6.2c0 4.2-2.9 7.1-7 8.4-4.1-1.3-7-4.2-7-8.4V6z"/>',
  skull: '<path d="M12 3.6c3.6 0 6 2.5 6 6v2.6l-1.6 1.4v2.6H7.6v-2.6L6 12.2V9.6c0-3.5 2.4-6 6-6z"/><circle cx="9.8" cy="10.4" r="1.2"/><circle cx="14.2" cy="10.4" r="1.2"/><path d="M10.4 16.2v3.2M13.6 16.2v3.2"/>',
  crown: '<path d="M4 17.5 5.4 7l4.1 3.6L12 5.6l2.5 5 4.1-3.6L20 17.5z"/><path d="M5.6 20.4h12.8"/>',
  star: '<path d="M12 4.4l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4L4.2 10.1l5.4-.8z"/>',
  flag: '<path d="M6 3.6v17"/><path d="M6 4.6h12l-2.2 4.2L18 13H6z"/>',
  bolt: '<path d="M13.4 3 5.6 13.4h5.2L9.8 21l8.2-10.6h-5.4z"/>',
  lock: '<rect x="5" y="10.4" width="14" height="9.6" rx="2.2"/><path d="M8.4 10.4V8a3.6 3.6 0 0 1 7.2 0v2.4"/>',
  check: '<path d="M5 12.5 9.6 17 19 7.5"/>',
  play: '<path d="M7 4.6 19 12 7 19.4z"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
  back: '<path d="M9 5.5 15.5 12 9 18.5"/>',
  info: '<circle cx="12" cy="12" r="8.4"/><path d="M12 10.6v6"/><circle cx="12" cy="7.9" r="1"/>',
  trash: '<path d="M5 7h14"/><path d="M9.5 7V4.6h5V7"/><path d="M7 7l.8 12.4h8.4L17 7"/>',
  sound: '<path d="M5 10v4h3l4 3.4V6.6L8 10z"/><path d="M15.4 9.2a4 4 0 0 1 0 5.6"/><path d="M17.8 6.8a7.4 7.4 0 0 1 0 10.4"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5.5H4.5V7A3.5 3.5 0 0 0 8 10.5"/><path d="M17 5.5h2.5V7A3.5 3.5 0 0 1 16 10.5"/><path d="M12 14v3"/><path d="M9.5 17h5l1 3h-7z"/>',
  coin: '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="5.4"/><path d="M12 6.4v11.2"/>',
  map: '<path d="M4 6.5 9.5 4l5 2.5L20 4v13.5L14.5 20l-5-2.5L4 20z"/><path d="M9.5 4v13.5M14.5 6.5V20"/>',
  army: '<circle cx="8" cy="7" r="2.4"/><path d="M4 20v-4a4 4 0 0 1 4-4h0a4 4 0 0 1 4 4v4"/><circle cx="16.5" cy="8.5" r="2"/><path d="M13 20v-3a3.5 3.5 0 0 1 3.5-3.5h0A3.5 3.5 0 0 1 20 17v3"/>',
  log: '<path d="M6 4h12v16H6z"/><path d="M9 8h6M9 12h6M9 16h4"/>'
};

export function icon(name, size = 22, sw = 1.7) {
  const d = ICONS[name] || ICONS.shield;
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
}

/* ===== الوحدات اللي بتلعب بيها ===== */
export const UNITS = [
  {
    id: 'spear', name: 'رماحين', icon: 'spear', cost: 2, hp: 70, dmg: 9, rate: 0.85,
    range: 28, speed: 26, unlockStage: 0, desc: 'سريعين وبيتجمّعوا بسرعة'
  },
  {
    id: 'sword', name: 'سيوف', icon: 'sword', cost: 3, hp: 130, dmg: 16, rate: 0.8,
    range: 24, speed: 24, unlockStage: 2, desc: 'يتحملوا الضرب ويتقدّموا'
  },
  {
    id: 'archer', name: 'رماة', icon: 'bow', cost: 4, hp: 75, dmg: 13, rate: 1.05,
    range: 120, speed: 18, unlockStage: 3, ranged: true, desc: 'بيضربوا من بعيد ورا الجبهة'
  },
  {
    id: 'tank', name: 'دبابة', icon: 'tank', cost: 6, hp: 380, dmg: 30, rate: 1.5,
    range: 34, speed: 15, unlockStage: 5, desc: 'درع متحرك بيمتص الضرب'
  },
  {
    id: 'cannon', name: 'مدفعية', icon: 'cannon', cost: 7, hp: 95, dmg: 46, rate: 2.1,
    range: 165, speed: 11, unlockStage: 7, ranged: true, splash: 34, desc: 'قذائف بتضرب أكتر من عدو'
  }
];

/* ===== الأعداء ===== */
export const ENEMIES = {
  grunt:  { name: 'غزاة',     hp: 62,   dmg: 8,  rate: 1.0,  range: 24,  speed: 26, color: '#d0735f', size: 9 },
  runner: { name: 'سريعين',   hp: 46,   dmg: 7,  rate: 0.8,  range: 22,  speed: 44, color: '#e08a5a', size: 8 },
  brute:  { name: 'أشدّاء',   hp: 260,  dmg: 22, rate: 1.5,  range: 28,  speed: 16, color: '#b4533f', size: 13 },
  archer: { name: 'قناصة',    hp: 70,   dmg: 11, rate: 1.2,  range: 110, speed: 19, color: '#c96a8a', size: 9, ranged: true },
  boss:   { name: 'زعيم',     hp: 1500, dmg: 48, rate: 1.2,  range: 34,  speed: 13, color: '#8f3b62', size: 20, boss: true }
};

/* ===== المراحل ===== */
export const STAGES = [
  { id: 1,  name: 'كمين الصحرا',        mode: 'attack', waves: 3, reward: 140,  hpMul: 1.00, dmgMul: 1.00, boss: false, tip: 'ابدأ بالرماحين — رخيصين وسريعين.' },
  { id: 2,  name: 'طريق القوافل',       mode: 'attack', waves: 3, reward: 190,  hpMul: 1.12, dmgMul: 1.05, boss: false, unlock: 'sword', tip: 'السيوف بيمسكوا الخط ويحميوا اللي وراهم.' },
  { id: 3,  name: 'حصار الواحة',        mode: 'defend', waves: 4, reward: 240,  hpMul: 1.25, dmgMul: 1.10, boss: false, tip: 'دفاع: استحمل الموجات من غير ما قاعدتك تقع.' },
  { id: 4,  name: 'وديان الرماة',       mode: 'attack', waves: 4, reward: 300,  hpMul: 1.40, dmgMul: 1.15, boss: false, unlock: 'archer', tip: 'الرماة بيضربوا من بعيد — حطهم ورا الدروع.' },
  { id: 5,  name: 'معبر الجبل',         mode: 'attack', waves: 4, reward: 380,  hpMul: 1.58, dmgMul: 1.20, boss: true,  tip: 'الزعيم جاي في آخر موجة — احتفظ بطاقة.' },
  { id: 6,  name: 'حصار القلعة',        mode: 'defend', waves: 5, reward: 470,  hpMul: 1.75, dmgMul: 1.25, boss: false, unlock: 'tank', tip: 'دبابة واحدة في كل خط بتوقف الموجة.' },
  { id: 7,  name: 'ميناء القراصنة',     mode: 'attack', waves: 5, reward: 560,  hpMul: 1.95, dmgMul: 1.30, boss: false, tip: 'كل ما تطلع موجة، ارمي وحدة جديدة على طول.' },
  { id: 8,  name: 'عاصفة الرمال',       mode: 'attack', waves: 5, reward: 660,  hpMul: 2.20, dmgMul: 1.35, boss: true,  unlock: 'cannon', tip: 'المدفعية بتضرب مجموعات كاملة.' },
  { id: 9,  name: 'خط الدفاع الأخير',   mode: 'defend', waves: 6, reward: 780,  hpMul: 2.50, dmgMul: 1.42, boss: false, tip: 'وزّع وحداتك على التلات خطوط.' },
  { id: 10, name: 'قلعة الأعداء',       mode: 'attack', waves: 6, reward: 920,  hpMul: 2.85, dmgMul: 1.50, boss: true,  tip: 'دي أقرب نقطة للزعيم الأخير.' },
  { id: 11, name: 'وادي الظل',          mode: 'attack', waves: 6, reward: 1100, hpMul: 3.25, dmgMul: 1.60, boss: false, tip: 'خلي الدبابات قدام والرماة ورا.' },
  { id: 12, name: 'عرين الزعيم',        mode: 'attack', waves: 7, reward: 1500, hpMul: 3.80, dmgMul: 1.75, boss: true,  tip: 'آخر معركة — كل حاجة هتتحسب هنا.' }
];

/* ===== الإنجازات ===== */
export const ACHIEVEMENTS = [
  { id: 'win1',    name: 'أول انتصار',      desc: 'اكسب معركة',            metric: 'wins',     goal: 1,  icon: 'flag' },
  { id: 'win5',    name: 'قائد ميدان',      desc: '5 انتصارات',            metric: 'wins',     goal: 5,  icon: 'sword' },
  { id: 'win15',   name: 'فاتح',            desc: '15 انتصار',             metric: 'wins',     goal: 15, icon: 'crown' },
  { id: 'stars9',  name: 'نجوم كتير',       desc: 'اجمع 9 نجوم',           metric: 'stars',    goal: 9,  icon: 'star' },
  { id: 'stars24', name: 'سماء نجوم',       desc: 'اجمع 24 نجمة',          metric: 'stars',    goal: 24, icon: 'star' },
  { id: 'stage3',  name: 'على الطريق',      desc: 'اخلص 3 مراحل',          metric: 'cleared',  goal: 3,  icon: 'map' },
  { id: 'stage6',  name: 'نص الطريق',       desc: 'اخلص 6 مراحل',          metric: 'cleared',  goal: 6,  icon: 'map' },
  { id: 'stage12', name: 'إمبراطور',        desc: 'اخلص كل المراحل',       metric: 'cleared',  goal: 12, icon: 'crown' },
  { id: 'boss1',   name: 'قاتل الزعماء',    desc: 'اقتل زعيم',             metric: 'bosses',   goal: 1,  icon: 'skull' },
  { id: 'boss4',   name: 'هادم العروش',     desc: 'اقتل 4 زعماء',          metric: 'bosses',   goal: 4,  icon: 'skull' },
  { id: 'allunits',name: 'جيش كامل',        desc: 'افتح كل الوحدات',       metric: 'units',    goal: 5,  icon: 'army' },
  { id: 'defend',  name: 'سور منيع',        desc: 'اكسب مرحلة دفاع',       metric: 'defends',  goal: 1,  icon: 'shield' },
  { id: 'perfect', name: 'من غير خسارة',    desc: 'اكسب بـ 3 نجوم',        metric: 'threeStars', goal: 1, icon: 'trophy' }
];

export const TIPS = [
  'اضغط على كارت الوحدة، وبعدين اضغط على الخط اللي عايز تنزّلها فيه.',
  'الطاقة بترجع لوحدها — متسيبها كاملة، صرفها أول بأول.',
  'الوحدات اللي بتموت بتسيب مكانها فاضي: ابعت بدالها على طول.',
  'الزعيم بياخد وقت — جهّز رماة ومدفعية ورا الدروع.',
  'في مراحل الدفاع مش لازم تكسب الأرض، لازم تصمد لآخر موجة.',
  'كل نجمة زيادة بتزود الغنيمة — جرّب تخلص من غير ما قاعدتك تتأذى.'
];
