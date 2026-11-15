/**
 * prefers-reduced-motion, read once at boot and kept live through its change event.
 */
import { useSyncExternalStore } from 'react';

const mq = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : null;

let reduced = mq ? mq.matches : false;
const listeners = new Set();

if (mq) {
  const onChange = e => {
    reduced = e.matches;
    listeners.forEach(l => l());
  };
  if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onChange);
  else if (typeof mq.addListener === 'function') mq.addListener(onChange);
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function prefersReducedMotion() {
  return reduced;
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => reduced, () => false);
}

/** navigator.connection.saveData */
export function prefersSaveData() {
  try {
    return Boolean(typeof navigator !== 'undefined' && navigator.connection && navigator.connection.saveData);
  } catch {
    return false;
  }
}
