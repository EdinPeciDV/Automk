const router = require('express').Router();
const { getDb } = require('../db');
const { parseJsonArray } = require('../lib/cars');

/**
 * Brand { id, slug, name, logo, country, carCount, models[], created_at }
 * carCount counts NON-SOLD cars. models[] = stored top models, or (when none
 * are stored) derived from the non-sold cars, ordered by count.
 */
async function loadBrands(db, slug) {
  const brands = slug
    ? await db.all('SELECT * FROM brands WHERE slug = ?', [slug])
    : await db.all('SELECT * FROM brands ORDER BY name');

  const counts = await db.all(
    "SELECT brand_slug, COUNT(*) AS n FROM cars WHERE status != 'sold' GROUP BY brand_slug"
  );
  const modelRows = await db.all(
    "SELECT brand_slug, model, COUNT(*) AS n FROM cars WHERE status != 'sold' GROUP BY brand_slug, model ORDER BY n DESC, model ASC"
  );
  const countBySlug = new Map(counts.map(r => [r.brand_slug, r.n]));
  const derived = new Map();
  for (const r of modelRows) {
    if (!derived.has(r.brand_slug)) derived.set(r.brand_slug, []);
    derived.get(r.brand_slug).push(r.model);
  }

  return brands.map(b => {
    const stored = parseJsonArray(b.models).filter(m => typeof m === 'string' && m.trim());
    return {
      id: b.id,
      slug: b.slug,
      name: b.name,
      logo: b.logo,
      country: b.country,
      carCount: countBySlug.get(b.slug) || 0,
      models: stored.length ? stored : (derived.get(b.slug) || []).slice(0, 6),
      created_at: b.created_at
    };
  });
}

router.get('/', async (_req, res) => {
  try {
    const db = await getDb();
    res.json(await loadBrands(db));
  } catch (err) {
    console.error('[brands]', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/:slug', async (req, res) => {
  try {
    const db = await getDb();
    const [brand] = await loadBrands(db, req.params.slug);
    if (!brand) return res.status(404).json({ error: 'Brand not found' });
    res.json(brand);
  } catch (err) {
    console.error('[brands]', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
