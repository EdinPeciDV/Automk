require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const fs      = require('fs');
const multer  = require('multer');
const { getDb, DB_PATH } = require('./db');

const app = express();
app.disable('x-powered-by');

/* ── CORS allow-list ────────────────────────────────────────────
 * CLIENT_ORIGINS: comma-separated exact origins (falls back to CLIENT_ORIGIN).
 * CLIENT_ORIGIN_PATTERN: optional anchored regex for Vercel preview domains.
 * Requests without an Origin header (same-origin admin, curl) are allowed.
 * A disallowed origin simply gets no CORS headers (never a 500).
 */
const DEFAULT_ORIGINS = 'http://localhost:5173,http://localhost:5174,https://automk-three.vercel.app';
const allowList = (process.env.CLIENT_ORIGINS || process.env.CLIENT_ORIGIN || DEFAULT_ORIGINS)
  .split(',').map(s => s.trim().replace(/\/$/, '')).filter(Boolean);

let originPattern = null;
if (process.env.CLIENT_ORIGIN_PATTERN) {
  try { originPattern = new RegExp(process.env.CLIENT_ORIGIN_PATTERN); }
  catch (err) { console.error('[cors] invalid CLIENT_ORIGIN_PATTERN, ignored:', err.message); }
}

app.use(cors({
  origin(origin, cb) {
    if (!origin) return cb(null, true);
    const ok = allowList.includes(origin) || (originPattern ? originPattern.test(origin) : false);
    cb(null, ok);
  },
  credentials: true,
  exposedHeaders: ['X-Total-Count']
}));
app.use(express.json({ limit: '200kb' }));
app.use(express.urlencoded({ extended: true }));

/* legacy static uploads folder (photos now live in Supabase Storage) */
const UPLOADS_DIR = path.resolve(process.env.UPLOADS_DIR || './uploads');
if (fs.existsSync(UPLOADS_DIR)) app.use('/uploads', express.static(UPLOADS_DIR));

/* API routes */
app.use('/api/auth',   require('./routes/auth'));
app.use('/api/brands', require('./routes/brands'));
app.use('/api/cars',   require('./routes/cars'));
app.use('/api/leads',  require('./routes/leads'));
app.use('/api/models', require('./routes/models'));
app.use('/api/stats',  require('./routes/stats'));

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

/* serve React admin build in production */
const adminDist = path.resolve(__dirname, '../../admin/dist');
if (fs.existsSync(adminDist)) {
  app.use('/admin', express.static(adminDist));
  app.get('/admin/*', (_req, res) =>
    res.sendFile(path.join(adminDist, 'index.html'))
  );
}

/* errors (multer limits, malformed JSON, …) */
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'Image too large (max 10 MB)' : err.message });
  }
  if (err && err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Malformed JSON' });
  if (err && err.type === 'entity.too.large') return res.status(413).json({ error: 'Request too large' });
  console.error('[server]', err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 3000;

/* run migrations before accepting requests */
getDb()
  .then(() => {
    app.listen(PORT, () => console.log(`AutoMk API → http://localhost:${PORT}  (db: ${DB_PATH})`));
  })
  .catch(err => {
    console.error('[db] failed to open/migrate the database:', err);
    process.exit(1);
  });
