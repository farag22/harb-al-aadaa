/* بيانات اللعبة — كل المحتوى أصلي، مفيش أي أصول من أي لعبة تانية. */

export const APP = {
  name: 'حرب الأعداء',
  short: 'حرب الأعداء',
  tagline: 'إمبراطورية وحروب',
  version: '1.0.0',
  saveKey: 'harb-al-aadaa.save.v1'
};

/* أيقونات خطية مرسومة هنا (24×24) */
export const ICONS = {
  cart: '<path d="M3 4.5h2.2l2.1 9.4a1.8 1.8 0 0 0 1.8 1.4h7.4a1.8 1.8 0 0 0 1.8-1.4L20 8H6"/><circle cx="10" cy="19.2" r="1.3"/><circle cx="17" cy="19.2" r="1.3"/>',
  shop: '<path d="M4 9.8h16V20H4z"/><path d="M3.2 9.8 4.9 4.4h14.2l1.7 5.4"/><path d="M9.4 20v-5.2h5.2V20"/>',
  cafe: '<path d="M5 9h11v5.2a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M16 10.2h2.2a2.2 2.2 0 0 1 0 4.4H16"/><path d="M5 20h12"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2.4"/><path d="M10.6 18h2.8"/>',
  wrench: '<path d="M15.2 4.6a4.4 4.4 0 0 0-5.7 5.5l-5.1 5.1a1.8 1.8 0 0 0 2.5 2.5l5.1-5.1a4.4 4.4 0 0 0 5.5-5.7l-2.4 2.4-2.6-.7-.7-2.6z"/>',
  flame: '<path d="M12 20.4c3.5 0 5.9-2.4 5.9-5.5 0-4.2-4.2-6.3-4.2-11.3-2.6 1.6-4.4 4-4.4 6.6 0 1.2.4 2 .4 2s-1.2-.6-1.9-1.6c-.9 1.4-1.5 3-1.5 4.6 0 3 2.4 5.2 5.7 5.2z"/>',
  car: '<path d="M4.2 16.4h15.6"/><path d="M5.6 16.4 7 10.3h10l1.4 6.1"/><circle cx="8" cy="18.1" r="1.4"/><circle cx="16" cy="18.1" r="1.4"/><path d="M9.4 10.3 10.8 7h2.4l1.4 3.3"/>',
  factory: '<path d="M4 20h16V10.6l-4.4 2.8v-2.8l-4.4 2.8v-2.8L6.8 13.4V8H4z"/><path d="M8 4.5h2.6V8H8z"/>',
  crane: '<path d="M6 20V5.6h10.4"/><path d="M6 5.6 3.4 9"/><path d="M13 5.6v5.2"/><path d="M11.5 10.8h3l-1.5 2.8z"/><path d="M4.6 20h6.4"/>',
  tower: '<path d="M8 20V7h8v13"/><path d="M8 11h8M8 15h8"/><path d="M5 20h14"/><path d="M11 7V4.2h2V7"/>',
  anchor: '<circle cx="12" cy="5.4" r="1.8"/><path d="M12 7.2V20"/><path d="M8 11h8"/><path d="M5 14.6c0 3.2 3 5.4 7 5.4s7-2.2 7-5.4"/>',
  bank: '<path d="M4 9.6 12 4l8 5.6"/><path d="M6.2 9.6V18M10 9.6V18M14 9.6V18M17.8 9.6V18"/><path d="M4 20h16"/>',
  home: '<path d="M4 11 12 5l8 6v9H4z"/><path d="M10 20v-5.2h4V20"/>',
  yacht: '<path d="M4 15.4h16l-2.2 3.4a2 2 0 0 1-1.7 1H7.9a2 2 0 0 1-1.7-1z"/><path d="M12 3.6v11.8"/><path d="M12 6.6 7 15.4h5z"/><path d="M12 8.6l4.6 6.8H12z"/>',
  coin: '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="5.4"/><path d="M12 6.4v11.2"/>',
  gold: '<path d="M4 16.6 6.6 8h10.8L20 16.6z"/><path d="M8.6 8 7.4 4.6h9.2L15.4 8"/>',
  chart: '<path d="M4 18V6"/><path d="M4 18h16"/><path d="M7.5 14.5 11 10l3 2.5 4.5-6"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 5.5H4.5V7A3.5 3.5 0 0 0 8 10.5"/><path d="M17 5.5h2.5V7A3.5 3.5 0 0 1 16 10.5"/><path d="M12 14v3"/><path d="M9.5 17h5l1 3h-7z"/>',
  wheel: '<circle cx="12" cy="12" r="8.4"/><path d="M12 3.6v16.8M3.6 12h16.8M6 6l12 12M18 6 6 18"/>',
  star: '<path d="M12 4.4l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4L4.2 10.1l5.4-.8z"/>',
  gift: '<path d="M4 11h16v9H4z"/><path d="M3 7.4h18V11H3z"/><path d="M12 7.4V20"/><path d="M12 7.4S10.8 4 8.6 4a2 2 0 0 0 0 3.4z"/><path d="M12 7.4S13.2 4 15.4 4a2 2 0 0 1 0 3.4z"/>',
  check: '<path d="M5 12.5 9.6 17 19 7.5"/>',
  lock: '<rect x="5" y="10.4" width="14" height="9.6" rx="2.2"/><path d="M8.4 10.4V8a3.6 3.6 0 0 1 7.2 0v2.4"/>',
  bolt: '<path d="M13.4 3 5.6 13.4h5.2L9.8 21l8.2-10.6h-5.4z"/>',
  crown: '<path d="M4 17.5 5.4 7l4.1 3.6L12 5.6l2.5 5 4.1-3.6L20 17.5z"/><path d="M5.6 20.4h12.8"/>',
  refresh: '<path d="M19 12a7 7 0 1 1-2.2-5.1"/><path d="M19.4 4.4v4.2h-4.2"/>',
  download: '<path d="M12 4v10.5"/><path d="M8 11l4 4 4-4"/><path d="M5 19.5h14"/>',
  upload: '<path d="M12 15.5V5"/><path d="M8 8.5l4-4 4 4"/><path d="M5 19.5h14"/>',
  info: '<circle cx="12" cy="12" r="8.4"/><path d="M12 10.6v6"/><circle cx="12" cy="7.9" r="1"/>',
  trash: '<path d="M5 7h14"/><path d="M9.5 7V4.6h5V7"/><path d="M7 7l.8 12.4h8.4L17 7"/><path d="M10.4 10.6v5.6M13.6 10.6v5.6"/>',
  sound: '<path d="M5 10v4h3l4 3.4V6.6L8 10z"/><path d="M15.4 9.2a4 4 0 0 1 0 5.6"/><path d="M17.8 6.8a7.4 7.4 0 0 1 0 10.4"/>',
  arrow: '<path d="M9 5.5 15.5 12 9 18.5"/>',
  shield: '<path d="M12 3.4 19 6v6.2c0 4.2-2.9 7.1-7 8.4-4.1-1.3-7-4.2-7-8.4V6z"/><path d="M9.2 12.2 11.4 14.4 15 10.2"/>',
  sword: '<path d="M18.6 4.2 10 12.8l1.2 1.2 8.6-8.6z"/><path d="M8.4 14.4 5 17.8"/><path d="M4.2 20.2 6 18.4"/><path d="M7.6 11.2l5.2 5.2"/>',
  fort: '<path d="M4 20V9.4h16V20z"/><path d="M4 9.4V6h3.2v3.4M9.6 9.4V6h4.8v3.4M16.8 9.4V6H20v3.4"/><path d="M10.4 20v-5.4h3.2V20"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.4"/><circle cx="12" cy="12" r="1"/><path d="M12 2v2.6M12 19.4V22M2 12h2.6M19.4 12H22"/>',
  skull: '<path d="M12 3.6c3.6 0 6 2.5 6 6v2.6l-1.6 1.4v2.6H7.6v-2.6L6 12.2V9.6c0-3.5 2.4-6 6-6z"/><circle cx="9.8" cy="10.4" r="1.2"/><circle cx="14.2" cy="10.4" r="1.2"/><path d="M10.4 16.2v3.2M13.6 16.2v3.2"/>',
  banner: '<path d="M6 3.6v17"/><path d="M6 4.6h12l-2.2 4.2L18 13H6z"/>',
  camp: '<path d="M4 20 12 5l8 15z"/><path d="M12 12v8"/><path d="M3 20h18"/>'
};

export function icon(name, size = 22, sw = 1.6) {
  const d = ICONS[name] || ICONS.coin;
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
}

/* المشاريع: كل مستوى يزود الدخل، والسعر بيزيد 15% لكل مستوى */
export const BUSINESSES = [
  { id: 'cart',     name: 'عربة فول',        icon: 'cart',    cost: 15,      rate: 0.45,    growth: 1.15,  note: 'بداية الحكاية على الناصية' },
  { id: 'koshk',    name: 'كشك بقالة',       icon: 'shop',    cost: 110,     rate: 2.4,     growth: 1.15,  note: 'بضاعة بتلف كل يوم' },
  { id: 'cafe',     name: 'قهوة بلدي',       icon: 'cafe',    cost: 1200,    rate: 16,      growth: 1.155, note: 'الطلبات مش بتقف' },
  { id: 'mobile',   name: 'محل موبايلات',    icon: 'phone',   cost: 9500,    rate: 95,      growth: 1.16,  note: 'أجهزة وإكسسوارات' },
  { id: 'workshop', name: 'ورشة صيانة',      icon: 'wrench',  cost: 72000,   rate: 620,     growth: 1.16,  note: 'شغل بإيد ماهرة' },
  { id: 'grill',    name: 'مطعم مشويات',     icon: 'flame',   cost: 520000,  rate: 4200,    growth: 1.165, note: 'ريحة المشوي في الشارع' },
  { id: 'showroom', name: 'معرض سيارات',     icon: 'car',     cost: 3.4e6,   rate: 26000,   growth: 1.17,  note: 'بيعات بالتقسيط' },
  { id: 'factory',  name: 'مصنع أغذية',      icon: 'factory', cost: 2.2e7,   rate: 160000,  growth: 1.17,  note: 'خطوط إنتاج شغالة 24 ساعة' },
  { id: 'contract', name: 'شركة مقاولات',    icon: 'crane',   cost: 1.5e8,   rate: 1.1e6,   growth: 1.175, note: 'أبراج ومدن جديدة' },
  { id: 'tower',    name: 'برج على النيل',   icon: 'tower',   cost: 9e8,     rate: 7e6,     growth: 1.18,  note: 'إيجارات بالمليون' },
  { id: 'port',     name: 'ميناء تجاري',     icon: 'anchor',  cost: 6e9,     rate: 4.5e7,   growth: 1.18,  note: 'حاويات على مدار الساعة' },
  { id: 'bank',     name: 'بنك استثماري',    icon: 'bank',    cost: 4e10,    rate: 3e8,     growth: 1.185, note: 'فلوس بتولد فلوس' }
];

/* البورصة — أسعار بتتحرك، وحصة كبيرة في أي سهم بتزود الدخل */
export const STOCKS = [
  { id: 'nile_cement', name: 'النيل للأسمنت',       sector: 'مواد بناء',  price: 64,  vol: 1.15 },
  { id: 'delta_food',  name: 'دلتا للأغذية',        sector: 'أغذية',      price: 128, vol: 0.85 },
  { id: 'cairo_tech',  name: 'القاهرة للتقنية',     sector: 'تكنولوجيا',  price: 310, vol: 1.6 },
  { id: 'alex_ship',   name: 'الإسكندرية للملاحة',  sector: 'نقل',        price: 42,  vol: 1.0 },
  { id: 'sinai_mining',name: 'سيناء للتعدين',       sector: 'تعدين',      price: 205, vol: 1.35 },
  { id: 'masr_bank',   name: 'بنك مصر التجاري',     sector: 'بنوك',       price: 88,  vol: 0.7 }
];

/* الممتلكات: كل واحدة بتزود الدخل للأبد وبتغير شكل حسابك */
export const ASSET_GROUPS = [
  {
    id: 'cars', name: 'عربيات', icon: 'car',
    items: [
      { id: 'car1', name: 'فيات 128',          cost: 6000,    mult: 1.05 },
      { id: 'car2', name: 'تويوتا كورولا',     cost: 150000,  mult: 1.10 },
      { id: 'car3', name: 'مرسيدس E200',       cost: 2.4e6,   mult: 1.18 },
      { id: 'car4', name: 'رينج روفر',         cost: 1.4e7,   mult: 1.26 },
      { id: 'car5', name: 'فيراري',            cost: 9e7,     mult: 1.40 }
    ]
  },
  {
    id: 'homes', name: 'عقارات', icon: 'home',
    items: [
      { id: 'home1', name: 'أوضة في العبور',      cost: 90000,  mult: 1.08 },
      { id: 'home2', name: 'شقة في المعادي',      cost: 1.2e6,  mult: 1.15 },
      { id: 'home3', name: 'فيلا في الشيخ زايد',  cost: 1.2e7,  mult: 1.24 },
      { id: 'home4', name: 'برج في العلمين',      cost: 1.2e8,  mult: 1.40 }
    ]
  },
  {
    id: 'yachts', name: 'يخوت', icon: 'yacht',
    items: [
      { id: 'yacht1', name: 'قارب في الإسكندرية', cost: 400000, mult: 1.12 },
      { id: 'yacht2', name: 'يخت في الغردقة',     cost: 6e6,    mult: 1.22 },
      { id: 'yacht3', name: 'يخت فاخر',           cost: 8e7,    mult: 1.35 }
    ]
  }
];

export const ALL_ASSETS = ASSET_GROUPS.flatMap(g => g.items.map(a => ({ ...a, group: g.id, groupName: g.name })));

/* الإنجازات: كل واحد بيدّي +1% دخل دايم */
export const ACHIEVEMENTS = [
  { id: 'tap1',     name: 'أول جنيه',            desc: 'ضغطة واحدة',              metric: 'taps',       goal: 1,      icon: 'coin' },
  { id: 'tap100',   name: 'إيد بتلف',            desc: '100 ضغطة',                metric: 'taps',       goal: 100,    icon: 'bolt' },
  { id: 'tap1000',  name: 'صباع من دهب',         desc: '1000 ضغطة',               metric: 'taps',       goal: 1000,   icon: 'star' },
  { id: 'biz1',     name: 'أول مشروع',           desc: 'افتح مشروع واحد',         metric: 'bizLevels',  goal: 1,      icon: 'shop' },
  { id: 'biz25',    name: 'شبكة صغيرة',          desc: '25 مستوى مشاريع',         metric: 'bizLevels',  goal: 25,     icon: 'factory' },
  { id: 'biz100',   name: 'صاحب إمبراطورية',     desc: '100 مستوى مشاريع',        metric: 'bizLevels',  goal: 100,    icon: 'crown' },
  { id: 'earn10k',  name: 'أول 10 آلاف',         desc: 'اجمع 10٬000 ج.م',         metric: 'totalEarned',goal: 1e4,    icon: 'coin' },
  { id: 'earn1m',   name: 'أول مليون',           desc: 'اجمع 1٬000٬000 ج.م',      metric: 'totalEarned',goal: 1e6,    icon: 'gold' },
  { id: 'earn1b',   name: 'مليار',               desc: 'اجمع مليار ج.م',          metric: 'totalEarned',goal: 1e9,    icon: 'crown' },
  { id: 'net100k',  name: 'ثروة محترمة',         desc: 'ثروة 100٬000 ج.م',        metric: 'netWorth',   goal: 1e5,    icon: 'chart' },
  { id: 'net10m',   name: 'راجل أعمال',          desc: 'ثروة 10 مليون ج.م',       metric: 'netWorth',   goal: 1e7,    icon: 'tower' },
  { id: 'net1b',    name: 'قطب اقتصادي',         desc: 'ثروة مليار ج.م',          metric: 'netWorth',   goal: 1e9,    icon: 'bank' },
  { id: 'gold10',   name: 'أول 10 جرام',         desc: 'امتلك 10 جرام دهب',       metric: 'goldGrams',  goal: 10,     icon: 'gold' },
  { id: 'gold500',  name: 'خزنة دهب',            desc: 'امتلك 500 جرام دهب',      metric: 'goldGrams',  goal: 500,    icon: 'lock' },
  { id: 'stk1',     name: 'أول سهم',             desc: 'اشتري سهم واحد',          metric: 'shares',     goal: 1,      icon: 'chart' },
  { id: 'stk5000',  name: 'محفظة كبيرة',         desc: 'امتلك 5000 سهم',          metric: 'shares',     goal: 5000,   icon: 'chart' },
  { id: 'car1',     name: 'أول عربية',           desc: 'اشتري أي عربية',          metric: 'carsOwned',  goal: 1,      icon: 'car' },
  { id: 'home1',    name: 'أول عقار',            desc: 'اشتري أي عقار',           metric: 'homesOwned', goal: 1,      icon: 'home' },
  { id: 'yacht1',   name: 'أول يخت',             desc: 'اشتري أي يخت',            metric: 'yachtsOwned',goal: 1,      icon: 'yacht' },
  { id: 'wheel7',   name: 'محظوظ',               desc: 'لف العجلة 7 مرات',        metric: 'wheelSpins', goal: 7,      icon: 'wheel' },
  { id: 'pres1',    name: 'بداية جديدة',         desc: 'اعمل prestige مرة',       metric: 'prestigeCount', goal: 1,   icon: 'refresh' },
  { id: 'inc1k',    name: 'دخل ثابت',            desc: 'دخل 1000 ج.م/ث',          metric: 'income',     goal: 1000,   icon: 'bolt' },
  { id: 'inc1m',    name: 'ماكينة فلوس',         desc: 'دخل مليون ج.م/ث',         metric: 'income',     goal: 1e6,    icon: 'factory' },
  { id: 'league3',  name: 'على المنصة',          desc: 'أول 3 مراكز في الدوري',   metric: 'leagueBest', goal: 3,      icon: 'trophy' },
  { id: 'win1',     name: 'أول انتصار',          desc: 'اكسب معركة واحدة',        metric: 'wins',       goal: 1,      icon: 'sword' },
  { id: 'win25',    name: 'قائد ميدان',          desc: '25 انتصار',               metric: 'wins',       goal: 25,     icon: 'banner' },
  { id: 'army1k',   name: 'جيش صغير',            desc: 'قوة جيش 1000',            metric: 'armyPower',  goal: 1000,   icon: 'shield' },
  { id: 'army1m',   name: 'جيش عرمرم',           desc: 'قوة جيش مليون',           metric: 'armyPower',  goal: 1e6,    icon: 'camp' },
  { id: 'glory50',  name: 'صاحب مجد',            desc: 'اجمع 50 مجد',             metric: 'glory',      goal: 50,     icon: 'star' },
  { id: 'camp8',    name: 'الزعيم الأخير',       desc: 'انهِ كل الحملات',         metric: 'campaign',   goal: 8,      icon: 'crown' }
];

/* عجلة الحظ اليومية */
export const WHEEL = [
  { label: 'دقيقة دخل',        kind: 'cash',  minutes: 1,   color: '#16324b' },
  { label: '2 جرام دهب',       kind: 'gold',  grams: 2,     color: '#1d3f52' },
  { label: 'دخل ×2 (10 دقايق)',kind: 'boost', mult: 2, minutes: 10, color: '#16324b' },
  { label: '10 دقايق دخل',     kind: 'cash',  minutes: 10,  color: '#1d3f52' },
  { label: 'لفة تانية',        kind: 'respin',              color: '#16324b' },
  { label: '5 جرام دهب',       kind: 'gold',  grams: 5,     color: '#1d3f52' },
  { label: 'ساعة دخل',         kind: 'cash',  minutes: 60,  color: '#16324b' },
  { label: 'جاكبوت',           kind: 'cash',  minutes: 300, color: '#1d3f52' }
];

export const LEAGUES = [
  { name: 'الدوري البرونزي', color: '#c98b5e', icon: 'trophy' },
  { name: 'الدوري الفضي',    color: '#cfd8e3', icon: 'trophy' },
  { name: 'الدوري الدهبي',   color: '#e7c87c', icon: 'trophy' },
  { name: 'الدوري الماسي',   color: '#a9c8ff', icon: 'trophy' },
  { name: 'دوري الأساطير',   color: '#8fd9c0', icon: 'crown' }
];

export const RIVAL_FIRST = ['أحمد','محمود','مصطفى','كريم','ياسمين','نور','سلمى','هشام','طارق','عمرو','منى','رانيا','شريف','حسام','إسلام','سارة','دينا','خالد','أيمن','وليد','ريم','مازن','عمر','هاني','لبنى','فاطمة','جمال','سمير','تامر','بسنت','زياد','ملك'];
export const RIVAL_LAST = ['مصطفى','عبد الله','السيد','حسن','إبراهيم','فؤاد','الشناوي','الخطيب','سليمان','منصور','عبد الرحمن','راشد','شوقي','بدوي','النجار','الشرقاوي','عبد العزيز','حجازي'];

/* ألقاب الحساب حسب الثروة */
export const TITLES = [
  { min: 0,      name: 'مبتدئ' },
  { min: 1e4,    name: 'كسبان' },
  { min: 1e5,    name: 'صاحب شغل' },
  { min: 1e6,    name: 'راجل أعمال' },
  { min: 1e7,    name: 'مستثمر' },
  { min: 1e8,    name: 'كبير البلد' },
  { min: 1e9,    name: 'قطب اقتصادي' },
  { min: 1e10,   name: 'إمبراطور' },
  { min: 1e12,   name: 'أسطورة' }
];

/* ===== الحرب ===== */
export const UNITS = [
  { id: 'infantry',  name: 'مشاة',        icon: 'shield', cost: 120,    power: 3,     growth: 1.16, note: 'أساس الجيش' },
  { id: 'armor',     name: 'عربيات مصفحة',icon: 'car',    cost: 2500,   power: 45,    growth: 1.17, note: 'سرعة وصدمة' },
  { id: 'artillery', name: 'مدفعية',      icon: 'flame',  cost: 40000,  power: 600,   growth: 1.17, note: 'ضرب من بعيد' },
  { id: 'airforce',  name: 'طيران',       icon: 'bolt',   cost: 800000, power: 9000,  growth: 1.18, note: 'سيطرة على السما' },
  { id: 'navy',      name: 'أسطول',       icon: 'anchor', cost: 2e7,    power: 140000,growth: 1.18, note: 'الساحل كله تحت إيدك' }
];

export const WAR_UPGRADES = [
  { id: 'atk', name: 'شرف الهجوم', icon: 'sword', desc: '+10% قوة هجوم لكل مستوى' },
  { id: 'def', name: 'حصن الدفاع', icon: 'fort',  desc: '+12% قوة دفاع لكل مستوى' }
];

export const ENEMY_FIRST = ['عصام','جابر','دياب','زعيم','سلطان','شاويش','عتر','بندق','صقر','غريب','نمر','شبح','عنتر','قاسم','همام'];
export const ENEMY_TITLE = ['قطاع الطرق','ميلشيا الوادي','عصابة الجبل','حصن الشمال','أسطول البحر','لواء الصحرا','حامية القناة','إمارة الغروب'];

export const CAMPAIGNS = [
  { id: 'c1', name: 'كمين على الطريق الصحراوي', power: 60,     lootCash: 1500,   lootGold: 0,   glory: 2 },
  { id: 'c2', name: 'ميلشيا الوادي',             power: 900,    lootCash: 22000,  lootGold: 0,   glory: 3 },
  { id: 'c3', name: 'عصابة الجبل',               power: 9000,   lootCash: 320000, lootGold: 2,   glory: 4 },
  { id: 'c4', name: 'حصن الشمال',                power: 90000,  lootCash: 4.5e6,  lootGold: 8,   glory: 5 },
  { id: 'c5', name: 'أسطول البحر',               power: 9e5,    lootCash: 6.5e7,  lootGold: 25,  glory: 6 },
  { id: 'c6', name: 'لواء الصحرا',               power: 9e6,    lootCash: 9e8,    lootGold: 80,  glory: 8 },
  { id: 'c7', name: 'حامية القناة',              power: 9e7,    lootCash: 1.2e10, lootGold: 260, glory: 10 },
  { id: 'c8', name: 'إمارة الغروب — الزعيم الأخير', power: 9e8, lootCash: 2e11,   lootGold: 900, glory: 20 }
];

export const TIPS = [
  'كل ما تفتح مشروع جديد، الدخل التلقائي بيكبر لوحده حتى لو مش شغال على الموبايل.',
  'الدهب بيتحرك كل ثانية — اشتري في الهابط وبيع في الطالع.',
  'امتلاك 500 سهم أو أكتر في شركة بيديك مكافأة حصة على الدخل.',
  'العجلة اليومية بتتجدد كل يوم، ومش بتخسر فيها حاجة.',
  'الإنجازات كلها بتزود دخلك 1% للأبد — افتح شاشة الإنجازات واطارد اللي ناقص.',
  'بعد ما توصل 5 مليون ثروة، تفتح لك إعادة تأسيس بهيبة دايمة.',
  'الدوري بيتصفّر كل يوم اتنين — اسحب مركزك قبل النهاية.',
  'الممتلكات مش بترجع تتصفّر مع إعادة التأسيس، فهي أضمن استثمار.',
  'قوة الدفاع بتحميك من غارات الأعداء — الأسوار بترفعها بشكل مباشر.',
  'المجد بيتصرف على شرف الهجوم وحصن الدفاع، ومش بيتصفّر مع إعادة التأسيس.',
  'المعركة محسوبة على قوتك مقابل قوة العدو — لو قوتك أقل، هتخسر عتاد.',
  'الحملات بتدي غنائم كبيرة، وآخر مرحلة فيها الزعيم الأخير.'
];
