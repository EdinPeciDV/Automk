/**
 * filterCars / computeFacets — the ONE shared filter + sort implementation.
 * Same semantics as GET /api/cars (server/src/lib/carQuery.js); verified by
 * `npm run parity`. Pure module: no React, no DOM, no config imports.
 *
 * Filters use the API's query-param shape: strings (comma lists allowed) or arrays.
 * Cars must be normalized (normalizeCar) so effectivePrice / hasActiveOffer exist.
 */
import { queryTokens } from './fold.js';
import { normalizeFuel, normalizeTransmission } from './normalize.js';

export const SORT_KEYS = ['featured', 'price_asc', 'price_desc', 'newest', 'km_asc', 'year_asc', 'year_desc', 'hp_desc', 'latest'];

export function list(v) {
  if (v == null) return [];
  const arr = Array.isArray(v) ? v : [v];
  return arr
    .flatMap(x => String(x).split(','))
    .map(s => s.trim())
    .filter(Boolean);
}

export function numParam(v) {
  if (v == null || v === '' || Array.isArray(v)) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export function flag(v) {
  return v === '1' || v === 'true' || v === 1 || v === true;
}

const cmpStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const cmpNum = (a, b) => a - b;

/** Comparators mirror the SQL ORDER BY clauses, including the final `id ASC` tie-break. */
const SORTERS = {
  featured: (a, b) => (Number(b.featured) - Number(a.featured)) || cmpStr(b.createdAt, a.createdAt) || cmpStr(a.id, b.id),
  price_asc: (a, b) => nullsLast(a.effectivePrice, b.effectivePrice, cmpNum) || cmpStr(a.id, b.id),
  price_desc: (a, b) => nullsLast(a.effectivePrice, b.effectivePrice, (x, y) => y - x) || cmpStr(a.id, b.id),
  newest: (a, b) => cmpNum(b.year, a.year) || cmpStr(a.id, b.id),
  km_asc: (a, b) => cmpNum(a.km, b.km) || cmpStr(a.id, b.id),
  year_asc: (a, b) => cmpNum(a.year, b.year) || cmpStr(a.id, b.id),
  year_desc: (a, b) => cmpNum(b.year, a.year) || cmpStr(a.id, b.id),
  hp_desc: (a, b) => nullsLast(a.hp, b.hp, (x, y) => y - x) || cmpStr(a.id, b.id),
  latest: (a, b) => cmpStr(b.createdAt, a.createdAt) || cmpStr(a.id, b.id)
};

function nullsLast(a, b, cmp) {
  const an = a == null, bn = b == null;
  if (an && bn) return 0;
  if (an) return 1;
  if (bn) return -1;
  return cmp(a, b);
}

export function sortCars(cars, sort) {
  const key = typeof sort === 'string' && SORTERS[sort] ? sort : 'featured';
  return [...cars].sort(SORTERS[key]);
}

/**
 * @param {object[]} cars normalized cars
 * @param {object} filters API-shaped params
 * @param {{ skip?: string, sort?: boolean }} opts skip = facet key to ignore (for computeFacets)
 */
export function filterCars(cars, filters = {}, opts = {}) {
  const f = filters || {};
  const skip = opts.skip || null;

  const statuses = list(f.status).map(s => s.toLowerCase());
  const brands = skip === 'brand' ? [] : list(f.brand).filter(v => v !== 'all');
  const types = list(f.type).filter(v => v !== 'all');
  const models = skip === 'model' ? [] : list(f.model);
  const bodyTypes = skip === 'bodyType' ? [] : list(f.bodyType).map(v => v.toLowerCase());
  const fuels = skip === 'fuel' ? [] : list(f.fuel).filter(v => v !== 'any').map(normalizeFuel);
  const transmissions = skip === 'transmission' ? [] : list(f.transmission).filter(v => v !== 'any').map(normalizeTransmission);
  const ids = list(f.ids);
  const priceFiltered = skip !== 'price';
  const minPrice = priceFiltered ? numParam(f.minPrice) : null;
  const maxPrice = priceFiltered ? numParam(f.maxPrice) : null;
  const withPrice = priceFiltered && flag(f.withPrice);
  const minKm = skip === 'km' ? null : numParam(f.minKm);
  const maxKm = skip === 'km' ? null : numParam(f.maxKm);
  const yearFrom = skip === 'year' ? null : numParam(f.yearFrom);
  const yearTo = skip === 'year' ? null : numParam(f.yearTo);
  const offer = skip !== 'offer' && flag(f.offer);
  const tokens = queryTokens(typeof f.q === 'string' ? f.q : '');

  const out = cars.filter(c => {
    if (statuses.length === 0) { if (c.status === 'sold') return false; }
    else if (!statuses.includes('all') && !statuses.includes(c.status)) return false;
    if (brands.length && !brands.includes(c.brandSlug)) return false;
    if (types.length && !types.includes(c.type)) return false;
    if (models.length && !models.includes(c.model)) return false;
    if (bodyTypes.length && !bodyTypes.includes(c.bodyType)) return false;
    if (fuels.length && !fuels.includes(c.fuel)) return false;
    if (transmissions.length && !transmissions.includes(c.transmission)) return false;
    if (ids.length && !ids.includes(c.id)) return false;
    if (withPrice || minPrice != null || maxPrice != null) {
      if (c.effectivePrice == null) return false;
      if (minPrice != null && c.effectivePrice < minPrice) return false;
      if (maxPrice != null && c.effectivePrice > maxPrice) return false;
    }
    if (minKm != null && !(c.km >= minKm)) return false;
    if (maxKm != null && !(c.km <= maxKm)) return false;
    if (yearFrom != null && !(c.year >= yearFrom)) return false;
    if (yearTo != null && !(c.year <= yearTo)) return false;
    if (offer && !c.hasActiveOffer) return false;
    if (tokens.length && !tokens.every(t => c.searchText.includes(t))) return false;
    return true;
  });

  return opts.sort === false ? out : sortCars(out, f.sort);
}

function countBy(cars, key) {
  const m = {};
  for (const c of cars) {
    const v = c[key];
    if (v == null || v === '') continue;
    m[v] = (m[v] || 0) + 1;
  }
  return m;
}

function range(values) {
  const v = values.filter(x => x != null && Number.isFinite(x));
  if (!v.length) return null;
  return [Math.min(...v), Math.max(...v)];
}

/**
 * Facet counts: each facet is counted with all OTHER active filters applied.
 * Ranges (price/year/km) describe the whole input set, so slider bounds stay stable.
 */
export function computeFacets(cars, filters = {}) {
  const base = list(filters.status).length ? cars : cars.filter(c => c.status !== 'sold');
  const without = key => filterCars(cars, filters, { skip: key, sort: false });
  return {
    brand: countBy(without('brand'), 'brandSlug'),
    model: countBy(without('model'), 'model'),
    fuel: countBy(without('fuel'), 'fuel'),
    bodyType: countBy(without('bodyType'), 'bodyType'),
    transmission: countBy(without('transmission'), 'transmission'),
    offer: without('offer').filter(c => c.hasActiveOffer).length,
    withPrice: without('price').filter(c => c.effectivePrice != null).length,
    ranges: {
      price: range(base.map(c => c.effectivePrice)),
      year: range(base.map(c => c.year)),
      km: range(base.map(c => c.km))
    }
  };
}
