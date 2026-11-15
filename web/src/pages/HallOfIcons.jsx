import { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import BrandMark from '../components/BrandMark.jsx';
import Button, { Eyebrow } from '../components/Button.jsx';
import { ErrorState } from '../components/States.jsx';
import { sortSold } from '../components/home/HomeSections.jsx';
import { useCars } from '../api/hooks.js';
import { carTitle, specParts } from '../lib/carText.js';
import { parseYearMonth } from '../lib/format.js';
import { useReveal } from '../lib/useReveal.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

/** Hall of Icons (PART 16): sold cars, large photos, mono label + title, NO price; soldAt desc. */
export default function HallOfIcons() {
  const i18n = useI18n();
  const { t, list } = i18n;
  const soldQ = useCars({ status: 'sold' });
  const ref = useRef(null);
  const sold = useMemo(() => (soldQ.data ? sortSold(soldQ.data) : null), [soldQ.data]);
  useReveal(ref, [Boolean(sold)]);
  const months = list('date.months');

  return (
    <div ref={ref}>
      <Seo title={t('meta.hall.title')} description={t('meta.hall.description')} />
      <div className="container-site pb-20 pt-28 tablet:pt-36">
        <header className="max-w-3xl">
          <Eyebrow>{t('hallPage.eyebrow')}</Eyebrow>
          <h1 className="mt-3 font-display text-[40px] font-semibold leading-[1.02] tracking-display tablet:text-[60px] lg:text-[72px]">{t('hallPage.title')}</h1>
          <p className="mt-4 max-w-xl text-lg text-muted">{t('hallPage.sub')}</p>
        </header>

        <div className="mt-12">
          {soldQ.isError && !sold ? (
            <ErrorState onRetry={soldQ.refetch} />
          ) : !sold ? (
            <div aria-busy="true" className="grid gap-6 tablet:grid-cols-2">
              {[0, 1, 2, 3].map(i => <div key={i} className="skeleton-block aspect-[16/11] rounded-card" aria-hidden="true" />)}
            </div>
          ) : sold.length === 0 ? (
            <div className="rounded-card border border-border bg-surface p-8 text-center text-muted">{t('hallPage.empty')}</div>
          ) : (
            <ul className="grid gap-6 tablet:grid-cols-2">
              {sold.map((car, i) => {
                const ym = parseYearMonth(car.soldAt);
                return (
                  <li key={car.id} className={`reveal ${i === 0 ? 'tablet:col-span-2' : ''}`}>
                    <article className="group relative overflow-hidden rounded-card border border-border bg-surface">
                      <div className={`relative overflow-hidden bg-surface-2 ${i === 0 ? 'aspect-[16/10] tablet:aspect-[21/9]' : 'aspect-[16/11]'}`}>
                        {car.images[0] ? (
                          <img src={car.images[0]} alt={carTitle(car)} loading={i < 2 ? 'eager' : 'lazy'} decoding="async"
                            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
                        ) : (
                          <div className="flex h-full items-center justify-center text-white/20"><BrandMark slug={car.brandSlug} className="h-1/4 w-1/3" /></div>
                        )}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" aria-hidden="true" />
                        <div className="absolute inset-x-0 bottom-0 p-5 tablet:p-7">
                          <p className="font-mono text-[11px] uppercase tracking-eyebrow text-text/85">
                            {t('hallPage.soldBy')}{ym ? ` · ${t('hallPage.soldIn', { month: months[ym.month], year: ym.year })}` : ''}
                          </p>
                          <h2 className="mt-2 font-display text-[28px] font-semibold leading-tight tracking-display text-white tablet:text-[36px]">
                            <Link to={`/vetura/${encodeURIComponent(car.id)}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-text">
                              {carTitle(car)}
                            </Link>
                          </h2>
                          <p className="mt-1 font-mono text-[12px] text-text/75">{specParts(car, i18n).join(' · ')}</p>
                        </div>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="mt-12 flex justify-center">
          <Button to="/vetura" arrow>{t('hallPage.cta')}</Button>
        </div>
      </div>
    </div>
  );
}
