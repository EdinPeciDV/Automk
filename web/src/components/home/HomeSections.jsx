import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Rail from '../Rail.jsx';
import CarCard, { CarCardSkeleton } from '../CarCard.jsx';
import OfferCard from '../OfferCard.jsx';
import BrandMark from '../BrandMark.jsx';
import Counter from '../Counter.jsx';
import Icon from '../Icon.jsx';
import ShowroomMap from '../ShowroomMap.jsx';
import Button, { Eyebrow } from '../Button.jsx';
import { ErrorState } from '../States.jsx';
import { FinanceDialog } from '../LoanCalculator.jsx';
import { TradeInDialog } from '../TradeIn.jsx';
import { useCallSheet } from '../ContactActions.jsx';
import { CONFIG } from '../../config.js';
import { filterCars, sortCars } from '../../lib/filters.js';
import { parseTime } from '../../lib/normalize.js';
import { mapsUrl } from '../../lib/maps.js';
import { waLink } from '../../lib/whatsapp.js';
import { useI18n } from '../../i18n/I18nProvider.jsx';

const SKELETONS = [0, 1, 2, 3];

/* c) current offers strip */
export function OffersStrip({ cars }) {
  const { t } = useI18n();
  const offers = useMemo(() => (cars ? filterCars(cars, { offer: '1', sort: 'price_asc' }) : []), [cars]);
  if (!offers.length) return null;
  return (
    <Rail id="home-offers" eyebrow={t('offers.eyebrow')} title={t('offers.title')} sub={t('offers.sub')}
      viewAll={{ to: '/oferta', label: t('offers.viewAll') }} itemClass="w-[85vw] tablet:w-[360px] lg:w-[400px]">
      {offers.map(c => <OfferCard key={c.id} car={c} />)}
    </Rail>
  );
}

/* d) featured this week */
export function FeaturedRail({ cars, isLoading, isError, refetch }) {
  const { t } = useI18n();
  const featured = useMemo(() => (cars ? sortCars(cars.filter(c => c.featured), 'latest').slice(0, 12) : []), [cars]);
  if (isError && !cars) {
    return (
      <section className="section"><div className="container-site"><ErrorState onRetry={refetch} /></div></section>
    );
  }
  if (!isLoading && !featured.length) return null;
  return (
    <Rail id="home-featured" eyebrow={t('featured.eyebrow')} title={t('featured.title')} viewAll={{ to: '/vetura', label: t('featured.viewAll') }}>
      {isLoading && !cars
        ? SKELETONS.map(i => <CarCardSkeleton key={i} variant="rail" />)
        : featured.map(c => <CarCard key={c.id} car={c} variant="rail" />)}
    </Rail>
  );
}

/* e) brand wall / marquee (pauses on hover and focus; static under reduced motion) */
export function BrandMarquee({ brands }) {
  const { t, plural } = useI18n();
  const list = useMemo(() => (brands || []).filter(b => b.carCount > 0), [brands]);
  if (!list.length) return null;
  const item = (b, hidden) => (
    <li key={(hidden ? 'h-' : '') + b.slug} className="shrink-0" aria-hidden={hidden || undefined}>
      <Link
        to={`/vetura?brand=${encodeURIComponent(b.slug)}`}
        tabIndex={hidden ? -1 : undefined}
        className="group flex h-[124px] w-[180px] flex-col items-center justify-center gap-3 rounded-card border border-border bg-surface text-text/80 transition-colors hover:border-border-strong hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text"
      >
        <BrandMark slug={b.slug} logo={b.logo} className="h-9 w-16" />
        <span className="flex flex-col items-center leading-tight">
          <span className="text-[13px] font-medium text-text/85 group-hover:text-text">{b.name}</span>
          <span className="font-mono text-[11px] text-muted">{plural('common.vehicles', b.carCount)}</span>
        </span>
      </Link>
    </li>
  );
  return (
    <section className="section overflow-hidden" aria-labelledby="home-brands-title">
      <div className="container-site reveal flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow>{t('brandWall.eyebrow')}</Eyebrow>
          <h2 id="home-brands-title" className="section-title mt-3">{t('brandWall.title')}</h2>
        </div>
        <Link to="/markat" className="group inline-flex min-h-tap items-center gap-2 rounded-pill px-2 text-[15px] text-text/85 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text">
          <span>{t('brandWall.viewAll')}</span>
          <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1"><Icon name="arrowRight" size={18} /></span>
        </Link>
      </div>
      <div className="marquee reveal relative mt-10 [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
        <ul className="marquee-track flex w-max gap-4">
          {list.map(b => item(b, false))}
          {list.map(b => item(b, true))}
        </ul>
      </div>
    </section>
  );
}

/* f) the Hall of Icons (sold cars, no price) */
export function HallRail({ sold }) {
  const { t } = useI18n();
  const list = useMemo(() => sortSold(sold || []).slice(0, 10), [sold]);
  if (!list.length) return null;
  return (
    <Rail id="home-hall" eyebrow={t('hallRail.eyebrow')} title={t('hallRail.title')} sub={t('hallRail.sub')}
      viewAll={{ to: '/te-shitura', label: t('hallRail.viewAll') }}>
      {list.map(c => <CarCard key={c.id} car={c} variant="rail" sold />)}
    </Rail>
  );
}

/** Hall of Icons order: soldAt desc, null soldAt last. */
export function sortSold(list) {
  return [...list].sort((a, b) => {
    const ta = parseTime(a.soldAt), tb = parseTime(b.soldAt);
    const na = !Number.isFinite(ta), nb = !Number.isFinite(tb);
    if (na && nb) return a.id < b.id ? -1 : 1;
    if (na) return 1;
    if (nb) return -1;
    return tb - ta;
  });
}

/* g) financing + trade-in teasers */
export function Teasers() {
  const { t } = useI18n();
  const [financeOpen, setFinanceOpen] = useState(false);
  const [tradeOpen, setTradeOpen] = useState(false);
  const card = 'reveal relative flex flex-col overflow-hidden rounded-card border border-border bg-surface p-6 tablet:p-8';
  return (
    <section className="section" aria-labelledby="home-teasers-title">
      <div className="container-site">
        <div className="reveal"><Eyebrow>{t('teasers.eyebrow')}</Eyebrow></div>
        <h2 id="home-teasers-title" className="sr-only">{t('teasers.eyebrow')}</h2>
        <div className="mt-6 grid gap-4 tablet:grid-cols-2 tablet:gap-5">
          <div className={card}>
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-2 text-text"><Icon name="calculator" size={22} /></span>
            <h3 className="mt-6 font-display text-[28px] font-semibold leading-tight tracking-display tablet:text-[34px]">{t('teasers.financeTitle')}</h3>
            <p className="mt-3 max-w-md text-muted">{t('teasers.financeText')}</p>
            <div className="mt-8"><Button onClick={() => setFinanceOpen(true)} arrow>{t('teasers.financeCta')}</Button></div>
          </div>
          {CONFIG.tradeIn.enabled && (
            <div className={card}>
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-2 text-text"><Icon name="swap" size={22} /></span>
              <h3 className="mt-6 font-display text-[28px] font-semibold leading-tight tracking-display tablet:text-[34px]">{t('teasers.tradeTitle')}</h3>
              <p className="mt-3 max-w-md text-muted">{t('teasers.tradeText')}</p>
              <div className="mt-8"><Button onClick={() => setTradeOpen(true)} arrow>{t('teasers.tradeCta')}</Button></div>
            </div>
          )}
        </div>
      </div>
      <FinanceDialog open={financeOpen} onClose={() => setFinanceOpen(false)} car={null} />
      <TradeInDialog open={tradeOpen} onClose={() => setTradeOpen(false)} />
    </section>
  );
}

/** Stats row (counters count up when visible). */
export function StatsRow({ stats, labelKey = 'why.statsLabel' }) {
  const { t } = useI18n();
  const items = [
    ['hero.statBrands', stats && stats.brands],
    ['hero.statCars', stats && stats.cars],
    ['hero.statSold', stats && stats.sold]
  ];
  return (
    <dl aria-label={t(labelKey)} className="grid grid-cols-3 gap-4 rounded-card border border-border bg-surface p-5 tablet:p-8">
      {items.map(([label, value]) => (
        <div key={label} className="flex flex-col-reverse">
          <dt className="mt-1 font-mono text-[11px] uppercase tracking-eyebrow text-muted">{t(label)}</dt>
          <dd className="font-display text-[34px] font-semibold leading-none tracking-display tablet:text-5xl">
            <Counter value={value ?? null} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

/* h) why Auto MK + stats */
export function WhySection({ stats }) {
  const { t } = useI18n();
  const items = [
    ['shield', 'why.inspectedTitle', 'why.inspectedText'],
    ['tag', 'why.pricingTitle', 'why.pricingText'],
    ['user', 'why.personalTitle', 'why.personalText'],
    ['calculator', 'why.financeTitle', 'why.financeText']
  ];
  return (
    <section className="section" aria-labelledby="home-why-title">
      <div className="container-site">
        <div className="reveal max-w-3xl">
          <Eyebrow>{t('why.eyebrow')}</Eyebrow>
          <h2 id="home-why-title" className="section-title mt-3">{t('why.title')}</h2>
        </div>
        <ul className="mt-10 grid gap-4 tablet:grid-cols-2 lg:grid-cols-4">
          {items.map(([icon, title, text]) => (
            <li key={title} className="reveal rounded-card border border-border bg-surface p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-2 text-text"><Icon name={icon} size={20} /></span>
              <h3 className="mt-5 font-display text-xl font-semibold tracking-display">{t(title)}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{t(text)}</p>
            </li>
          ))}
        </ul>
        <div className="reveal mt-6">
          <StatsRow stats={stats} />
        </div>
      </div>
    </section>
  );
}

/* i) contact / map / WhatsApp CTA */
export function ContactCta() {
  const { t } = useI18n();
  const openCall = useCallSheet();
  const directions = mapsUrl();
  return (
    <section className="section" aria-labelledby="home-contact-title">
      <div className="container-site">
        <div className="reveal grid overflow-hidden rounded-card border border-border bg-surface lg:grid-cols-2">
          <div className="p-6 tablet:p-10">
            <Eyebrow>{t('contactCta.eyebrow')}</Eyebrow>
            <h2 id="home-contact-title" className="section-title mt-3">{t('contactCta.title')}</h2>
            <p className="mt-4 max-w-md text-muted">{t('contactCta.text')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {CONFIG.contact.whatsapp && (
                <Button href={waLink(t('wa.general'))} target="_blank" rel="noopener noreferrer" variant="whatsapp" icon="whatsapp">{t('contactCta.whatsapp')}</Button>
              )}
              <Button variant="secondary" icon="phone" onClick={() => openCall()}>{t('contactCta.call')}</Button>
              {directions && (
                <Button href={directions} target="_blank" rel="noopener noreferrer" variant="secondary" icon="pin">{t('contactCta.directions')}</Button>
              )}
            </div>
            <Link to="/kontakt" className="group mt-6 inline-flex min-h-tap items-center gap-2 rounded-pill text-[15px] text-text/85 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text">
              <span>{t('contactCta.contactPage')}</span>
              <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1"><Icon name="arrowRight" size={18} /></span>
            </Link>
          </div>
          <div className="relative min-h-[240px] border-t border-border lg:border-l lg:border-t-0">
            <ShowroomMap className="absolute inset-0" />
          </div>
        </div>
      </div>
    </section>
  );
}
