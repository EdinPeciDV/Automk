/**
 * Presentation build helper: snapshots the running API (brands + every car,
 * sold ones included) into web/demo/demo-data.json. A build made with
 * VITE_DEMO_DATA=1 then serves this snapshot instead of calling an API, so it
 * can be hosted as a static site before the backend is deployed.
 *
 *   cd server && npm run start:demo
 *   cd web && npm run demo:snapshot && npm run build:demo
 *
 * Normal builds (VITE_DEMO_DATA unset) never include this file.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const API = (process.env.SNAPSHOT_API || 'http://localhost:3000/api').replace(/\/+$/, '');
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../demo/demo-data.json');

const get = async p => {
  const res = await fetch(API + p);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${p}`);
  return res.json();
};

const [brands, cars] = await Promise.all([get('/brands'), get('/cars?status=all')]);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ generatedAt: new Date().toISOString(), brands, cars }, null, 1) + '\n');
console.log(`Snapshot: ${brands.length} brands, ${cars.length} cars → ${path.relative(process.cwd(), out)}`);
