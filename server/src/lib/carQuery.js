/**
 * Builds the WHERE / ORDER BY / LIMIT of GET /api/cars from the query string.
 * web/src/lib/filters.js (filterCars) implements the IDENTICAL semantics;
 * `npm run parity` in web/ checks both against each other.
 */
const { queryTokens } = require('./fold');
const { normalizeFuel, normalizeTransmission } = require('./enums');

function list(v) {
  if (v == null) return [];
  const arr = Array.isArray(v) ? v : [v];
  return arr
    .flatMap(x => String(x).split(','))
    .map(s => s.trim())
    .filter(Boolean);
}

function numParam(v) {
  if (v == null || v === '' || Array.isArray(v)) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function flag(v) {
  return v === '1' || v === 'true' || v === 1 || v === true;
}

/* An offer is active when offer_price is set and offer_ends_at is null or in the future. */
const ACTIVE_OFFER = '(offer_price IS NOT NULL AND (offer_ends_at IS NULL OR offer_ends_at > ?))';
const EFFECTIVE_PRICE = `(CASE WHEN ${ACTIVE_OFFER} THEN offer_price ELSE price END)`;

const SORTS = {
  featured:   { sql: 'featured DESC, created_at DESC, id ASC', nowParams: 0 },
  price_asc:  { sql: `(${EFFECTIVE_PRICE} IS NULL) ASC, ${EFFECTIVE_PRICE} ASC, id ASC`, nowParams: 2 },
  price_desc: { sql: `(${EFFECTIVE_PRICE} IS NULL) ASC, ${EFFECTIVE_PRICE} DESC, id ASC`, nowParams: 2 },
  newest:     { sql: 'year DESC, id ASC', nowParams: 0 },
  km_asc:     { sql: 'km ASC, id ASC', nowParams: 0 },
  year_asc:   { sql: 'year ASC, id ASC', nowParams: 0 },
  year_desc:  { sql: 'year DESC, id ASC', nowParams: 0 },
  hp_desc:    { sql: '(hp IS NULL) ASC, hp DESC, id ASC', nowParams: 0 },
  latest:     { sql: 'created_at DESC, id ASC', nowParams: 0 }
};

/**
 * @param {object} q   req.query
 * @param {string} now ISO timestamp used for the active-offer check
 */
function buildCarQuery(q, now) {
  const where = [];
  const params = [];

  /* status: default excludes sold; 'all' = everything; comma list allowed */
  const statuses = list(q.status).map(s => s.toLowerCase());
  if (statuses.length === 0) {
    where.push("status != 'sold'");
  } else if (!statuses.includes('all')) {
    where.push(`status IN (${statuses.map(() => '?').join(',')})`);
    params.push(...statuses);
  }

  const inList = (column, values) => {
    if (!values.length) return;
    where.push(`${column} IN (${values.map(() => '?').join(',')})`);
    params.push(...values);
  };

  inList('brand_slug', list(q.brand).filter(v => v !== 'all'));
  inList('type', list(q.type).filter(v => v !== 'all'));
  inList('model', list(q.model));
  inList('body_type', list(q.bodyType).map(v => v.toLowerCase()));
  inList('fuel', list(q.fuel).filter(v => v !== 'any').map(normalizeFuel));
  inList('transmission', list(q.transmission).filter(v => v !== 'any').map(normalizeTransmission));
  inList('id', list(q.ids));

  const minPrice = numParam(q.minPrice);
  const maxPrice = numParam(q.maxPrice);
  if (flag(q.withPrice) || minPrice != null || maxPrice != null) {
    where.push(`${EFFECTIVE_PRICE} IS NOT NULL`);
    params.push(now);
  }
  if (minPrice != null) { where.push(`${EFFECTIVE_PRICE} >= ?`); params.push(now, minPrice); }
  if (maxPrice != null) { where.push(`${EFFECTIVE_PRICE} <= ?`); params.push(now, maxPrice); }

  const minKm = numParam(q.minKm);
  const maxKm = numParam(q.maxKm);
  if (minKm != null) { where.push('km >= ?'); params.push(minKm); }
  if (maxKm != null) { where.push('km <= ?'); params.push(maxKm); }

  const yearFrom = numParam(q.yearFrom);
  const yearTo   = numParam(q.yearTo);
  if (yearFrom != null) { where.push('year >= ?'); params.push(yearFrom); }
  if (yearTo != null)   { where.push('year <= ?'); params.push(yearTo); }

  if (flag(q.offer)) { where.push(ACTIVE_OFFER); params.push(now); }

  for (const token of queryTokens(typeof q.q === 'string' ? q.q : '')) {
    where.push("instr(COALESCE(search_text, ''), ?) > 0");
    params.push(token);
  }

  const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';

  /* the default sort (no `sort` param) is unchanged: featured first, then newest created */
  const sortKey = typeof q.sort === 'string' && SORTS[q.sort] ? q.sort : 'featured';
  const sort = SORTS[sortKey];
  const orderParams = Array(sort.nowParams).fill(now);

  /* paging: none → everything; limit → capped at 100; only page → 50 per page */
  const rawLimit = q.limit != null && q.limit !== '' ? Number.parseInt(q.limit, 10) : null;
  const rawPage  = q.page != null && q.page !== '' ? Number.parseInt(q.page, 10) : null;
  let paging = null;
  if (rawLimit != null || rawPage != null) {
    const limit = Number.isInteger(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 100) : 50;
    const page  = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
    paging = { limit, offset: (page - 1) * limit };
  }

  return { whereSql, params, orderSql: 'ORDER BY ' + sort.sql, orderParams, paging };
}

module.exports = { buildCarQuery, ACTIVE_OFFER, EFFECTIVE_PRICE, list, numParam, flag };
