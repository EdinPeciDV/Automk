/**
 * Every localStorage/sessionStorage access goes through here: try/catch with an
 * in-memory fallback, so the site fully works when storage throws (private
 * mode, blocked cookies, quota).
 */
export const KEYS = {
  favs: 'automk.favs',
  compare: 'automk.compare',
  muted: 'automk.muted',
  lang: 'automk.lang',
  introSeen: 'automk.introSeen'
};

const memory = { local: new Map(), session: new Map() };

function area(kind) {
  try {
    if (typeof window === 'undefined') return null;
    return kind === 'session' ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
}

export function getItem(key, kind = 'local') {
  if (memory[kind].has(key)) return memory[kind].get(key);
  try {
    const s = area(kind);
    return s ? s.getItem(key) : null;
  } catch {
    return null;
  }
}

export function setItem(key, value, kind = 'local') {
  const v = String(value);
  memory[kind].set(key, v);
  try {
    const s = area(kind);
    if (s) s.setItem(key, v);
  } catch {
    /* storage unavailable: the in-memory value applies for this page life */
  }
}

export function removeItem(key, kind = 'local') {
  memory[kind].delete(key);
  try {
    const s = area(kind);
    if (s) s.removeItem(key);
  } catch {
    /* ignore */
  }
}

export function getJSON(key, fallback, kind = 'local') {
  const raw = getItem(key, kind);
  if (raw == null) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function setJSON(key, value, kind = 'local') {
  setItem(key, JSON.stringify(value), kind);
}
