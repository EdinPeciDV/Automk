/**
 * Number / price / km / date formatting.
 * sq: €89.900 · 48.000 km (de-DE grouping); en: €89,900 · 48,000 km (en-US).
 * No decimals anywhere (monthly payments included).
 */
const numberFormats = {
  sq: new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 }),
  en: new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
};

export function fmtNumber(n, lang) {
  if (n == null || !Number.isFinite(Number(n))) return '';
  return (numberFormats[lang] || numberFormats.sq).format(Math.round(Number(n)));
}

export function fmtPrice(n, lang) {
  if (n == null || !Number.isFinite(Number(n))) return '';
  return '€' + fmtNumber(n, lang);
}

export function fmtKm(n, lang) {
  if (n == null || !Number.isFinite(Number(n))) return '';
  return fmtNumber(n, lang) + ' km';
}

/** 'YYYY-MM' or 'YYYY-MM-DD' or ISO → { year, month (0-11) } */
export function parseYearMonth(value) {
  if (!value) return null;
  const m = /^(\d{4})-(\d{2})/.exec(String(value));
  if (!m) return null;
  const month = Number(m[2]) - 1;
  if (month < 0 || month > 11) return null;
  return { year: Number(m[1]), month };
}

/**
 * Localized date "14 nëntor 2026" / "14 November 2026", built from the
 * dictionaries' month names (consistent across browsers).
 */
export function fmtDate(value, lang, months) {
  const t = typeof value === 'number' ? value : Date.parse(String(value));
  if (!Number.isFinite(t)) return '';
  const d = new Date(t);
  return `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
