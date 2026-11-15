/**
 * Database access (SQLite via the async `sqlite` + `sqlite3` packages).
 * All routes go through getDb(), so they do not depend on the driver.
 *
 * Migrations run on every boot and are idempotent:
 *   1. create missing tables (current schema)
 *   2. rebuild `cars` once if `price` is still NOT NULL (null = "ask for price")
 *   3. add missing columns, guarded by PRAGMA table_info
 *   4. indexes + idempotent data normalization (fuel/transmission keys, search text)
 */
const { open } = require('sqlite');
const sqlite3  = require('sqlite3');
const path     = require('path');
require('dotenv').config();

const { carSearchText } = require('./lib/fold');
const { normalizeFuel, normalizeTransmission } = require('./lib/enums');

/* `--db=./file.db` on the command line overrides DB_PATH (used by the dev:demo scripts) */
const argDb = process.argv.find(a => a.startsWith('--db='));
const DB_PATH = path.resolve(argDb ? argDb.slice(5) : (process.env.DB_PATH || './automk.db'));

const CARS_COLUMNS_SQL = `
  id             TEXT PRIMARY KEY,
  brand_slug     TEXT NOT NULL,
  brand          TEXT NOT NULL,
  model          TEXT NOT NULL,
  type           TEXT NOT NULL,
  year           INTEGER NOT NULL,
  km             INTEGER NOT NULL,
  price          REAL,
  currency       TEXT DEFAULT 'EUR',
  fuel           TEXT NOT NULL,
  transmission   TEXT NOT NULL,
  hp             INTEGER,
  acceleration   TEXT,
  top_speed      TEXT,
  colour         TEXT,
  status         TEXT NOT NULL DEFAULT 'available',
  arrival_date   TEXT,
  featured       INTEGER DEFAULT 0,
  description    TEXT,
  images         TEXT DEFAULT '[]',
  created_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
  code           TEXT,
  engine         TEXT,
  body_type      TEXT,
  drivetrain     TEXT,
  sold_at        TEXT,
  offer_price    REAL,
  offer_ends_at  TEXT,
  description_sq TEXT,
  description_en TEXT,
  features       TEXT DEFAULT '[]',
  search_text    TEXT
`;

const NEW_CAR_COLUMNS = [
  ['code', 'TEXT'], ['engine', 'TEXT'], ['body_type', 'TEXT'], ['drivetrain', 'TEXT'],
  ['sold_at', 'TEXT'], ['offer_price', 'REAL'], ['offer_ends_at', 'TEXT'],
  ['description_sq', 'TEXT'], ['description_en', 'TEXT'], ['features', "TEXT DEFAULT '[]'"],
  ['search_text', 'TEXT']
];

const NEW_LEAD_COLUMNS = [
  ['source', "TEXT DEFAULT 'website'"], ['lang', 'TEXT'], ['trade_in', 'TEXT'], ['finance', 'TEXT']
];

const NEW_BRAND_COLUMNS = [['models', 'TEXT']];

async function columns(db, table) {
  const rows = await db.all(`PRAGMA table_info(${table})`);
  return rows;
}

async function addMissingColumns(db, table, defs, log) {
  const existing = new Set((await columns(db, table)).map(c => c.name));
  for (const [name, type] of defs) {
    if (!existing.has(name)) {
      await db.exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${type}`);
      log.push(`added ${table}.${name}`);
    }
  }
}

/** Rebuild `cars` when `price` is NOT NULL (SQLite cannot drop a NOT NULL in place). */
async function rebuildCarsIfNeeded(db, log) {
  const cols = await columns(db, 'cars');
  const price = cols.find(c => c.name === 'price');
  if (!price || price.notnull !== 1) return;

  const newCols = CARS_COLUMNS_SQL.split('\n').map(l => l.trim().split(/\s+/)[0]).filter(Boolean);
  const common = cols.map(c => c.name).filter(n => newCols.includes(n));
  const list = common.join(', ');

  await db.exec('PRAGMA foreign_keys = OFF');
  try {
    await db.exec('BEGIN IMMEDIATE');
    await db.exec('DROP TABLE IF EXISTS cars_new');
    await db.exec(`CREATE TABLE cars_new (${CARS_COLUMNS_SQL})`);
    await db.exec(`INSERT INTO cars_new (${list}) SELECT ${list} FROM cars`);
    await db.exec('DROP TABLE cars');
    await db.exec('ALTER TABLE cars_new RENAME TO cars');
    await db.exec('COMMIT');
    log.push('rebuilt cars (price is now nullable)');
  } catch (err) {
    await db.exec('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    await db.exec('PRAGMA foreign_keys = ON');
  }
}

/** 'YYYY-MM-DD HH:MM:SS' (SQLite CURRENT_TIMESTAMP, UTC) → ISO string */
function dbTimeToIso(value) {
  if (!value) return new Date().toISOString();
  const s = String(value);
  const d = new Date(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s) ? s.replace(' ', 'T') + 'Z' : s);
  return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

async function normalizeData(db, log) {
  const rows = await db.all('SELECT id, brand, model, code, fuel, transmission, search_text, status, sold_at, updated_at, created_at FROM cars');
  let changed = 0;
  await db.exec('BEGIN');
  try {
    for (const r of rows) {
      const fuel = normalizeFuel(r.fuel);
      const transmission = normalizeTransmission(r.transmission);
      const search = carSearchText(r.brand, r.model, r.code);
      const soldAt = r.status === 'sold' && !r.sold_at ? dbTimeToIso(r.updated_at || r.created_at) : r.sold_at;
      if (fuel !== r.fuel || transmission !== r.transmission || search !== r.search_text || soldAt !== r.sold_at) {
        await db.run(
          'UPDATE cars SET fuel = ?, transmission = ?, search_text = ?, sold_at = ? WHERE id = ?',
          [fuel, transmission, search, soldAt, r.id]
        );
        changed++;
      }
    }
    await db.exec('COMMIT');
  } catch (err) {
    await db.exec('ROLLBACK').catch(() => {});
    throw err;
  }
  if (changed) log.push(`normalized ${changed} car row(s)`);
}

async function migrate(db) {
  const log = [];
  await db.exec(`
    CREATE TABLE IF NOT EXISTS brands (
      id   INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      logo TEXT NOT NULL,
      country TEXT NOT NULL,
      models TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS cars (${CARS_COLUMNS_SQL});
    CREATE TABLE IF NOT EXISTS model_brand_map (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      model_pattern TEXT NOT NULL,
      brand_slug    TEXT NOT NULL,
      brand_name    TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS leads (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      name         TEXT,
      phone        TEXT,
      email        TEXT,
      car_id       TEXT,
      preferred_car TEXT,
      date         TEXT,
      brands       TEXT,
      types        TEXT,
      budget_min   REAL,
      budget_max   REAL,
      max_km       INTEGER,
      year_from    INTEGER,
      year_to      INTEGER,
      transmission TEXT,
      fuel         TEXT,
      notes        TEXT,
      whatsapp     INTEGER DEFAULT 0,
      source       TEXT DEFAULT 'website',
      lang         TEXT,
      trade_in     TEXT,
      finance      TEXT,
      created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS admin_users (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      email         TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name          TEXT,
      created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await rebuildCarsIfNeeded(db, log);
  await addMissingColumns(db, 'cars', NEW_CAR_COLUMNS, log);
  await addMissingColumns(db, 'leads', NEW_LEAD_COLUMNS, log);
  await addMissingColumns(db, 'brands', NEW_BRAND_COLUMNS, log);

  await db.exec(`
    CREATE INDEX IF NOT EXISTS idx_cars_status ON cars(status);
    CREATE INDEX IF NOT EXISTS idx_cars_brand  ON cars(brand_slug);
    CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(created_at);
    CREATE INDEX IF NOT EXISTS idx_model_map_pattern ON model_brand_map(model_pattern, brand_slug);
  `);

  await normalizeData(db, log);
  return log;
}

let _dbPromise = null;

async function openAndMigrate() {
  const db = await open({ filename: DB_PATH, driver: sqlite3.Database });
  await db.exec('PRAGMA journal_mode = WAL');
  await db.exec('PRAGMA foreign_keys = ON');
  await db.exec('PRAGMA busy_timeout = 5000');
  const log = await migrate(db);
  if (log.length) console.log('[db] migrations: ' + log.join('; '));
  return db;
}

function getDb() {
  if (!_dbPromise) {
    _dbPromise = openAndMigrate().catch(err => {
      _dbPromise = null;
      throw err;
    });
  }
  return _dbPromise;
}

module.exports = { getDb, DB_PATH };
