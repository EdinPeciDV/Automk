const router = require('express').Router();
const { getDb } = require('../db');
const { requireAuth } = require('../middleware/auth');
const { LEAD_SOURCES, LEGACY_LEAD_SOURCES, LANGS } = require('../lib/enums');
const { parseJsonArray, parseJsonObject } = require('../lib/cars');

class LeadError extends Error {}

const text = (v, max) => {
  if (v == null || v === '') return null;
  if (typeof v !== 'string' && typeof v !== 'number') throw new LeadError('Invalid field');
  const s = String(v).trim();
  return s ? s.slice(0, max) : null;
};

const number = v => {
  if (v == null || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const strList = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string').slice(0, 50).map(x => x.slice(0, 80)) : null);

function pick(obj, keys, { numbers = [] } = {}) {
  if (obj == null) return null;
  if (typeof obj !== 'object' || Array.isArray(obj)) throw new LeadError('Invalid object field');
  const out = {};
  for (const k of keys) {
    if (obj[k] === undefined || obj[k] === null || obj[k] === '') continue;
    out[k] = numbers.includes(k) ? number(obj[k]) : String(obj[k]).slice(0, 200);
  }
  return out;
}

/* POST /api/leads — public */
router.post('/', async (req, res) => {
  try {
    const d = req.body || {};

    let source = d.source;
    if (source === undefined || source === null || source === '') source = 'website';
    if (typeof source !== 'string' || ![...LEAD_SOURCES, ...LEGACY_LEAD_SOURCES].includes(source)) {
      return res.status(400).json({ error: 'Invalid lead source' });
    }
    let lang = null;
    if (d.lang !== undefined && d.lang !== null && d.lang !== '') {
      if (!LANGS.includes(d.lang)) return res.status(400).json({ error: 'Invalid lang' });
      lang = d.lang;
    }

    const tradeIn = pick(d.tradeIn, ['brand', 'model', 'year', 'km', 'fuel', 'condition', 'estimateMin', 'estimateMax'],
      { numbers: ['year', 'km', 'estimateMin', 'estimateMax'] });
    const finance = pick(d.finance, ['price', 'downPayment', 'months', 'apr', 'monthly'],
      { numbers: ['price', 'downPayment', 'months', 'apr', 'monthly'] });

    const brands = strList(d.brands);
    const types = strList(d.types);

    const db = await getDb();
    const result = await db.run(`
      INSERT INTO leads
        (name,phone,email,car_id,preferred_car,date,brands,types,
         budget_min,budget_max,max_km,year_from,year_to,
         transmission,fuel,notes,whatsapp,source,lang,trade_in,finance)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `, [
      text(d.name, 200), text(d.phone, 60), text(d.email, 200),
      text(d.carId, 64), text(d.preferredCar, 200), text(d.date, 40),
      brands ? JSON.stringify(brands) : null,
      types ? JSON.stringify(types) : null,
      number(d.budgetMin), number(d.budgetMax),
      number(d.maxKm), number(d.yearFrom), number(d.yearTo),
      text(d.transmission, 40), text(d.fuel, 40), text(d.notes, 4000),
      d.whatsapp === true || d.whatsapp === 'true' || d.whatsapp === 1 || d.whatsapp === '1' ? 1 : 0,
      source, lang,
      tradeIn ? JSON.stringify(tradeIn) : null,
      finance ? JSON.stringify(finance) : null
    ]);
    res.json({ ok: true, id: result.lastID });
  } catch (err) {
    if (err instanceof LeadError) return res.status(400).json({ error: err.message });
    console.error('[leads]', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

function mapLead(r) {
  return {
    id: r.id,
    name: r.name, phone: r.phone, email: r.email,
    carId: r.car_id, preferredCar: r.preferred_car, date: r.date,
    brands: parseJsonArray(r.brands), types: parseJsonArray(r.types),
    budgetMin: r.budget_min, budgetMax: r.budget_max, maxKm: r.max_km,
    yearFrom: r.year_from, yearTo: r.year_to,
    transmission: r.transmission, fuel: r.fuel, notes: r.notes,
    whatsapp: !!r.whatsapp, source: r.source, lang: r.lang,
    tradeIn: parseJsonObject(r.trade_in), finance: parseJsonObject(r.finance),
    car: r.car_brand ? { brand: r.car_brand, model: r.car_model, year: r.car_year, code: r.car_code } : null,
    createdAt: r.created_at
  };
}

/* GET /api/leads — admin only; newest first, page/limit, optional source */
router.get('/', requireAuth, async (req, res) => {
  try {
    const db = await getDb();
    const where = [];
    const params = [];
    if (typeof req.query.source === 'string' && req.query.source) {
      where.push('l.source = ?');
      params.push(req.query.source);
    }
    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const limitRaw = Number.parseInt(req.query.limit, 10);
    const pageRaw = Number.parseInt(req.query.page, 10);
    const limit = Number.isInteger(limitRaw) && limitRaw > 0 ? Math.min(limitRaw, 200) : 50;
    const page = Number.isInteger(pageRaw) && pageRaw > 0 ? pageRaw : 1;

    const total = (await db.get(`SELECT COUNT(*) AS n FROM leads l ${whereSql}`, params)).n;
    const rows = await db.all(`
      SELECT l.*, c.brand AS car_brand, c.model AS car_model, c.year AS car_year, c.code AS car_code
      FROM leads l LEFT JOIN cars c ON c.id = l.car_id
      ${whereSql}
      ORDER BY l.created_at DESC, l.id DESC
      LIMIT ? OFFSET ?`, [...params, limit, (page - 1) * limit]);

    res.set('X-Total-Count', String(total));
    res.json(rows.map(mapLead));
  } catch (err) {
    console.error('[leads]', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
