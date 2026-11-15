/**
 * Dev-only i18n check: compares the key sets of sq and en (including plural
 * forms and array lengths) and logs any missing keys. Runs only when
 * import.meta.env.DEV or with ?debug=1; logs nothing in production.
 */
export function flattenKeys(obj, prefix = '', out = new Map()) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (Array.isArray(v)) out.set(key, `array(${v.length})`);
    else if (v && typeof v === 'object') flattenKeys(v, key, out);
    else out.set(key, typeof v);
  }
  return out;
}

export function compareDictionaries(dicts) {
  const langs = Object.keys(dicts);
  const flat = Object.fromEntries(langs.map(l => [l, flattenKeys(dicts[l])]));
  const all = new Set(langs.flatMap(l => [...flat[l].keys()]));
  const problems = [];
  for (const key of all) {
    const shapes = langs.map(l => flat[l].get(key));
    langs.forEach((l, i) => {
      if (shapes[i] === undefined) problems.push(`${l}: missing "${key}"`);
    });
    if (shapes.every(Boolean) && new Set(shapes).size > 1) {
      problems.push(`shape mismatch for "${key}": ${langs.map((l, i) => `${l}=${shapes[i]}`).join(', ')}`);
    }
  }
  return { total: all.size, problems };
}

export function runI18nCheck(dicts) {
  const debug = typeof location !== 'undefined' && new URLSearchParams(location.search).get('debug') === '1';
  const dev = Boolean(import.meta.env && import.meta.env.DEV);
  if (!dev && !debug) return;
  const { total, problems } = compareDictionaries(dicts);
  if (problems.length) {
    console.warn(`[i18n] ${problems.length} missing/mismatched key(s):\n` + problems.join('\n'));
  } else {
    console.info(`[i18n] key check: ${total} keys, 0 missing`);
  }
}
