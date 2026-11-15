const router = require('express').Router();
const { getDb } = require('../db');
const { ACTIVE_OFFER } = require('../lib/carQuery');

/* GET /api/stats → { cars, brands, sold, offers } */
router.get('/', async (_req, res) => {
  try {
    const db = await getDb();
    const now = new Date().toISOString();
    const row = await db.get(`
      SELECT
        (SELECT COUNT(*) FROM cars WHERE status != 'sold') AS cars,
        (SELECT COUNT(DISTINCT brand_slug) FROM cars WHERE status != 'sold') AS brands,
        (SELECT COUNT(*) FROM cars WHERE status = 'sold') AS sold,
        (SELECT COUNT(*) FROM cars WHERE status != 'sold' AND ${ACTIVE_OFFER}) AS offers
    `, [now]);
    res.json({ cars: row.cars, brands: row.brands, sold: row.sold, offers: row.offers });
  } catch (err) {
    console.error('[stats]', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
