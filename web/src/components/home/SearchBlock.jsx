import { useId, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button, { Eyebrow } from '../Button.jsx';
import BrandMark from '../BrandMark.jsx';
import Icon from '../Icon.jsx';
import { LeadDialog } from '../LeadForm.jsx';
import { fold, queryTokens } from '../../lib/fold.js';
import { sortCars } from '../../lib/filters.js';
import { useI18n } from '../../i18n/I18nProvider.jsx';

/** Brand + model suggestions over the cached non-sold set. */
function buildSuggestions(q, cars, brands) {
  const tokens = queryTokens(q);
  if (!tokens.length || !cars) return [];
  const matches = text => { const f = fold(text); return tokens.every(tk => f.includes(tk)); };
  const out = [];
  const brandCounts = new Map();
  const models = new Map();
  for (const c of cars) {
    brandCounts.set(c.brandSlug, (brandCounts.get(c.brandSlug) || 0) + 1);
    const key = c.brandSlug + '|' + c.model;
    const m = models.get(key) || { type: 'model', slug: c.brandSlug, brand: c.brand, model: c.model, count: 0 };
    m.count++;
    models.set(key, m);
  }
  for (const b of brands || []) {
    const count = brandCounts.get(b.slug) || 0;
    if (count && matches(b.name)) out.push({ type: 'brand', slug: b.slug, label: b.name, count });
  }
  const modelHits = [...models.values()].filter(m => matches(`${m.brand} ${m.model}`)).sort((a, b) => b.count - a.count || a.model.localeCompare(b.model));
  return [...out.slice(0, 3), ...modelHits.slice(0, 7 - Math.min(out.length, 3)).map(m => ({ ...m, label: `${m.brand} ${m.model}` }))];
}

export default function SearchBlock({ cars, brands }) {
  const { t, plural, fmtNumber } = useI18n();
  const navigate = useNavigate();
  const uid = useId();
  const listId = `${uid}-list`;
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [leadOpen, setLeadOpen] = useState(false);
  const inputRef = useRef(null);

  const suggestions = useMemo(() => buildSuggestions(q, cars, brands), [q, cars, brands]);
  const showList = open && q.trim().length > 0;

  const placeholder = useMemo(() => {
    if (!cars || !cars.length) return t('search.placeholderEmpty');
    const names = [];
    for (const c of sortCars(cars, 'featured')) {
      if (!names.includes(c.model)) names.push(c.model);
      if (names.length === 3) break;
    }
    return t('search.placeholder', { count: fmtNumber(cars.length), models: names.join(', ') });
  }, [cars, t, fmtNumber]);

  const topBrands = useMemo(
    () => (brands || []).filter(b => b.carCount > 0).sort((a, b) => b.carCount - a.carCount || a.name.localeCompare(b.name)).slice(0, 5),
    [brands]
  );

  const pick = s => {
    setOpen(false);
    if (s.type === 'brand') navigate(`/vetura?brand=${encodeURIComponent(s.slug)}`);
    else navigate(`/vetura?brand=${encodeURIComponent(s.slug)}&model=${encodeURIComponent(s.model)}`);
  };

  const submitSearch = () => {
    const query = q.trim();
    navigate(query ? `/vetura?q=${encodeURIComponent(query)}` : '/vetura');
  };

  const onKeyDown = e => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive(a => Math.min(a + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(a => Math.max(a - 1, -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (showList && active >= 0 && suggestions[active]) pick(suggestions[active]);
      else submitSearch();
    } else if (e.key === 'Escape') {
      if (showList) { e.preventDefault(); setOpen(false); setActive(-1); }
      else if (q) { e.preventDefault(); setQ(''); }
    }
  };

  return (
    <section className="section" aria-labelledby={`${uid}-title`}>
      <div className="container-site">
        <div className="reveal mx-auto max-w-3xl text-center">
          <div className="flex justify-center"><Eyebrow>{t('search.eyebrow')}</Eyebrow></div>
          <h2 id={`${uid}-title`} className="section-title mt-4">{t('search.title')}</h2>
        </div>

        <div className="reveal relative mx-auto mt-8 max-w-3xl">
          <label htmlFor={`${uid}-input`} className="sr-only">{t('search.label')}</label>
          <div className="relative">
            <span className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true"><Icon name="search" size={22} /></span>
            <input
              ref={inputRef}
              id={`${uid}-input`}
              type="text"
              role="combobox"
              aria-expanded={showList && suggestions.length > 0}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={showList && active >= 0 ? `${uid}-opt-${active}` : undefined}
              autoComplete="off"
              spellCheck="false"
              value={q}
              placeholder={placeholder}
              onChange={e => { setQ(e.target.value); setOpen(true); setActive(-1); }}
              onFocus={() => setOpen(true)}
              onBlur={() => window.setTimeout(() => setOpen(false), 120)}
              onKeyDown={onKeyDown}
              className="h-16 w-full rounded-pill border border-border bg-surface-2 pl-14 pr-32 text-[17px] text-text placeholder:text-muted/90 focus:border-border-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-text tablet:h-[72px] tablet:text-lg"
            />
            <button
              type="button"
              onClick={submitSearch}
              className="absolute right-2 top-1/2 inline-flex h-12 -translate-y-1/2 items-center rounded-pill bg-text px-5 text-[15px] font-medium text-bg hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text focus-visible:ring-offset-2 focus-visible:ring-offset-bg tablet:h-14"
            >
              {t('search.submit')}
            </button>
          </div>
          <p className="sr-only" aria-live="polite">{showList ? plural('search.resultsAvailable', suggestions.length) : ''}</p>
          {showList && (
            <ul id={listId} role="listbox" aria-label={t('search.suggestions')} className="absolute inset-x-0 top-full z-20 mt-2 max-h-[360px] overflow-y-auto rounded-3xl border border-border-strong bg-[#151517] p-2 shadow-2xl">
              {suggestions.map((s, i) => (
                <li
                  key={s.type + s.label}
                  id={`${uid}-opt-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseDown={e => e.preventDefault()}
                  onClick={() => pick(s)}
                  onMouseEnter={() => setActive(i)}
                  className={`flex min-h-[52px] cursor-pointer items-center gap-3 rounded-2xl px-4 text-text ${i === active ? 'bg-white/10' : ''}`}
                >
                  <BrandMark slug={s.slug} className="h-5 w-6 shrink-0" />
                  <span className="flex-1">{s.label}</span>
                  <span className="font-mono text-xs text-muted">{plural('common.vehicles', s.count)}</span>
                </li>
              ))}
              <li
                id={`${uid}-opt-all`}
                role="option"
                aria-selected="false"
                onMouseDown={e => e.preventDefault()}
                onClick={submitSearch}
                className="flex min-h-[52px] cursor-pointer items-center gap-3 rounded-2xl px-4 text-muted hover:bg-white/5 hover:text-text"
              >
                <Icon name="search" size={18} />
                <span>{t('search.searchAll', { q: q.trim() })}</span>
              </li>
            </ul>
          )}
        </div>

        <div className="reveal mt-6 flex flex-wrap justify-center gap-3">
          <Button to="/vetura" arrow>{t('search.browseAll')}</Button>
          <Button to="/oferta" variant="secondary" dot>{t('search.currentOffers')}</Button>
        </div>

        {topBrands.length > 0 && (
          <div className="reveal mt-8">
            <h3 className="sr-only">{t('search.topBrands')}</h3>
            <ul className="flex flex-wrap justify-center gap-2">
              {topBrands.map(b => (
                <li key={b.slug}>
                  <Link to={`/vetura?brand=${encodeURIComponent(b.slug)}`} className="chip">
                    <BrandMark slug={b.slug} logo={b.logo} className="h-4 w-5" />
                    <span>{b.name}</span>
                    <span className="font-mono text-xs text-muted">{fmtNumber(b.carCount)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="reveal mt-8 flex flex-col items-center gap-2 text-center">
          <Link to="/te-shitura" className="group inline-flex min-h-tap items-center gap-2 text-[15px] text-text/90 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text rounded-pill px-3">
            <span>{t('search.visitHall')}</span>
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1"><Icon name="arrowRight" size={18} /></span>
          </Link>
          <button type="button" onClick={() => setLeadOpen(true)} className="min-h-tap rounded-pill px-3 text-sm text-muted underline decoration-white/30 underline-offset-4 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text">
            {t('search.cantFind')}
          </button>
        </div>
      </div>

      <LeadDialog
        open={leadOpen}
        onClose={() => setLeadOpen(false)}
        title={t('lead.searchTitle')}
        intro={t('lead.searchIntro')}
        source="search"
        withWish
        withWhatsapp
      />
    </section>
  );
}
