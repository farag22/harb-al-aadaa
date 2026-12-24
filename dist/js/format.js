/* تنسيق الأرقام والوقت — أرقام لاتينية واضحة زي ما الناس متعودة في مصر */

const UNITS = [
  [1e12, 'تريليون'],
  [1e9, 'مليار'],
  [1e6, 'مليون'],
  [1e3, 'ألف']
];

function trim(s) {
  return s.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
}

/** رقم مختصر مقروء: 1.2 ألف / 34.5 مليون */
export function fmt(n, forceDec) {
  if (n === Infinity) return '∞';
  if (!isFinite(n) || isNaN(n)) return '0';
  const sign = n < 0 ? '-' : '';
  const a = Math.abs(n);
  if (a < 1000) {
    if (forceDec != null) return sign + trim(a.toFixed(forceDec));
    if (a < 10) return sign + trim(a.toFixed(2));
    if (a < 100) return sign + trim(a.toFixed(1));
    return sign + Math.round(a).toString();
  }
  for (const [v, name] of UNITS) {
    if (a >= v) {
      const x = a / v;
      const str = x < 10 ? trim(x.toFixed(2)) : x < 100 ? trim(x.toFixed(1)) : Math.round(x).toString();
      return sign + str + ' ' + name;
    }
  }
  return sign + Math.round(a).toString();
}

/** رقم كامل بفواصل: 1,234,567 */
export function fmtInt(n) {
  if (!isFinite(n)) return '∞';
  return Math.round(n).toLocaleString('en-US');
}

export function money(n, opts = {}) {
  if (opts.full || Math.abs(n) < 1e7) return fmtInt(n) + ' ج.م';
  return fmt(n) + ' ج.م';
}

export function moneyShort(n) {
  return fmt(n) + ' ج.م';
}

export function grams(g) {
  const v = g < 10 ? trim(g.toFixed(2)) : g < 100 ? trim(g.toFixed(1)) : fmtInt(g);
  return v + ' جم';
}

export function pct(x, digits = 1) {
  const v = x * 100;
  const s = Math.abs(v) < 10 ? trim(v.toFixed(digits)) : Math.round(v).toString();
  return (v > 0 ? '+' : '') + s + '%';
}

export function rate(n) {
  return fmt(n) + ' ج.م/ث';
}

/** مدة قصيرة: 2ي 14س / 45د / 12ث */
export function dur(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (d > 0) return d + ' يوم و' + h + ' ساعة';
  if (h > 0) return h + ' ساعة و' + m + ' دقيقة';
  if (m > 0) return m + ' دقيقة';
  return sec + ' ثانية';
}

export function durLong(ms) {
  const s = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return h + ' ساعة و' + m + ' دقيقة';
  if (m > 0) return m + ' دقيقة';
  return s + ' ثانية';
}

export function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

export function shortDate(ts) {
  const d = new Date(ts);
  return d.getDate() + '/' + (d.getMonth() + 1);
}
