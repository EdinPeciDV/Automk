/**
 * The ONE API client. Base URL = VITE_API_URL or '/api' (Vite proxy in dev).
 * Legacy service names and semantics: getBrands, getCars, getCarById, createLead.
 * Every car passes through normalizeCar.
 */
import { CONFIG, getNow } from '../config.js';
import { normalizeCar } from '../lib/normalize.js';
import { filterCars } from '../lib/filters.js';

export class ApiError extends Error {
  /**
   * @param {string} message
   * @param {number} status HTTP status (0 = network error / timeout / bad response)
   * @param {'http'|'network'|'timeout'|'invalid'} kind
   */
  constructor(message, status, kind = 'http') {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.kind = kind;
  }
}

const BASE = CONFIG.api.baseUrl;
/* statically replaced by Vite, so normal builds drop the demo code and data entirely */
const DEMO = import.meta.env.VITE_DEMO_DATA === '1';

/* ── presentation build (VITE_DEMO_DATA=1): serve the bundled snapshot, no API ── */
let demoPromise = null;
function demoData() {
  if (!demoPromise) demoPromise = import('../../demo/demo-data.json').then(m => m.default);
  return demoPromise;
}

async function demoRequest(path, { method = 'GET' } = {}) {
  await new Promise(r => setTimeout(r, 120));
  if (method === 'POST') return { data: { ok: true }, headers: new Headers() };
  const { brands, cars } = await demoData();
  const url = new URL(path, 'http://demo.local');
  const q = Object.fromEntries(url.searchParams.entries());
  const parts = url.pathname.split('/').filter(Boolean);

  if (parts[0] === 'brands') return { data: brands, headers: new Headers() };
  if (parts[0] === 'stats') {
    const now = getNow();
    const live = cars.map(c => normalizeCar(c, now));
    const unsold = live.filter(c => c.status !== 'sold');
    return {
      data: {
        cars: unsold.length,
        brands: new Set(unsold.map(c => c.brandSlug)).size,
        sold: live.length - unsold.length,
        offers: unsold.filter(c => c.hasActiveOffer).length
      },
      headers: new Headers()
    };
  }
  if (parts[0] === 'models') {
    const fold = s => String(s || '').toLowerCase();
    const seen = new Set();
    const list = cars
      .filter(c => (!q.brand || c.brandSlug === q.brand) && fold(c.model).includes(fold(q.q)))
      .filter(c => !seen.has(c.brandSlug + c.model) && seen.add(c.brandSlug + c.model))
      .slice(0, 20)
      .map(c => ({ model: c.model, brandSlug: c.brandSlug, brandName: c.brand }));
    return { data: list, headers: new Headers() };
  }
  if (parts[0] === 'cars' && parts[1]) {
    const car = cars.find(c => c.id === decodeURIComponent(parts[1]));
    if (!car) throw new ApiError('Car not found', 404, 'http');
    return { data: car, headers: new Headers() };
  }
  if (parts[0] === 'cars') {
    const now = getNow();
    const byId = new Map(cars.map(c => [c.id, c]));
    const matched = filterCars(cars.map(c => normalizeCar(c, now)), q).map(c => byId.get(c.id));
    let page = matched;
    if (q.limit || q.page) {
      const limit = Math.min(Math.max(Number.parseInt(q.limit, 10) || 50, 1), 100);
      const p = Math.max(Number.parseInt(q.page, 10) || 1, 1);
      page = matched.slice((p - 1) * limit, p * limit);
    }
    return { data: page, headers: new Headers({ 'X-Total-Count': String(matched.length) }) };
  }
  throw new ApiError('Not found', 404, 'http');
}

async function request(path, options = {}) {
  if (DEMO) return demoRequest(path, options);
  return apiRequest(path, options);
}

async function apiRequest(path, { signal, method = 'GET', body } = {}) {
  const ctrl = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; ctrl.abort(); }, CONFIG.api.timeoutMs);
  const onAbort = () => ctrl.abort();
  if (signal) {
    if (signal.aborted) ctrl.abort();
    else signal.addEventListener('abort', onAbort, { once: true });
  }

  try {
    let res;
    try {
      res = await fetch(BASE + path, {
        method,
        headers: body ? { 'Content-Type': 'application/json', Accept: 'application/json' } : { Accept: 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
        signal: ctrl.signal
      });
    } catch (err) {
      if (signal && signal.aborted) throw err;           // cancelled by React Query: propagate as-is
      if (timedOut) throw new ApiError('Request timed out', 0, 'timeout');
      throw new ApiError('Network error', 0, 'network');
    }

    let data = null;
    const text = await res.text();
    if (text) {
      try { data = JSON.parse(text); }
      catch { throw new ApiError('Invalid response from the server', res.ok ? 502 : res.status, 'invalid'); }
    }
    if (!res.ok) throw new ApiError((data && data.error) || `HTTP ${res.status}`, res.status, 'http');
    return { data, headers: res.headers };
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener('abort', onAbort);
  }
}

const FILTER_KEYS = [
  'q', 'status', 'brand', 'type', 'model', 'bodyType', 'fuel', 'transmission', 'ids',
  'minPrice', 'maxPrice', 'withPrice', 'minKm', 'maxKm', 'yearFrom', 'yearTo', 'offer',
  'sort', 'page', 'limit'
];

/** Filters → query string (comma lists, empty values omitted, stable key order). */
export function serializeFilters(filters = {}) {
  const params = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    let v = filters[key];
    if (v == null || v === '' || v === false) continue;
    if (Array.isArray(v)) {
      v = v.filter(x => x != null && x !== '').join(',');
      if (!v) continue;
    }
    if (v === true) v = '1';
    params.set(key, String(v));
  }
  return params.toString();
}

const asArray = data => (Array.isArray(data) ? data : []);
const normalizeList = data => {
  const now = getNow();
  return asArray(data).map(c => normalizeCar(c, now));
};

export async function getBrands({ signal } = {}) {
  const { data } = await request('/brands', { signal });
  return asArray(data).map(b => ({
    slug: String(b.slug || ''),
    name: String(b.name || ''),
    logo: typeof b.logo === 'string' ? b.logo : '',
    country: typeof b.country === 'string' ? b.country : '',
    carCount: Number.isFinite(Number(b.carCount)) ? Number(b.carCount) : 0,
    models: Array.isArray(b.models) ? b.models.filter(m => typeof m === 'string') : []
  }));
}

export async function getCars(filters = {}, { signal } = {}) {
  const qs = serializeFilters(filters);
  const { data } = await request('/cars' + (qs ? '?' + qs : ''), { signal });
  return normalizeList(data);
}

export async function getCarsPage(filters = {}, { signal } = {}) {
  const qs = serializeFilters(filters);
  const { data, headers } = await request('/cars' + (qs ? '?' + qs : ''), { signal });
  const items = normalizeList(data);
  const total = Number.parseInt(headers.get('X-Total-Count') || '', 10);
  return { items, total: Number.isFinite(total) ? total : items.length };
}

export async function getCarById(id, { signal } = {}) {
  const { data } = await request('/cars/' + encodeURIComponent(id), { signal });
  return normalizeCar(data, getNow());
}

export async function createLead(lead) {
  const { data } = await request('/leads', { method: 'POST', body: lead });
  return { ok: Boolean(data && data.ok) };
}

export async function getStats({ signal } = {}) {
  const { data } = await request('/stats', { signal });
  const n = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
  return { cars: n(data && data.cars), brands: n(data && data.brands), sold: n(data && data.sold), offers: n(data && data.offers) };
}

export async function getModelSuggestions(q, brandSlug, { signal } = {}) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (brandSlug) params.set('brand', brandSlug);
  const { data } = await request('/models/suggestions?' + params.toString(), { signal });
  return asArray(data).map(m => ({ model: String(m.model || ''), brandSlug: String(m.brandSlug || ''), brandName: String(m.brandName || '') }));
}
