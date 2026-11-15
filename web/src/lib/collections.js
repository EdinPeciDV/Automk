/**
 * Favourites (automk.favs) and compare (automk.compare, max 3), persisted
 * through storage.js and shared via useSyncExternalStore.
 */
import { useSyncExternalStore } from 'react';
import { KEYS, getJSON, setJSON } from './storage.js';

function createListStore(key, max) {
  let ids = (() => {
    const v = getJSON(key, []);
    return Array.isArray(v) ? v.filter(x => typeof x === 'string').slice(0, max) : [];
  })();
  const listeners = new Set();
  const emit = () => listeners.forEach(l => l());
  const save = next => {
    ids = next;
    setJSON(key, ids);
    emit();
  };

  return {
    max,
    get: () => ids,
    has: id => ids.includes(id),
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    /** @returns {'added'|'removed'|'full'} */
    toggle(id) {
      if (ids.includes(id)) {
        save(ids.filter(x => x !== id));
        return 'removed';
      }
      if (ids.length >= max) return 'full';
      save([...ids, id]);
      return 'added';
    },
    remove(id) {
      if (ids.includes(id)) save(ids.filter(x => x !== id));
    },
    clear() {
      if (ids.length) save([]);
    }
  };
}

export const favsStore = createListStore(KEYS.favs, 200);
export const compareStore = createListStore(KEYS.compare, 3);

export function useFavIds() {
  return useSyncExternalStore(favsStore.subscribe, favsStore.get, favsStore.get);
}

export function useCompareIds() {
  return useSyncExternalStore(compareStore.subscribe, compareStore.get, compareStore.get);
}
