/**
 * normalizeCar(raw, now): fills defaults for fields that old records lack and
 * computes isNew, hasActiveOffer and effectivePrice.
 * Pure module (no React/DOM/config) so the node parity script can import it.
 */
import { fold, carSearchText } from './fold.js';

export const FUELS = ['petrol', 'diesel', 'hybrid', 'electric', 'phev'];
export const TRANSMISSIONS = ['automatic', 'manual'];
export const BODY_TYPES = ['suv', 'sedan', 'coupe', 'hatchback', 'wagon', 'convertible', 'pickup', 'van'];
export const DRIVETRAINS = ['awd', 'rwd', 'fwd'];
export const TYPES = ['sports', 'gt', 'suv', 'sedan', 'convertible', 'electric', 'luxury'];
export const STATUSES = ['available', 'reserved', 'arriving', 'sold'];

const FUEL_ALIASES = {
  petrol: 'petrol', benzine: 'petrol', benzin: 'petrol', benzina: 'petrol', gasoline: 'petrol', gas: 'petrol',
  diesel: 'diesel', dizel: 'diesel', nafte: 'diesel',
  hybrid: 'hybrid', hibrid: 'hybrid', 'mild hybrid': 'hybrid', 'full hybrid': 'hybrid', hev: 'hybrid',
  electric: 'electric', elektrik: 'electric', elektrike: 'electric', ev: 'electric', bev: 'electric',
  phev: 'phev', 'plug-in hybrid': 'phev', 'plugin hybrid': 'phev', 'plug in hybrid': 'phev', 'plug-in': 'phev'
};

const TRANSMISSION_ALIASES = {
  automatic: 'automatic', auto: 'automatic', automatik: 'automatic', automatike: 'automatic',
  at: 'automatic', dct: 'automatic', dsg: 'automatic', pdk: 'automatic', cvt: 'automatic', tiptronic: 'automatic',
  manual: 'manual', manuale: 'manual', manuel: 'manual', mt: 'manual'
};

export function normalizeFuel(value) {
  const f = fold(value);
  return FUEL_ALIASES[f] || f;
}

export function normalizeTransmission(value) {
  const t = fold(value);
  return TRANSMISSION_ALIASES[t] || t;
}

const DAY = 24 * 60 * 60 * 1000;

/** Parse API timestamps. 'YYYY-MM-DD HH:MM:SS' (SQLite CURRENT_TIMESTAMP) is UTC. */
export function parseTime(value) {
  if (value == null || value === '') return NaN;
  const s = String(value);
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s)) return Date.parse(s.replace(' ', 'T') + 'Z');
  return Date.parse(s);
}

function numOrNull(v) {
  if (v == null || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

const strOrNull = v => (typeof v === 'string' && v.trim() ? v.trim() : null);

export function isOfferActive(offerPrice, offerEndsAt, now) {
  if (offerPrice == null) return false;
  if (offerEndsAt == null || offerEndsAt === '') return true;
  const end = parseTime(offerEndsAt);
  return Number.isFinite(end) && end > now;
}

/**
 * @param {object} raw  a car as returned by the API
 * @param {number} now  epoch ms ("now"; CONFIG.dev.now may override it in the app)
 */
export function normalizeCar(raw, now = Date.now()) {
  const r = raw || {};
  const price = numOrNull(r.price);
  const offerPrice = numOrNull(r.offerPrice);
  const offerEndsAt = strOrNull(r.offerEndsAt);
  const hasActiveOffer = isOfferActive(offerPrice, offerEndsAt, now);
  const created = parseTime(r.createdAt);
  const brand = typeof r.brand === 'string' ? r.brand : '';
  const model = typeof r.model === 'string' ? r.model : '';
  const code = strOrNull(r.code);

  return {
    id: String(r.id ?? ''),
    brandSlug: typeof r.brandSlug === 'string' ? r.brandSlug : '',
    brand,
    model,
    type: typeof r.type === 'string' ? r.type : null,
    year: numOrNull(r.year),
    km: numOrNull(r.km),
    price,
    currency: strOrNull(r.currency) || 'EUR',
    fuel: r.fuel ? normalizeFuel(r.fuel) : null,
    transmission: r.transmission ? normalizeTransmission(r.transmission) : null,
    hp: numOrNull(r.hp),
    acceleration: strOrNull(r.acceleration),
    topSpeed: strOrNull(r.topSpeed),
    colour: strOrNull(r.colour),
    status: STATUSES.includes(r.status) ? r.status : 'available',
    arrivalDate: strOrNull(r.arrivalDate),
    images: Array.isArray(r.images) ? r.images.filter(u => typeof u === 'string' && u) : [],
    featured: !!r.featured,
    description: strOrNull(r.description),
    descriptionSq: strOrNull(r.descriptionSq),
    descriptionEn: strOrNull(r.descriptionEn),
    features: Array.isArray(r.features) ? r.features.filter(f => typeof f === 'string' && f.trim()) : [],
    code,
    engine: strOrNull(r.engine),
    bodyType: BODY_TYPES.includes(r.bodyType) ? r.bodyType : null,
    drivetrain: DRIVETRAINS.includes(r.drivetrain) ? r.drivetrain : null,
    soldAt: strOrNull(r.soldAt),
    offerPrice,
    offerEndsAt,
    createdAt: typeof r.createdAt === 'string' ? r.createdAt : '',
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : '',
    /* computed */
    hasActiveOffer,
    effectivePrice: hasActiveOffer ? offerPrice : price,
    isNew: Number.isFinite(created) && created <= now && now - created < 14 * DAY,
    title: `${brand} ${model}`.trim(),
    searchText: carSearchText(brand, model, code)
  };
}
