/**
 * Shared text fold: lower-case, strip diacritics (ë→e, ç→c), collapse spaces.
 * The web app (web/src/lib/filters.js) implements the identical function, so
 * `q` search gives the same results in the API and in the browser.
 */
function fold(value) {
  return String(value == null ? '' : value)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** The searchable text of a car: brand + model + stock code, folded. */
function carSearchText(brand, model, code) {
  return fold([brand || '', model || '', code || ''].join(' '));
}

/** Split a free-text query into folded tokens; every token must match. */
function queryTokens(q) {
  return fold(q).split(' ').filter(Boolean);
}

module.exports = { fold, carSearchText, queryTokens };
