const {
  TYPES, BODY_TYPES, DRIVETRAINS, FUELS, TRANSMISSIONS, STATUSES,
  normalizeFuel, normalizeTransmission
} = require('./enums');
const { carSearchText } = require('./fold');

/* ── safe JSON ─────────────────────────────────────────────── */
function parseJsonArray(text) {
  if (Array.isArray(text)) return text;
  if (text == null || text === '') return [];
  try {
    const v = JSON.parse(text);
    return Array.isArray(v) ? v : [];
  } catch { return []; }
}

function parseJsonObject(text) {
  if (text == null || text === '') return null;
  if (typeof text === 'object') return text;
  try {
    const v = JSON.parse(text);
    return v && typeof v === 'object' && !Array.isArray(v) ? v : null;
  } catch { return null; }
}

/* ── row → JSON (snake_case → camelCase) ───────────────────── */
function mapCarRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    brandSlug: row.brand_slug,
    brand: row.brand,
    model: row.model,
    type: row.type,
    year: row.year,
    km: row.km,
    price: row.price == null ? null : row.price,
    currency: row.currency,
    fuel: row.fuel,
    transmission: row.transmission,
    hp: row.hp,
    acceleration: row.acceleration,
    topSpeed: row.top_speed,
    colour: row.colour,
    status: row.status,
    arrivalDate: row.arrival_date,
    featured: !!row.featured,
    description: row.description,
    images: parseJsonArray(row.images).filter(u => typeof u === 'string' && u),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    code: row.code ?? null,
    engine: row.engine ?? null,
    bodyType: row.body_type ?? null,
    drivetrain: row.drivetrain ?? null,
    soldAt: row.sold_at ?? null,
    offerPrice: row.offer_price == null ? null : row.offer_price,
    offerEndsAt: row.offer_ends_at ?? null,
    descriptionSq: row.description_sq ?? null,
    descriptionEn: row.description_en ?? null,
    features: parseJsonArray(row.features).filter(f => typeof f === 'string' && f.trim()).map(f => f.trim())
  };
}

/* ── input parsing (multipart: everything arrives as a string) ── */
class InputError extends Error {
  constructor(message) { super(message); this.status = 400; }
}

const isAbsent = v => v === undefined;
const isEmpty  = v => v === null || v === '' || v === 'null';

function str(v, field, max = 500) {
  if (isEmpty(v)) return null;
  if (typeof v !== 'string' && typeof v !== 'number') throw new InputError(`Invalid ${field}`);
  const s = String(v).trim();
  if (!s) return null;
  if (s.length > max) throw new InputError(`${field} is too long (max ${max} characters)`);
  return s;
}

function num(v, field, { integer = false, min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  if (isEmpty(v)) return null;
  const n = typeof v === 'number' ? v : Number(String(v).trim());
  if (!Number.isFinite(n)) throw new InputError(`${field} must be a number`);
  if (integer && !Number.isInteger(n)) throw new InputError(`${field} must be a whole number`);
  if (n < min) throw new InputError(`${field} must be at least ${min}`);
  if (n > max) throw new InputError(`${field} must be at most ${max}`);
  return n;
}

function bool(v, field) {
  if (v === true || v === 'true' || v === '1' || v === 1) return true;
  if (v === false || v === 'false' || v === '0' || v === 0) return false;
  throw new InputError(`${field} must be true or false`);
}

function oneOf(v, field, values) {
  if (isEmpty(v)) return null;
  const s = String(v).trim().toLowerCase();
  if (!values.includes(s)) throw new InputError(`${field} must be one of: ${values.join(', ')}`);
  return s;
}

/**
 * Normalize a date input to an ISO timestamp.
 * 'YYYY-MM-DD' (a date picker value) means the END of that day (UTC), so an
 * offer that ends on a date stays active for the whole day.
 */
function isoDate(v, field, { endOfDay = false } = {}) {
  if (isEmpty(v)) return null;
  const s = String(v).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const d = new Date(s + (endOfDay ? 'T23:59:59.999Z' : 'T00:00:00.000Z'));
    if (Number.isNaN(d.getTime())) throw new InputError(`${field} is not a valid date`);
    return d.toISOString();
  }
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) throw new InputError(`${field} is not a valid date`);
  return d.toISOString();
}

/** Arrival dates are month-level ('YYYY-MM') or a full date. */
function arrival(v) {
  if (isEmpty(v)) return null;
  const s = String(v).trim();
  if (/^\d{4}-(0[1-9]|1[0-2])$/.test(s)) return s;
  if (/^\d{4}-(0[1-9]|1[0-2])-\d{2}/.test(s) && !Number.isNaN(Date.parse(s.slice(0, 10)))) return s.slice(0, 10);
  throw new InputError('arrivalDate must be YYYY-MM or YYYY-MM-DD');
}

function features(v) {
  if (isEmpty(v)) return [];
  let arr = v;
  if (typeof v === 'string') {
    try { arr = JSON.parse(v); }
    catch { arr = v.split(/\r?\n/); }
  }
  if (!Array.isArray(arr)) throw new InputError('features must be a list');
  return arr
    .map(x => (typeof x === 'string' ? x.trim() : ''))
    .filter(Boolean)
    .slice(0, 100)
    .map(x => x.slice(0, 200));
}

function enumKey(v, field, normalize, allowed) {
  if (isEmpty(v)) return null;
  const k = normalize(v);
  if (!allowed.includes(k)) throw new InputError(`${field} must be one of: ${allowed.join(', ')}`);
  return k;
}

/**
 * Parse a car payload.
 * mode 'create': required fields must be present.
 * mode 'update': only fields that are present are applied (absent = keep existing).
 * Returns a { column: value } map of the fields to write.
 */
function parseCarInput(d, mode) {
  const out = {};
  const has = k => !isAbsent(d[k]);
  const requireField = (k, label) => {
    if (mode === 'create' && (isAbsent(d[k]) || isEmpty(d[k]))) throw new InputError(`Missing required field: ${label}`);
  };

  requireField('brandSlug', 'brandSlug');
  requireField('model', 'model');
  requireField('type', 'type');
  requireField('year', 'year');
  requireField('km', 'km');
  requireField('fuel', 'fuel');
  requireField('transmission', 'transmission');

  const maxYear = new Date().getUTCFullYear() + 2;

  if (has('brandSlug'))    out.brand_slug   = str(d.brandSlug, 'brandSlug', 80);
  if (has('model')) {
    out.model = str(d.model, 'model', 120);
    if (!out.model) throw new InputError('model is required');
  }
  if (has('type')) {
    out.type = oneOf(d.type, 'type', TYPES);
    if (!out.type) throw new InputError('type is required');
  }
  if (has('year')) {
    out.year = num(d.year, 'year', { integer: true, min: 1900, max: maxYear });
    if (out.year == null) throw new InputError('year is required');
  }
  if (has('km')) {
    out.km = num(d.km, 'km', { integer: true, min: 0, max: 9999999 });
    if (out.km == null) throw new InputError('km is required');
  }
  if (has('price'))        out.price        = num(d.price, 'price', { min: 0, max: 1e9 });
  if (has('currency'))     out.currency     = (str(d.currency, 'currency', 3) || 'EUR').toUpperCase();
  if (has('fuel')) {
    out.fuel = enumKey(d.fuel, 'fuel', normalizeFuel, FUELS);
    if (!out.fuel) throw new InputError('fuel is required');
  }
  if (has('transmission')) {
    out.transmission = enumKey(d.transmission, 'transmission', normalizeTransmission, TRANSMISSIONS);
    if (!out.transmission) throw new InputError('transmission is required');
  }
  if (has('hp'))           out.hp           = num(d.hp, 'hp', { integer: true, min: 0, max: 5000 });
  if (has('acceleration')) out.acceleration = str(d.acceleration, 'acceleration', 40);
  if (has('topSpeed'))     out.top_speed    = str(d.topSpeed, 'topSpeed', 40);
  if (has('colour'))       out.colour       = str(d.colour, 'colour', 80);
  if (has('status'))       out.status       = oneOf(d.status, 'status', STATUSES) || 'available';
  if (has('arrivalDate'))  out.arrival_date = arrival(d.arrivalDate);
  if (has('featured'))     out.featured     = bool(d.featured, 'featured') ? 1 : 0;
  if (has('description'))  out.description  = str(d.description, 'description', 10000);
  if (has('code'))         out.code         = str(d.code, 'code', 40);
  if (has('engine'))       out.engine       = str(d.engine, 'engine', 60);
  if (has('bodyType'))     out.body_type    = oneOf(d.bodyType, 'bodyType', BODY_TYPES);
  if (has('drivetrain'))   out.drivetrain   = oneOf(d.drivetrain, 'drivetrain', DRIVETRAINS);
  if (has('soldAt'))       out.sold_at      = isoDate(d.soldAt, 'soldAt');
  if (has('offerPrice'))   out.offer_price  = num(d.offerPrice, 'offerPrice', { min: 0, max: 1e9 });
  if (has('offerEndsAt'))  out.offer_ends_at = isoDate(d.offerEndsAt, 'offerEndsAt', { endOfDay: true });
  if (has('descriptionSq')) out.description_sq = str(d.descriptionSq, 'descriptionSq', 10000);
  if (has('descriptionEn')) out.description_en = str(d.descriptionEn, 'descriptionEn', 10000);
  if (has('features'))     out.features     = JSON.stringify(features(d.features));

  if (mode === 'create') {
    if (!('status' in out)) out.status = 'available';
    if (!('currency' in out)) out.currency = 'EUR';
    if (!('featured' in out)) out.featured = 0;
    if (!('features' in out)) out.features = '[]';
  }
  return out;
}

/**
 * Apply the status rules on a merged record (existing + changes):
 * - status 'sold' without soldAt → soldAt = now
 * - any other status → soldAt cleared
 */
function applyStatusRules(merged, changes) {
  if (merged.status === 'sold') {
    if (!merged.sold_at) changes.sold_at = new Date().toISOString();
  } else if (merged.sold_at) {
    changes.sold_at = null;
  }
  return changes;
}

function searchTextFor(record) {
  return carSearchText(record.brand, record.model, record.code);
}

module.exports = {
  mapCarRow, parseCarInput, applyStatusRules, searchTextFor,
  parseJsonArray, parseJsonObject, InputError
};
