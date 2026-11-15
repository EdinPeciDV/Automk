const router  = require('express').Router();
const { v4: uuidv4 } = require('uuid');

const { getDb }       = require('../db');
const { requireAuth } = require('../middleware/auth');
const { upload, uploadToSupabase } = require('../middleware/upload');
const { deleteByUrls } = require('../lib/supabase');
const { buildCarQuery } = require('../lib/carQuery');
const {
  mapCarRow, parseCarInput, applyStatusRules, searchTextFor, parseJsonArray, InputError
} = require('../lib/cars');

function sendError(res, err) {
  if (err instanceof InputError || err.status === 400) return res.status(400).json({ error: err.message });
  console.error('[cars]', err);
  return res.status(500).json({ error: 'Internal server error' });
}

/* GET /cars — plain JSON array + X-Total-Count */
router.get('/', async (req, res) => {
  try {
    const db  = await getDb();
    const now = new Date().toISOString();
    const { whereSql, params, orderSql, orderParams, paging } = buildCarQuery(req.query, now);

    const total = (await db.get(`SELECT COUNT(*) AS n FROM cars ${whereSql}`, params)).n;

    let sql = `SELECT * FROM cars ${whereSql} ${orderSql}`;
    const allParams = [...params, ...orderParams];
    if (paging) {
      sql += ' LIMIT ? OFFSET ?';
      allParams.push(paging.limit, paging.offset);
    }
    const rows = await db.all(sql, allParams);

    res.set('X-Total-Count', String(total));
    res.json(rows.map(mapCarRow));
  } catch (err) { sendError(res, err); }
});

/* GET /cars/:id */
router.get('/:id', async (req, res) => {
  try {
    const db  = await getDb();
    const row = await db.get('SELECT * FROM cars WHERE id = ?', [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Car not found' });
    res.json(mapCarRow(row));
  } catch (err) { sendError(res, err); }
});

const CAR_COLUMNS = [
  'brand_slug', 'brand', 'model', 'type', 'year', 'km', 'price', 'currency', 'fuel', 'transmission',
  'hp', 'acceleration', 'top_speed', 'colour', 'status', 'arrival_date', 'featured', 'description',
  'images', 'code', 'engine', 'body_type', 'drivetrain', 'sold_at', 'offer_price', 'offer_ends_at',
  'description_sq', 'description_en', 'features', 'search_text'
];

async function brandName(db, slug) {
  const brand = await db.get('SELECT name FROM brands WHERE slug = ?', [slug]);
  if (!brand) throw new InputError('Unknown brand slug');
  return brand.name;
}

/* POST /cars (admin) — multipart/form-data or JSON */
router.post('/', requireAuth, upload.array('images', 20), async (req, res) => {
  try {
    const db = await getDb();
    const values = parseCarInput(req.body || {}, 'create');
    values.brand = await brandName(db, values.brand_slug);
    applyStatusRules(values, values);

    const rawId = typeof req.body.id === 'string' ? req.body.id.trim() : '';
    if (rawId && !/^[A-Za-z0-9_-]{1,64}$/.test(rawId)) throw new InputError('Invalid id');
    const id = rawId || uuidv4();
    if (await db.get('SELECT id FROM cars WHERE id = ?', [id])) throw new InputError('A car with this id already exists');

    const images = await Promise.all((req.files || []).map(f => uploadToSupabase(f)));
    values.images = JSON.stringify(images);
    values.search_text = searchTextFor(values);

    const cols = ['id', ...CAR_COLUMNS.filter(c => c in values)];
    const vals = [id, ...CAR_COLUMNS.filter(c => c in values).map(c => values[c])];
    await db.run(
      `INSERT INTO cars (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`,
      vals
    );

    const created = await db.get('SELECT * FROM cars WHERE id = ?', [id]);
    res.status(201).json(mapCarRow(created));
  } catch (err) { sendError(res, err); }
});

/* PUT /cars/:id (admin) — present fields are applied, absent fields keep their value */
router.put('/:id', requireAuth, upload.array('images', 20), async (req, res) => {
  try {
    const db  = await getDb();
    const existing = await db.get('SELECT * FROM cars WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Car not found' });

    const d = req.body || {};
    const changes = parseCarInput(d, 'update');
    if ('brand_slug' in changes) {
      if (!changes.brand_slug) throw new InputError('brandSlug is required');
      changes.brand = await brandName(db, changes.brand_slug);
    }

    let keep = parseJsonArray(existing.images);
    if (d.keepImages !== undefined) {
      let parsed;
      try { parsed = typeof d.keepImages === 'string' ? JSON.parse(d.keepImages) : d.keepImages; }
      catch { throw new InputError('keepImages must be a JSON array'); }
      if (!Array.isArray(parsed)) throw new InputError('keepImages must be a JSON array');
      keep = parsed.filter(u => typeof u === 'string' && u);
    }
    const newImages = await Promise.all((req.files || []).map(f => uploadToSupabase(f)));
    changes.images = JSON.stringify([...keep, ...newImages]);

    const merged = { ...existing, ...changes };
    applyStatusRules(merged, changes);
    changes.search_text = searchTextFor({ ...merged, ...changes });

    const cols = CAR_COLUMNS.filter(c => c in changes);
    await db.run(
      `UPDATE cars SET ${cols.map(c => `${c} = ?`).join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [...cols.map(c => changes[c]), req.params.id]
    );

    const updated = await db.get('SELECT * FROM cars WHERE id = ?', [req.params.id]);
    res.json(mapCarRow(updated));
  } catch (err) { sendError(res, err); }
});

/* DELETE /cars/:id (admin) */
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const db  = await getDb();
    const row = await db.get('SELECT * FROM cars WHERE id = ?', [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Car not found' });

    try {
      await deleteByUrls(parseJsonArray(row.images));
    } catch (err) {
      console.error('[cars] photo cleanup failed:', err.message);
    }

    await db.run('DELETE FROM cars WHERE id = ?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) { sendError(res, err); }
});

module.exports = router;
