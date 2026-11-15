/**
 * Text fold shared by search everywhere: lower-case, strip diacritics (ë→e, ç→c),
 * collapse whitespace. Identical to server/src/lib/fold.js, so `q` gives the
 * same results in the API and in the browser (checked by `npm run parity`).
 * Pure module: no React, no DOM, no config (the node parity script imports it).
 */
export function fold(value) {
  return String(value == null ? '' : value)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function carSearchText(brand, model, code) {
  return fold([brand || '', model || '', code || ''].join(' '));
}

export function queryTokens(q) {
  return fold(q).split(' ').filter(Boolean);
}
