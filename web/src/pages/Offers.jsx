import { useMemo, useRef } from 'react';
import Seo from '../components/Seo.jsx';
import OfferCard from '../components/OfferCard.jsx';
import Button, { Eyebrow } from '../components/Button.jsx';
import { ErrorState } from '../components/States.jsx';
import { useCars } from '../api/hooks.js';
import { filterCars } from '../lib/filters.js';
import { parseTime } from '../lib/normalize.js';
import { useReveal } from '../lib/useReveal.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

/** Offers (PART 16): every active offer; soonest ending first, "Limited time" (no end date) last. */
export default function Offers() {
  const { t } = useI18n();
  const carsQ = useCars();
  const ref = useRef(null);
  const offers = useMemo(() => {
    if (!carsQ.data) return null;
    return filterCars(carsQ.data, { offer: '1', sort: 'price_asc' }).sort((a, b) => {
      const ea = a.offerEndsAt ? parseTime(a.offerEndsAt) : Infinity;
      const eb = b.offerEndsAt ? parseTime(b.offerEndsAt) : Infinity;
      return ea - eb;
    });
  }, [carsQ.data]);
  useReveal(ref, [Boolean(offers)]);

  return (
    <div ref={ref}>
      <Seo title={t('meta.offers.title')} description={t('meta.offers.description')} />
      <div className="container-site pb-20 pt-28 tablet:pt-36">
        <header className="max-w-3xl">
          <Eyebrow accent>{t('offersPage.eyebrow')}</Eyebrow>
          <h1 className="mt-3 font-display text-[40px] font-semibold leading-[1.02] tracking-display tablet:text-[60px] lg:text-[72px]">{t('offersPage.title')}</h1>
          <p className="mt-4 max-w-xl text-lg text-muted">{t('offersPage.sub')}</p>
        </header>
        <div className="mt-12">
          {carsQ.isError && !offers ? (
            <ErrorState onRetry={carsQ.refetch} />
          ) : !offers ? (
            <div aria-busy="true" className="grid gap-6 tablet:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2].map(i => <div key={i} className="skeleton-block aspect-[4/5] rounded-card" aria-hidden="true" />)}
            </div>
          ) : offers.length === 0 ? (
            <div className="rounded-card border border-border bg-surface p-8 text-center">
              <p className="text-muted">{t('offers.empty')}</p>
              <div className="mt-5 flex justify-center"><Button to="/vetura" arrow>{t('vehicles.savedBrowse')}</Button></div>
            </div>
          ) : (
            <ul className="grid gap-6 tablet:grid-cols-2 xl:grid-cols-3">
              {offers.map(c => <li key={c.id} className="reveal"><OfferCard car={c} /></li>)}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
