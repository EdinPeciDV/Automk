/**
 * Supabase Storage helpers. The client is created lazily, so the API boots
 * (and serves read-only data) even when SUPABASE_URL / SUPABASE_SERVICE_KEY
 * are not configured; only uploads/deletes then fail with a clear message.
 */
const path = require('path');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const BUCKET = 'car-images';
const DEMO_PREFIX = 'demo/';

let _client = null;

function isConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY);
}

function client() {
  if (!isConfigured()) {
    throw new Error('Supabase is not configured (SUPABASE_URL / SUPABASE_SERVICE_KEY)');
  }
  if (!_client) {
    _client = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, {
      auth: { persistSession: false }
    });
  }
  return _client;
}

function publicUrl(objectPath) {
  return client().storage.from(BUCKET).getPublicUrl(objectPath).data.publicUrl;
}

/** Upload a multer file (memory storage) under a unique name; returns its public URL. */
async function uploadFile(file) {
  const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
  const objectPath = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;
  const { error } = await client().storage
    .from(BUCKET)
    .upload(objectPath, file.buffer, { contentType: file.mimetype, upsert: false });
  if (error) throw new Error('Supabase upload failed: ' + error.message);
  return publicUrl(objectPath);
}

/** Upload (upsert) a buffer to a fixed object path; returns its public URL. */
async function upsertObject(objectPath, buffer, contentType) {
  const { error } = await client().storage
    .from(BUCKET)
    .upload(objectPath, buffer, { contentType, upsert: true });
  if (error) throw new Error('Supabase upload failed: ' + error.message);
  return publicUrl(objectPath);
}

/**
 * The object path inside `car-images` for a public URL of THIS project,
 * e.g. https://x.supabase.co/storage/v1/object/public/car-images/a/b.jpg → 'a/b.jpg'.
 * Returns null for URLs of other hosts/buckets and for site-relative paths.
 */
function objectPathFromUrl(url) {
  try {
    const u = new URL(url);
    const base = new URL(process.env.SUPABASE_URL);
    if (u.host !== base.host) return null;
    const marker = `/storage/v1/object/public/${BUCKET}/`;
    const i = u.pathname.indexOf(marker);
    if (i === -1) return null;
    const p = decodeURIComponent(u.pathname.slice(i + marker.length));
    return p || null;
  } catch { return null; }
}

/** Delete car photos by URL. Objects under demo/ are shared and never deleted. */
async function deleteByUrls(urls) {
  if (!isConfigured()) return;
  const paths = (urls || [])
    .map(objectPathFromUrl)
    .filter(p => p && !p.startsWith(DEMO_PREFIX));
  if (paths.length) await client().storage.from(BUCKET).remove(paths);
}

module.exports = { BUCKET, DEMO_PREFIX, isConfigured, uploadFile, upsertObject, deleteByUrls, objectPathFromUrl };
