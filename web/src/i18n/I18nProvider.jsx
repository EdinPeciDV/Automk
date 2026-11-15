import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import sq from './sq.js';
import en from './en.js';
import { KEYS, getItem, setItem } from '../lib/storage.js';
import { fmtDate, fmtKm, fmtNumber, fmtPrice, parseYearMonth } from '../lib/format.js';

export const DICTIONARIES = { sq, en };
export const LANGS = ['sq', 'en'];

const I18nContext = createContext(null);

function lookup(dict, key) {
  let node = dict;
  for (const part of key.split('.')) {
    if (node == null || typeof node !== 'object') return undefined;
    node = node[part];
  }
  return node;
}

function interpolate(str, vars) {
  if (!vars) return str;
  return str.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? String(vars[k]) : m));
}

function pluralRules(lang) {
  try {
    return new Intl.PluralRules(lang);
  } catch {
    return new Intl.PluralRules('en');
  }
}

/** A saved, valid language ('sq' | 'en'), or null (legacy values such as 'sr' count as unset). */
export function savedLang() {
  const v = getItem(KEYS.lang);
  return v === 'sq' || v === 'en' ? v : null;
}

function applyToDocument(lang) {
  const root = document.documentElement;
  root.lang = lang;
  root.classList.remove('lang-sq', 'lang-en');
  root.classList.add('lang-' + lang);
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => savedLang() || 'sq');

  const setLang = useCallback(next => {
    if (!LANGS.includes(next)) return;
    setItem(KEYS.lang, next);
    applyToDocument(next);
    setLangState(next);
  }, []);

  const value = useMemo(() => {
    const dict = DICTIONARIES[lang];
    const rules = pluralRules(lang);

    const t = (key, vars) => {
      const v = lookup(dict, key);
      if (typeof v === 'string') return interpolate(v, vars);
      return key;
    };

    const plural = (key, n, vars) => {
      const node = lookup(dict, key);
      if (!node || typeof node !== 'object') return key;
      const form = rules.select(Number(n));
      const str = node[form] ?? node.other;
      return interpolate(String(str), { n: fmtNumber(n, lang), ...vars });
    };

    const list = key => {
      const v = lookup(dict, key);
      return Array.isArray(v) ? v : [];
    };

    const enumLabel = (group, key) => {
      if (key == null || key === '') return '';
      const v = lookup(dict, `enums.${group}.${key}`);
      return typeof v === 'string' ? v : String(key);
    };

    const fmtMonth = value => {
      const ym = parseYearMonth(value);
      return ym ? dict.date.months[ym.month] : '';
    };

    return {
      lang,
      setLang,
      t,
      plural,
      list,
      enumLabel,
      fmtNumber: n => fmtNumber(n, lang),
      fmtPrice: n => fmtPrice(n, lang),
      fmtKm: n => fmtKm(n, lang),
      fmtDate: v => fmtDate(v, lang, dict.date.months),
      fmtMonth
    };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}
