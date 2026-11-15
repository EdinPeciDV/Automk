import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import CarCard, { CarCardSkeleton } from '../components/CarCard.jsx';
import BrandMark from '../components/BrandMark.jsx';
import Dialog from '../components/Dialog.jsx';
import Icon from '../components/Icon.jsx';
import Button, { Eyebrow } from '../components/Button.jsx';
import { ErrorState } from '../components/States.jsx';
import { LeadForm } from '../components/LeadForm.jsx';
import FiltersPanel from '../components/inventory/FiltersPanel.jsx';
import { useBrands, useCars } from '../api/hooks.js';
import { CONFIG } from '../config.js';
import { computeFacets, filterCars, flag, list, numParam } from '../lib/filters.js';
import { SORT_OPTIONS, useInventoryParams } from '../lib/useInventoryParams.js';
import { useFavIds } from '../lib/collections.js';
import { MQ, useMediaQuery } from '../lib/media.js';
import { refreshScrollTriggers } from '../lib/gsap.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

const PAGE = CONFIG.inventory.pageSize;

/** Active filters as removable chips: { id, label, patch } */
function activeChips(filters, brands, i18n) {
  const { t, fmtPrice, fmtKm, enumLabel } = i18n;
  const chips = [];
  const brandName = slug => (brands && brands.find(b => b.slug === slug)?.name) || slug;
  if (filters.q) chips.push({ id: 'q', label: t('vehicles.chipSearch', { q: filters.q }), patch: { q: '' } });
  for (const b of list(filters.brand)) {
    chips.push({ id: 'brand:' + b, label: brandName(b), patch: { brand: list(filters.brand).filter(x => x !== b), model: '' } });
  }
  for (const m of list(filters.model)) {
    chips.push({ id: 'model:' + m, label: m, patch: { model: list(filters.model).filter(x => x !== m) } });
  }
  const pMin = numParam(filters.minPrice), pMax = numParam(filters.maxPrice);
  if (pMin != null || pMax != null) {
    const label = pMin != null && pMax != null ? t('vehicles.chipPrice', { min: fmtPrice(pMin), max: fmtPrice(pMax) })
      : pMin != null ? t('vehicles.chipPriceMin', { min: fmtPrice(pMin) }) : t('vehicles.chipPriceMax', { max: fmtPrice(pMax) });
    chips.push({ id: 'price', label, patch: { minPrice: '', maxPrice: '' } });
  }
  const yFrom = numParam(filters.yearFrom), yTo = numParam(filters.yearTo);
  if (yFrom != null || yTo != null) {
    const label = yFrom != null && yTo != null ? t('vehicles.chipYear', { from: yFrom, to: yTo })
      : yFrom != null ? t('vehicles.chipYearFrom', { from: yFrom }) : t('vehicles.chipYearTo', { to: yTo });
    chips.push({ id: 'year', label, patch: { yearFrom: '', yearTo: '' } });
  }
  const kMin = numParam(filters.minKm), kMax = numParam(filters.maxKm);
  if (kMin != null || kMax != null) {
    const label = kMin != null && kMax != null ? t('vehicles.chipKm', { min: fmtKm(kMin), max: fmtKm(kMax) })
      : kMin != null ? t('vehicles.chipKmMin', { min: fmtKm(kMin) }) : t('vehicles.chipKmMax', { max: fmtKm(kMax) });
    chips.push({ id: 'km', label, patch: { minKm: '', maxKm: '' } });
  }
  for (const key of ['fuel', 'bodyType', 'transmission']) {
    for (const v of list(filters[key])) {
      chips.push({ id: key + ':' + v, label: enumLabel(key, v), patch: { [key]: list(filters[key]).filter(x => x !== v) } });
    }
  }
  if (flag(filters.withPrice)) chips.push({ id: 'withPrice', label: t('vehicles.onlyWithPrice'), patch: { withPrice: '' } });
  if (flag(filters.offer)) chips.push({ id: 'offer', label: t('vehicles.onlyOffers'), patch: { offer: '' } });
  return chips;
}

/** Relax the most restrictive filter step by step until something matches. */
function closestMatches(cars, filters, chips) {
  let current = { ...filters };
  let remaining = [...chips];
  const removed = [];
  let results = [];
  while (remaining.length) {
    let best = null;
    for (const chip of remaining) {
      const trial = { ...current, ...chip.patch };
      const n = filterCars(cars, trial, { sort: false }).length;
      if (!best || n > best.n) best = { chip, n, trial };
    }
    current = best.trial;
    removed.push(best.chip);
    remaining = remaining.filter(c => c !== best.chip);
    results = filterCars(cars, current);
    if (results.length) break;
  }
  return { results: results.slice(0, 6), removed };
}

export default function Vehicles() {
  const i18n = useI18n();
  const { t, plural, fmtNumber } = i18n;
  const { filters, update, updateLive, toggleInList, clearAll, savedView, listOf } = useInventoryParams();
  const carsQ = useCars();
  const { data: brands } = useBrands();
  const favIds = useFavIds();
  const phone = useMediaQuery(MQ.phone);
  const desktop = useMediaQuery(MQ.desktop);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [pages, setPages] = useState(1);
  const [pendingMore, setPendingMore] = useState(false);
  const [q, setQ] = useState(filters.q || '');
  const qTimer = useRef(0);

  useEffect(() => { setQ(filters.q || ''); }, [filters.q]);

  const cars = carsQ.data;
  const effective = useMemo(
    () => (savedView ? { ...filters, ids: favIds.length ? favIds.join(',') : '__none__' } : filters),
    [filters, savedView, favIds]
  );
  const results = useMemo(() => (cars ? filterCars(cars, effective) : []), [cars, effective]);
  const facets = useMemo(() => (cars ? computeFacets(cars, effective) : null), [cars, effective]);
  const chips = useMemo(() => activeChips(filters, brands, i18n), [filters, brands, i18n]);
  const offersCount = useMemo(() => (cars ? cars.filter(c => c.hasActiveOffer).length : 0), [cars]);

  const filterKey = JSON.stringify(effective);
  useEffect(() => { setPages(1); }, [filterKey]);
  useEffect(() => { refreshScrollTriggers(200); }, [filterKey, pages]);

  const shown = results.slice(0, pages * PAGE);
  const selectedBrands = listOf('brand');
  const singleBrand = selectedBrands.length === 1 ? selectedBrands[0] : '';
  const modelOptions = useMemo(() => {
    if (!cars || !selectedBrands.length) return [];
    const counts = new Map();
    cars.filter(c => selectedBrands.includes(c.brandSlug)).forEach(c => counts.set(c.model, (counts.get(c.model) || 0) + 1));
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [cars, selectedBrands.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps

  const stripBrands = useMemo(() => (brands || []).filter(b => b.carCount > 0), [brands]);
  const loadMore = () => {
    setPendingMore(true);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      setPages(p => p + 1);
      setPendingMore(false);
    }));
  };

  const onSearch = v => {
    setQ(v);
    clearTimeout(qTimer.current);
    qTimer.current = window.setTimeout(() => updateLive({ q: v.trim() }), 250);
  };

  const panel = facets && (
    <FiltersPanel filters={filters} facets={facets} update={update} updateLive={updateLive} toggleInList={toggleInList} listOf={listOf} />
  );
  const metaKey = savedView ? 'meta.saved' : 'meta.vehicles';

  return (
    <>
      <Seo title={t(`${metaKey}.title`)} description={t(`${metaKey}.description`)} path="/vetura" />
      <div className="container-site pb-16 pt-28 tablet:pt-36">
        <header className="max-w-3xl">
          <Eyebrow>{savedView ? t('vehicles.savedEyebrow') : t('vehicles.eyebrow')}</Eyebrow>
          <h1 className="mt-3 font-display text-[38px] font-semibold leading-[1.02] tracking-display tablet:text-[56px] lg:text-[64px]">
            {savedView ? t('vehicles.savedTitle') : t('vehicles.title')}
          </h1>
        </header>

        {/* ── top bar ── */}
        <div className="mt-8 grid gap-3 tablet:grid-cols-2 lg:grid-cols-[minmax(0,1.3fr)_1fr_1fr_minmax(0,1.35fr)]">
          <div className="relative tablet:col-span-2 lg:col-span-1">
            <label htmlFor="inv-q" className="sr-only">{t('vehicles.searchLabel')}</label>
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true"><Icon name="search" size={20} /></span>
            <input id="inv-q" type="search" value={q} onChange={e => onSearch(e.target.value)} placeholder={t('vehicles.searchPlaceholder')} className="field rounded-pill pl-12" autoComplete="off" />
          </div>
          <div>
            <label htmlFor="inv-brand" className="sr-only">{t('vehicles.brand')}</label>
            <select id="inv-brand" className="field rounded-pill" value={singleBrand} onChange={e => update({ brand: e.target.value, model: '' })}>
              <option value="">{t('vehicles.allBrands')}</option>
              {(brands || []).filter(b => b.carCount > 0 || selectedBrands.includes(b.slug)).map(b => (
                <option key={b.slug} value={b.slug}>{b.name} ({fmtNumber(b.carCount)})</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="inv-model" className="sr-only">{t('vehicles.model')}</label>
            <select id="inv-model" className="field rounded-pill disabled:opacity-50" value={listOf('model').length === 1 ? listOf('model')[0] : ''}
              disabled={!selectedBrands.length} onChange={e => update({ model: e.target.value })}>
              <option value="">{selectedBrands.length ? t('vehicles.allModels') : t('vehicles.chooseBrandFirst')}</option>
              {modelOptions.map(([m, n]) => <option key={m} value={m}>{m} ({fmtNumber(n)})</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="inv-sort" className="sr-only">{t('vehicles.sort')}</label>
            <select id="inv-sort" className="field rounded-pill" value={filters.sort} onChange={e => update({ sort: e.target.value })}>
              {SORT_OPTIONS.map(([k, label]) => <option key={k} value={k}>{t('vehicles.sort')}: {t(label)}</option>)}
            </select>
          </div>
        </div>

        {/* ── brand strip ── */}
        {stripBrands.length > 0 && (
          <div className="rail -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 tablet:-mx-6 tablet:px-6" role="group" aria-label={t('vehicles.brandStrip')}>
            {stripBrands.map(b => {
              const on = selectedBrands.includes(b.slug);
              return (
                <button key={b.slug} type="button" aria-pressed={on} onClick={() => toggleInList('brand', b.slug)}
                  className={`flex h-14 min-w-[96px] shrink-0 items-center justify-center gap-2 rounded-2xl border px-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text ${on ? 'border-text bg-text text-bg' : 'border-border bg-surface text-text/80 hover:border-border-strong hover:text-text'}`}>
                  <BrandMark slug={b.slug} logo={b.logo} className="h-6 w-8" />
                  <span className="sr-only">{b.name}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-8 lg:grid lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-10">
          {/* ── desktop sidebar ── */}
          {desktop && (
            <aside aria-label={t('vehicles.filters')} className="sticky top-24 hidden max-h-[calc(100vh-112px)] self-start overflow-y-auto overscroll-contain pb-6 pr-2 lg:block">
              <h2 className="mb-5 font-mono text-xs uppercase tracking-eyebrow text-muted">{t('vehicles.filters')}</h2>
              {panel}
            </aside>
          )}

          <div className="min-w-0">
            {/* ── results header ── */}
            <div className="flex flex-wrap items-center gap-3">
              {!desktop && (
                <Button variant="secondary" icon="filter" onClick={() => setFiltersOpen(true)} aria-haspopup="dialog">
                  {chips.length ? t('vehicles.filtersCount', { n: chips.length }) : t('vehicles.filters')}
                </Button>
              )}
              <p className="font-mono text-sm text-text/85" aria-live="polite" aria-atomic="true">
                {cars ? plural('vehicles.resultCount', results.length) : carsQ.isError ? '' : t('common.loading')}
              </p>
              {!savedView && (
                <Link to={favIds.length ? `/vetura?ids=${favIds.map(encodeURIComponent).join(',')}` : '/vetura?ids='}
                  className="ml-auto inline-flex min-h-tap items-center gap-2 rounded-pill border border-border px-4 text-sm text-text/85 hover:border-border-strong hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text">
                  <Icon name="heart" size={16} />
                  <span>{t('nav.savedCount', { n: favIds.filter(id => !cars || cars.some(c => c.id === id)).length })}</span>
                </Link>
              )}
            </div>

            {chips.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2" aria-label={t('vehicles.activeFilters')} role="group">
                {chips.map(c => (
                  <button key={c.id} type="button" onClick={() => update(c.patch)} className="chip !min-h-[40px]" aria-label={t('vehicles.removeFilter', { label: c.label })}>
                    <span>{c.label}</span>
                    <Icon name="close" size={14} />
                  </button>
                ))}
                <button type="button" onClick={clearAll} className="min-h-[40px] rounded-pill px-3 text-sm text-muted underline underline-offset-4 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text">
                  {t('common.clearAll')}
                </button>
              </div>
            )}

            {offersCount > 0 && !flag(filters.offer) && !savedView && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface px-5 py-4">
                <p className="flex items-center gap-2 text-sm text-text">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
                  {plural('offers.banner', offersCount)}
                </p>
                <div className="flex gap-2">
                  <Button variant="secondary" className="!min-h-[44px]" onClick={() => update({ offer: '1' })}>{t('offers.showOnlyOffers')}</Button>
                  <Button to="/oferta" variant="ghost" className="!min-h-[44px]" arrow>{t('offers.seeOffers')}</Button>
                </div>
              </div>
            )}

            {/* ── results ── */}
            <div className="mt-6">
              {carsQ.isError && !cars ? (
                <ErrorState onRetry={carsQ.refetch} />
              ) : !cars ? (
                <div aria-busy="true" className="grid gap-6 tablet:grid-cols-2 xl:grid-cols-3">
                  {Array.from({ length: 6 }, (_, i) => <CarCardSkeleton key={i} />)}
                </div>
              ) : savedView && !favIds.length ? (
                <div className="rounded-card border border-border bg-surface p-8 text-center">
                  <p className="text-text">{t('vehicles.savedEmpty')}</p>
                  <div className="mt-5 flex justify-center"><Button to="/vetura" arrow>{t('vehicles.savedBrowse')}</Button></div>
                </div>
              ) : results.length === 0 ? (
                <EmptyResults cars={cars} filters={effective} chips={chips} update={update} i18n={i18n} />
              ) : (
                <>
                  <ul className="grid gap-6 tablet:grid-cols-2 xl:grid-cols-3">
                    {shown.map((c, i) => <li key={c.id}><CarCard car={c} eager={i < 2} /></li>)}
                    {pendingMore && Array.from({ length: Math.min(PAGE, results.length - shown.length) }, (_, i) => <li key={'sk' + i}><CarCardSkeleton /></li>)}
                  </ul>
                  {shown.length < results.length && (
                    <div className="mt-10 flex flex-col items-center gap-3">
                      <p className="font-mono text-xs text-muted">{t('vehicles.shownOf', { shown: fmtNumber(shown.length), total: fmtNumber(results.length) })}</p>
                      <Button variant="secondary" onClick={loadMore} disabled={pendingMore}>{t('vehicles.loadMore')}</Button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── tablet drawer / phone sheet ── */}
      {!desktop && (
        <Dialog
          open={filtersOpen}
          onClose={() => setFiltersOpen(false)}
          title={t('vehicles.filtersTitle')}
          variant={phone ? 'sheet' : 'drawer'}
          draggable={phone}
          footer={
            <div className="flex items-center gap-3">
              {chips.length > 0 && (
                <button type="button" onClick={clearAll} className="min-h-tap rounded-pill px-3 text-sm text-muted underline underline-offset-4 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text">{t('common.clearAll')}</button>
              )}
              <Button className="flex-1" onClick={() => setFiltersOpen(false)}>{plural('vehicles.showCars', results.length)}</Button>
            </div>
          }
        >
          {panel}
        </Dialog>
      )}
    </>
  );
}

function EmptyResults({ cars, filters, chips, update, i18n }) {
  const { t } = i18n;
  const { results, removed } = useMemo(() => closestMatches(cars, filters, chips), [cars, filters, chips]);
  const lead = {
    brands: list(filters.brand),
    budgetMin: numParam(filters.minPrice) ?? undefined,
    budgetMax: numParam(filters.maxPrice) ?? undefined,
    maxKm: numParam(filters.maxKm) ?? undefined,
    yearFrom: numParam(filters.yearFrom) ?? undefined,
    yearTo: numParam(filters.yearTo) ?? undefined,
    fuel: list(filters.fuel).join(',') || undefined,
    transmission: list(filters.transmission).join(',') || undefined,
    preferredCar: [list(filters.brand).join(','), list(filters.model).join(','), filters.q || ''].filter(Boolean).join(' ') || undefined
  };
  return (
    <div className="flex flex-col gap-8">
      <div className="rounded-card border border-border bg-surface p-6 tablet:p-8">
        <h2 className="font-display text-2xl font-semibold tracking-display">{t('vehicles.emptyTitle')}</h2>
        <p className="mt-2 text-muted">{results.length ? t('vehicles.emptyText') : t('vehicles.emptyNone')}</p>
        {chips.length > 0 && (
          <div className="mt-5">
            <p className="text-sm text-text/85">{t('vehicles.removeSuggestion')}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {chips.map(c => (
                <button key={c.id} type="button" className="chip" onClick={() => update(c.patch)} aria-label={t('vehicles.removeFilter', { label: c.label })}>
                  <span>{c.label}</span><Icon name="close" size={14} />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {results.length > 0 && (
        <section aria-labelledby="closest-title">
          <h2 id="closest-title" className="font-display text-2xl font-semibold tracking-display">{t('vehicles.closest')}</h2>
          <p className="mt-1 font-mono text-xs text-muted">{removed.map(c => t('vehicles.withoutFilter', { label: c.label })).join(' · ')}</p>
          <ul className="mt-5 grid gap-6 tablet:grid-cols-2 xl:grid-cols-3">
            {results.map(c => <li key={c.id}><CarCard car={c} /></li>)}
          </ul>
        </section>
      )}

      <section className="rounded-card border border-border bg-surface p-6 tablet:p-8" aria-labelledby="notify-title">
        <h2 id="notify-title" className="font-display text-2xl font-semibold tracking-display">{t('lead.notifyMatchTitle')}</h2>
        <p className="mb-5 mt-2 text-muted">{t('lead.notifyIntro')}</p>
        <LeadForm source="notify" extra={lead} withWhatsapp submitLabel={t('lead.notifySubmit')} />
      </section>
    </div>
  );
}
