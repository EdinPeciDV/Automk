import { useSyncExternalStore } from 'react';

export const MQ = {
  phone: '(max-width: 743px)',
  tabletUp: '(min-width: 744px)',
  desktop: '(min-width: 1024px)',
  wide: '(min-width: 1440px)',
  finePointer: '(hover: hover) and (pointer: fine)',
  portraitVideo: '(max-width: 743px), (max-aspect-ratio: 3/4)'
};

const cache = new Map();

function getMql(query) {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null;
  if (!cache.has(query)) cache.set(query, window.matchMedia(query));
  return cache.get(query);
}

export function matches(query) {
  const m = getMql(query);
  return m ? m.matches : false;
}

export function useMediaQuery(query) {
  return useSyncExternalStore(
    listener => {
      const m = getMql(query);
      if (!m) return () => {};
      if (typeof m.addEventListener === 'function') {
        m.addEventListener('change', listener);
        return () => m.removeEventListener('change', listener);
      }
      m.addListener(listener);
      return () => m.removeListener(listener);
    },
    () => matches(query),
    () => false
  );
}
