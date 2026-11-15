/**
 * Seed script — runs ONLY through `npm run seed` (never on boot, build or deploy).
 *
 *   npm run seed                    admin user + brands + model map (idempotent),
 *                                   then the demo cars IF the cars table is empty
 *   npm run seed -- --no-demo       only the idempotent steps; never touches cars
 *   npm run seed -- --force         insert/replace the demo-* cars even if other cars exist
 *                                   (never touches any non-demo row)
 *   npm run seed -- --remove-demo   delete only the demo-* cars
 *   --db=./file.db                  use another database file (overrides DB_PATH)
 *
 * Demo photos: when SUPABASE_URL/SUPABASE_SERVICE_KEY are set, the six showroom
 * photos are uploaded once (upsert) to car-images/demo/ and their absolute public
 * URLs are stored, so they display in both the web and /admin. Otherwise the
 * site-relative /showroom/… paths are stored (they resolve on the web origin only).
 */
require('dotenv').config();
const path   = require('path');
const fs     = require('fs');
const bcrypt = require('bcryptjs');
const { getDb, DB_PATH } = require('./db');
const { carSearchText } = require('./lib/fold');
const { normalizeFuel, normalizeTransmission } = require('./lib/enums');
const supa = require('./lib/supabase');

const args = new Set(process.argv.slice(2));
const NO_DEMO = args.has('--no-demo');
const FORCE = args.has('--force');
const REMOVE_DEMO = args.has('--remove-demo');

const SEED_DIR = path.resolve(__dirname, '../seed');
const SHOWROOM_DIR = path.resolve(__dirname, '../../web/public/showroom');
const DAY = 24 * 60 * 60 * 1000;

const MODEL_MAP = [
  ['Golf','volkswagen','Volkswagen'],['Arteon','volkswagen','Volkswagen'],
  ['Touareg','volkswagen','Volkswagen'],['Passat','volkswagen','Volkswagen'],
  ['Polo','volkswagen','Volkswagen'],['Tiguan','volkswagen','Volkswagen'],
  ['ID.4','volkswagen','Volkswagen'],['ID.3','volkswagen','Volkswagen'],
  ['M2','bmw','BMW'],['M3','bmw','BMW'],['M4','bmw','BMW'],
  ['M5','bmw','BMW'],['M8','bmw','BMW'],
  ['X3','bmw','BMW'],['X4','bmw','BMW'],['X5','bmw','BMW'],
  ['X6','bmw','BMW'],['X7','bmw','BMW'],['XM','bmw','BMW'],
  ['i4','bmw','BMW'],['i5','bmw','BMW'],['i7','bmw','BMW'],['iX','bmw','BMW'],
  ['3 Series','bmw','BMW'],['5 Series','bmw','BMW'],['7 Series','bmw','BMW'],['8 Series','bmw','BMW'],
  ['Z4','bmw','BMW'],
  ['AMG GT','mercedes-benz','Mercedes-Benz'],
  ['C-Class','mercedes-benz','Mercedes-Benz'],['E-Class','mercedes-benz','Mercedes-Benz'],
  ['S-Class','mercedes-benz','Mercedes-Benz'],['G-Class','mercedes-benz','Mercedes-Benz'],
  ['GLE','mercedes-benz','Mercedes-Benz'],['GLS','mercedes-benz','Mercedes-Benz'],
  ['GLC','mercedes-benz','Mercedes-Benz'],['CLA','mercedes-benz','Mercedes-Benz'],
  ['CLS','mercedes-benz','Mercedes-Benz'],['SL','mercedes-benz','Mercedes-Benz'],
  ['EQS','mercedes-benz','Mercedes-Benz'],['EQE','mercedes-benz','Mercedes-Benz'],
  ['S 580','mercedes-benz','Mercedes-Benz'],
  ['R8','audi','Audi'],['A4','audi','Audi'],['A6','audi','Audi'],['A8','audi','Audi'],
  ['Q5','audi','Audi'],['Q7','audi','Audi'],['Q8','audi','Audi'],
  ['RS3','audi','Audi'],['RS4','audi','Audi'],['RS5','audi','Audi'],
  ['RS6','audi','Audi'],['RS Q8','audi','Audi'],['e-tron','audi','Audi'],['TT','audi','Audi'],
  ['Giulia','alfa-romeo','Alfa Romeo'],['Stelvio','alfa-romeo','Alfa Romeo'],
  ['Tonale','alfa-romeo','Alfa Romeo'],['4C','alfa-romeo','Alfa Romeo'],
  ['Huracan','lamborghini','Lamborghini'],['Huracán','lamborghini','Lamborghini'],
  ['Urus','lamborghini','Lamborghini'],['Revuelto','lamborghini','Lamborghini'],
  ['Aventador','lamborghini','Lamborghini'],
  ['Roma','ferrari','Ferrari'],['SF90','ferrari','Ferrari'],
  ['812','ferrari','Ferrari'],['Purosangue','ferrari','Ferrari'],
  ['F8','ferrari','Ferrari'],['296','ferrari','Ferrari'],
  ['Portofino','ferrari','Ferrari'],
  ['911','porsche','Porsche'],['918','porsche','Porsche'],
  ['Taycan','porsche','Porsche'],['Cayenne','porsche','Porsche'],
  ['Panamera','porsche','Porsche'],['Macan','porsche','Porsche'],['718','porsche','Porsche'],
  ['MC20','maserati','Maserati'],['Quattroporte','maserati','Maserati'],
  ['Ghibli','maserati','Maserati'],['Levante','maserati','Maserati'],
  ['GranTurismo','maserati','Maserati'],['Grecale','maserati','Maserati'],
  ['Continental GT','bentley','Bentley'],['Bentayga','bentley','Bentley'],
  ['Flying Spur','bentley','Bentley'],['Mulsanne','bentley','Bentley'],
  ['Ghost','rolls-royce','Rolls-Royce'],['Cullinan','rolls-royce','Rolls-Royce'],
  ['Phantom','rolls-royce','Rolls-Royce'],['Wraith','rolls-royce','Rolls-Royce'],
  ['Dawn','rolls-royce','Rolls-Royce'],['Spectre','rolls-royce','Rolls-Royce'],
  ['DB12','aston-martin','Aston Martin'],['DB11','aston-martin','Aston Martin'],
  ['Vantage','aston-martin','Aston Martin'],['DBX','aston-martin','Aston Martin'],
  ['DBS','aston-martin','Aston Martin'],['Valkyrie','aston-martin','Aston Martin'],
  ['720S','mclaren','McLaren'],['765LT','mclaren','McLaren'],
  ['Artura','mclaren','McLaren'],['600LT','mclaren','McLaren'],
  ['P1','mclaren','McLaren'],['Senna','mclaren','McLaren'],
  ['Range Rover','land-rover','Land Rover'],['Defender','land-rover','Land Rover'],
  ['Discovery','land-rover','Land Rover'],
  ['Model S','tesla','Tesla'],['Model 3','tesla','Tesla'],
  ['Model X','tesla','Tesla'],['Model Y','tesla','Tesla'],
  ['Roadster','tesla','Tesla'],['Cybertruck','tesla','Tesla'],
];

const readJson = f => JSON.parse(fs.readFileSync(path.join(SEED_DIR, f), 'utf8'));

/** 'YYYY-MM-DD HH:MM:SS' (same format as SQLite CURRENT_TIMESTAMP, UTC) */
const sqlTime = ms => new Date(ms).toISOString().replace('T', ' ').slice(0, 19);

function isoEndOfDay(v) {
  if (v == null || v === '') return null;
  const s = String(v);
  const d = /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(s + 'T23:59:59.999Z') : new Date(s);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

async function seedIdempotent(db, summary) {
  /* admin user */
  const email    = process.env.ADMIN_EMAIL    || 'admin@automk.com';
  const password = process.env.ADMIN_PASSWORD || 'AutoMk2024!';
  const existing = await db.get('SELECT id FROM admin_users WHERE email = ?', [email]);
  if (existing) {
    summary.push(`admin user ${email}: already exists (unchanged)`);
  } else {
    await db.run('INSERT INTO admin_users (email,password_hash,name) VALUES (?,?,?)',
      [email, bcrypt.hashSync(password, 12), 'AutoMk Admin']);
    summary.push(`admin user ${email}: created`);
  }

  /* brands (insert if missing) */
  const brands = readJson('brands.json');
  let added = 0;
  for (const b of brands) {
    const r = await db.run(
      'INSERT OR IGNORE INTO brands (slug,name,logo,country,models) VALUES (?,?,?,?,?)',
      [b.slug, b.name, b.logo, b.country, JSON.stringify(b.models || [])]
    );
    added += r.changes || 0;
  }
  summary.push(`brands: ${added} added, ${brands.length - added} already present`);

  /* model → brand map (insert if missing; the table has no unique key) */
  let mapped = 0;
  for (const [pattern, slug, name] of MODEL_MAP) {
    const row = await db.get('SELECT id FROM model_brand_map WHERE model_pattern = ? AND brand_slug = ?', [pattern, slug]);
    if (!row) {
      await db.run('INSERT INTO model_brand_map (model_pattern,brand_slug,brand_name) VALUES (?,?,?)', [pattern, slug, name]);
      mapped++;
    }
  }
  summary.push(`model map: ${mapped} added, ${MODEL_MAP.length - mapped} already present`);
}

/** Map '/showroom/<file>' → absolute Supabase URL under demo/ (or keep the relative path). */
async function resolveDemoImages(summary) {
  const files = fs.existsSync(SHOWROOM_DIR) ? fs.readdirSync(SHOWROOM_DIR).filter(f => /\.(jpe?g|png|webp)$/i.test(f)) : [];
  const map = new Map();
  if (!supa.isConfigured()) {
    console.warn('WARNING: Supabase is not configured. Demo photos are stored as site-relative /showroom/… paths:');
    console.warn('         they display on the web site, but previews of those demo rows in /admin will be broken.');
    summary.push('demo photos: Supabase not configured → relative /showroom/ paths (admin previews broken)');
    return map;
  }
  try {
    for (const f of files) {
      const buf = fs.readFileSync(path.join(SHOWROOM_DIR, f));
      const type = /\.png$/i.test(f) ? 'image/png' : /\.webp$/i.test(f) ? 'image/webp' : 'image/jpeg';
      const url = await supa.upsertObject(supa.DEMO_PREFIX + f, buf, type);
      map.set('/showroom/' + f, url);
    }
    summary.push(`demo photos: ${map.size} uploaded (upsert) to car-images/${supa.DEMO_PREFIX}`);
  } catch (err) {
    console.warn('WARNING: uploading demo photos to Supabase failed (' + err.message + ').');
    console.warn('         Falling back to site-relative /showroom/… paths; admin previews of demo rows will be broken.');
    summary.push('demo photos: upload failed → relative /showroom/ paths (admin previews broken)');
    map.clear();
  }
  return map;
}

async function seedDemoCars(db, summary) {
  const total = (await db.get('SELECT COUNT(*) AS n FROM cars')).n;
  if (total > 0 && !FORCE) {
    summary.push(`demo cars: REFUSED — the cars table already has ${total} row(s). ` +
      'Use --force to insert/replace only the demo-* rows, or --no-demo to skip cars.');
    return false;
  }

  const cars = readJson('cars.json');
  const brandNames = new Map((await db.all('SELECT slug, name FROM brands')).map(b => [b.slug, b.name]));
  const images = await resolveDemoImages(summary);
  const now = Date.now();

  await db.exec('BEGIN');
  try {
    let i = 0;
    for (const c of cars) {
      if (!String(c.id).startsWith('demo-')) throw new Error(`fixture id must start with demo-: ${c.id}`);
      i++;
      const createdMs = c.createdDaysAgo != null ? now - c.createdDaysAgo * DAY : now - (90 * DAY + i * 3600 * 1000);
      const soldAt = c.status === 'sold'
        ? new Date(c.soldDaysAgo != null ? now - c.soldDaysAgo * DAY : createdMs + 30 * DAY).toISOString()
        : null;
      const brand = brandNames.get(c.brandSlug) || c.brand;
      const imgs = (c.images || []).map(u => images.get(u) || u);
      await db.run(`
        INSERT OR REPLACE INTO cars
          (id,brand_slug,brand,model,type,year,km,price,currency,fuel,transmission,hp,acceleration,top_speed,colour,
           status,arrival_date,featured,description,images,created_at,updated_at,
           code,engine,body_type,drivetrain,sold_at,offer_price,offer_ends_at,description_sq,description_en,features,search_text)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, [
        c.id, c.brandSlug, brand, c.model, c.type, c.year, c.km,
        c.price == null ? null : c.price, c.currency || 'EUR',
        normalizeFuel(c.fuel), normalizeTransmission(c.transmission),
        c.hp ?? null, c.acceleration ?? null, c.topSpeed ?? null, c.colour ?? null,
        c.status || 'available', c.arrivalDate ?? null, c.featured ? 1 : 0, c.description ?? null,
        JSON.stringify(imgs), sqlTime(createdMs), sqlTime(createdMs),
        c.code ?? null, c.engine ?? null, c.bodyType ?? null, c.drivetrain ?? null, soldAt,
        c.offerPrice ?? null, isoEndOfDay(c.offerEndsAt), c.descriptionSq ?? null, c.descriptionEn ?? null,
        JSON.stringify(c.features || []), carSearchText(brand, c.model, c.code)
      ]);
    }
    await db.exec('COMMIT');
  } catch (err) {
    await db.exec('ROLLBACK').catch(() => {});
    throw err;
  }
  summary.push(`demo cars: ${cars.length} inserted/replaced (ids demo-*)${total > 0 ? `; ${total} existing row(s) left untouched` : ''}`);
  return true;
}

async function main() {
  const db = await getDb();
  const summary = [`database: ${DB_PATH}`];
  let exitCode = 0;

  if (REMOVE_DEMO) {
    const r = await db.run("DELETE FROM cars WHERE id LIKE 'demo-%'");
    summary.push(`removed ${r.changes || 0} demo-* car(s); no other row was touched; photos under demo/ are kept`);
  } else {
    await seedIdempotent(db, summary);
    if (NO_DEMO) {
      summary.push('demo cars: skipped (--no-demo)');
    } else if (!(await seedDemoCars(db, summary))) {
      exitCode = 1;
    }
  }

  console.log('\nSeed summary');
  for (const line of summary) console.log('  • ' + line);
  await db.close();
  process.exit(exitCode);
}

main().catch(err => { console.error(err); process.exit(1); });
