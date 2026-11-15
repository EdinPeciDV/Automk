/**
 * Parity check: GET /api/cars (server SQL) vs filterCars (web/src/lib/filters.js).
 *
 * Needs a running API with the seeded database, e.g.
 *   cd server && npm run seed:demo && npm run start:demo
 *   cd web && npm run parity                      (API at http://localhost:3000/api)
 *   PARITY_API=https://host/api npm run parity    (another API)
 *
 * Fetches the full set with ?status=all, then for every filter case × sort key
 * compares the API's ids (in order) with filterCars on that set.
 * Exits non-zero on any mismatch.
 */
import { normalizeCar } from '../src/lib/normalize.js';
import { filterCars, SORT_KEYS } from '../src/lib/filters.js';

const API = (process.env.PARITY_API || 'http://localhost:3000/api').replace(/\/+$/, '');

async function get(params) {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`${API}/cars${qs ? '?' + qs : ''}`);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${qs}`);
  return { cars: await res.json(), total: Number(res.headers.get('x-total-count')) };
}

const CASES = [
  {},
  { status: 'all' }, { status: 'sold' }, { status: 'reserved,arriving' }, { status: 'available' },
  { q: 'urus' }, { q: 'HURACAN' }, { q: 'huracán' }, { q: 'bmw m' }, { q: '8099' }, { q: 'zzz-no-match' }, { q: 'rs' },
  { brand: 'bmw' }, { brand: 'porsche,ferrari' }, { brand: 'all' },
  { type: 'suv' }, { type: 'sports,gt' },
  { model: 'Urus SE' }, { model: 'M2,M5' },
  { bodyType: 'suv' }, { bodyType: 'coupe,wagon' },
  { fuel: 'diesel' }, { fuel: 'Petrol' }, { fuel: 'phev,electric' }, { fuel: 'any' },
  { transmission: 'manual' }, { transmission: 'automatic' },
  { minKm: '5000' }, { maxKm: '10000' }, { minKm: '5000', maxKm: '30000' },
  { minPrice: '100000' }, { maxPrice: '150000' }, { minPrice: '120000', maxPrice: '145000' },
  { withPrice: '1' }, { offer: '1' },
  { yearFrom: '2024' }, { yearTo: '2023' }, { yearFrom: '2023', yearTo: '2024' },
  { ids: 'demo-lb2,demo-fe3,demo-urus-se,missing' },
  { ids: 'demo-lb2,demo-fe3', status: 'all' },
  { brand: 'lamborghini', fuel: 'phev', withPrice: '1' },
  { bodyType: 'suv', fuel: 'diesel,petrol', minKm: '1000', maxKm: '40000' },
  { q: 'porsche', transmission: 'manual' },
  { offer: '1', maxPrice: '140000' },
  { status: 'all', withPrice: '1', yearFrom: '2023' },
  { brand: 'mercedes-benz', bodyType: 'suv', minPrice: '100000' },
  { minPrice: 'abc', maxKm: '' }
];
const SORTS = [undefined, ...SORT_KEYS];

const { cars: rawAll } = await get({ status: 'all' });
const now = Date.now();
const all = rawAll.map(c => normalizeCar(c, now));
console.log(`Parity: ${all.length} cars from ${API}\n`);

let pass = 0;
let fail = 0;
for (const c of CASES) {
  for (const sort of SORTS) {
    const params = sort ? { ...c, sort } : { ...c };
    const label = JSON.stringify(params);
    try {
      const api = await get(params);
      const apiIds = api.cars.map(x => x.id);
      const localIds = filterCars(all, params).map(x => x.id);
      const ok = apiIds.length === localIds.length && apiIds.every((id, i) => id === localIds[i]) && api.total === localIds.length;
      if (ok) { pass++; console.log(`  pass  ${label}  (${apiIds.length})`); }
      else {
        fail++;
        console.log(`  FAIL  ${label}`);
        console.log(`        api   (${apiIds.length}, total ${api.total}): ${apiIds.join(',')}`);
        console.log(`        local (${localIds.length}): ${localIds.join(',')}`);
      }
    } catch (err) {
      fail++;
      console.log(`  FAIL  ${label}: ${err.message}`);
    }
  }
}

/* paging: pages of the API concatenate to the unpaged result */
try {
  const full = (await get({ sort: 'latest' })).cars.map(x => x.id);
  const p1 = (await get({ sort: 'latest', page: '1', limit: '24' })).cars.map(x => x.id);
  const p2 = (await get({ sort: 'latest', page: '2', limit: '24' })).cars.map(x => x.id);
  const p3 = (await get({ sort: 'latest', page: '3', limit: '24' })).cars.map(x => x.id);
  const ok = [...p1, ...p2, ...p3].join() === full.join();
  ok ? pass++ : fail++;
  console.log(`  ${ok ? 'pass' : 'FAIL'}  paging page=1..3&limit=24 concatenates to the full list`);
} catch (err) {
  fail++;
  console.log(`  FAIL  paging: ${err.message}`);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
