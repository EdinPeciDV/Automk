import { useCallback, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { list } from './filters.js';

/**
 * Inventory filter state lives in the URL (the single source of truth):
 * q, brand, model, minPrice, maxPrice, yearFrom, yearTo, minKm, maxKm, fuel,
 * bodyType, transmission, withPrice, offer, ids, sort.
 * Defaults and empty values are omitted, so a plain /vetura stays clean.
 * Every update passes preventScrollReset, so filtering never jumps to the top.
 */
export const PARAM_KEYS = [
  'q', 'brand', 'model', 'minPrice', 'maxPrice', 'yearFrom', 'yearTo', 'minKm', 'maxKm',
  'fuel', 'bodyType', 'transmission', 'withPrice', 'offer', 'ids', 'sort'
];
export const DEFAULT_SORT = 'latest';
export const SORT_OPTIONS = [
  ['latest', 'vehicles.sortLatest'],
  ['price_asc', 'vehicles.sortPriceAsc'],
  ['price_desc', 'vehicles.sortPriceDesc'],
  ['year_desc', 'vehicles.sortYearDesc'],
  ['year_asc', 'vehicles.sortYearAsc'],
  ['km_asc', 'vehicles.sortKmAsc'],
  ['hp_desc', 'vehicles.sortHpDesc']
];
const LIST_KEYS = ['brand', 'model', 'fuel', 'bodyType', 'transmission', 'ids'];

export function useInventoryParams() {
  const [searchParams, setSearchParams] = useSearchParams();
  const session = useRef({ timer: 0, active: false });

  const filters = useMemo(() => {
    const f = {};
    for (const key of PARAM_KEYS) {
      const v = searchParams.get(key);
      if (v != null && v !== '') f[key] = v;
    }
    if (!SORT_OPTIONS.some(([k]) => k === f.sort)) f.sort = DEFAULT_SORT;
    return f;
  }, [searchParams]);

  /** savedView: /vetura?ids=… (present even when empty) */
  const savedView = searchParams.has('ids');

  const build = useCallback(patch => {
    const next = new URLSearchParams();
    const merged = { ...filters, ...patch };
    for (const key of PARAM_KEYS) {
      let v = merged[key];
      if (Array.isArray(v)) v = v.filter(Boolean).join(',');
      if (v == null || v === '' || v === false) {
        if (key === 'ids' && savedView && !(key in patch)) next.set('ids', '');
        continue;
      }
      if (key === 'sort' && v === DEFAULT_SORT) continue;
      next.set(key, v === true ? '1' : String(v));
    }
    return next;
  }, [filters, savedView]);

  /** Discrete change: one history entry. */
  const update = useCallback(patch => {
    session.current.active = false;
    setSearchParams(build(patch), { preventScrollReset: true });
  }, [build, setSearchParams]);

  /**
   * Continuous change (slider drag, typing): the first change of a burst pushes
   * one entry, the rest replace it; the burst ends ~300ms after the last change.
   * Back therefore returns to the state before the drag.
   */
  const updateLive = useCallback(patch => {
    const s = session.current;
    setSearchParams(build(patch), { preventScrollReset: true, replace: s.active });
    s.active = true;
    clearTimeout(s.timer);
    s.timer = window.setTimeout(() => { s.active = false; }, 300);
  }, [build, setSearchParams]);

  const toggleInList = useCallback((key, value) => {
    const current = list(filters[key]);
    const next = current.includes(value) ? current.filter(v => v !== value) : [...current, value];
    const patch = { [key]: next };
    if (key === 'brand' && !next.length) patch.model = '';
    update(patch);
  }, [filters, update]);

  const clearAll = useCallback(() => {
    const keep = { sort: filters.sort };
    const next = new URLSearchParams();
    if (keep.sort !== DEFAULT_SORT) next.set('sort', keep.sort);
    if (savedView) next.set('ids', filters.ids || '');
    session.current.active = false;
    setSearchParams(next, { preventScrollReset: true });
  }, [filters, savedView, setSearchParams]);

  return { filters, update, updateLive, toggleInList, clearAll, savedView, listOf: key => (LIST_KEYS.includes(key) ? list(filters[key]) : []) };
}
