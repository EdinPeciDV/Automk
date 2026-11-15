import { useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import Carousel from '../components/Carousel.jsx';
import Lightbox from '../components/Lightbox.jsx';
import BrandMark from '../components/BrandMark.jsx';
import Icon from '../components/Icon.jsx';
import Rail from '../components/Rail.jsx';
import CarCard, { useCarActions } from '../components/CarCard.jsx';
import Button from '../components/Button.jsx';
import { ErrorState } from '../components/States.jsx';
import { LeadForm } from '../components/LeadForm.jsx';
import { FinanceDialog } from '../components/LoanCalculator.jsx';
import { TradeInDialog } from '../components/TradeIn.jsx';
import { useCallSheet } from '../components/ContactActions.jsx';
import { useCar, useCars } from '../api/hooks.js';
import { CONFIG } from '../config.js';
import { carBadges, carTitle, carTitleYear, priceText, specParts } from '../lib/carText.js';
import { carMessage, viberLink, waLink } from '../lib/whatsapp.js';
import { useReveal } from '../lib/useReveal.js';
import { useI18n } from '../i18n/I18nProvider.jsx';
import en from '../i18n/en.js';

const THUMBS = 8;

const AVAILABILITY = {
  available: 'https://schema.org/InStock',
  reserved: 'https://schema.org/LimitedAvailability',
  arriving: 'https://schema.org/PreOrder',
  sold: 'https://schema.org/SoldOut'
};

const absolute = src => (/^https?:\/\//i.test(src) ? src : CONFIG.siteUrl + (src.startsWith('/') ? src : '/' + src));

function carJsonLd(car) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Car',
    name: carTitleYear(car),
    url: `${CONFIG.siteUrl}/vetura/${encodeURIComponent(car.id)}`,
    brand: { '@type': 'Brand', name: car.brand },
    model: car.model
  };
  if (car.year) data.vehicleModelDate = String(car.year);
  if (car.km != null) data.mileageFromOdometer = { '@type': 'QuantitativeValue', value: car.km, unitCode: 'KMT' };
  if (car.fuel) data.fuelType = en.enums.fuel[car.fuel] || car.fuel;
  if (car.transmission) data.vehicleTransmission = en.enums.transmission[car.transmission] || car.transmission;
  if (car.colour) data.color = car.colour;
  if (car.images.length) data.image = car.images.map(absolute);
  if (car.effectivePrice != null && car.status !== 'sold') {
    data.offers = {
      '@type': 'Offer',
      price: car.effectivePrice,
      priceCurrency: car.currency || 'EUR',
      availability: AVAILABILITY[car.status] || AVAILABILITY.available
    };
  }
  return data;
}

/** Same brand or same type/bodyType; effective price within ±30% (brand/type only when the price is null). */
function similarCars(car, cars) {
  if (!cars) return [];
  return cars
    .filter(c => c.id !== car.id && c.status !== 'sold')
    .filter(c => c.brandSlug === car.brandSlug || (car.type && c.type === car.type) || (car.bodyType && c.bodyType === car.bodyType))
    .filter(c => {
      if (car.effectivePrice == null) return true;
      if (c.effectivePrice == null) return false;
      return Math.abs(c.effectivePrice - car.effectivePrice) <= car.effectivePrice * 0.3;
    })
    .sort((a, b) => {
      const brandA = a.brandSlug === car.brandSlug ? 0 : 1;
      const brandB = b.brandSlug === car.brandSlug ? 0 : 1;
      if (brandA !== brandB) return brandA - brandB;
      if (car.effectivePrice == null) return 0;
      return Math.abs((a.effectivePrice ?? 0) - car.effectivePrice) - Math.abs((b.effectivePrice ?? 0) - car.effectivePrice);
    })
    .slice(0, 8);
}

export default function CarDetail() {
  const { id } = useParams();
  const carQ = useCar(id);
  const { t } = useI18n();

  if (carQ.isError && !carQ.data) {
    if (carQ.error && carQ.error.status === 404) return <CarNotFound />;
    return (
      <div className="container-site pb-20 pt-32">
        <ErrorState onRetry={carQ.refetch} />
      </div>
    );
  }
  if (!carQ.data) return <DetailSkeleton label={t('common.loading')} />;
  return <CarDetailView key={carQ.data.id} car={carQ.data} />;
}

function CarDetailView({ car }) {
  const i18n = useI18n();
  const { t, plural, enumLabel, fmtKm, fmtPrice, fmtMonth, lang } = i18n;
  const { data: cars } = useCars();
  const actions = useCarActions(car);
  const openCall = useCallSheet();
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [financeOpen, setFinanceOpen] = useState(false);
  const [tradeOpen, setTradeOpen] = useState(false);
  const pageRef = useRef(null);
  useReveal(pageRef, [Boolean(cars)]);

  const title = carTitle(car);
  const titleYear = carTitleYear(car);
  const sold = car.status === 'sold';
  const reserved = car.status === 'reserved';
  const arriving = car.status === 'arriving';
  const n = car.images.length;
  const badges = carBadges(car, i18n, { newLabel: 'card.badgeNewArrival' });
  const similar = useMemo(() => similarCars(car, cars), [car, cars]);
  const description = (lang === 'en' ? car.descriptionEn : car.descriptionSq) || car.description || (lang === 'en' ? car.descriptionSq : car.descriptionEn);
  const month = fmtMonth(car.arrivalDate);
  const waHref = waLink(carMessage(t, car, reserved ? 'availability' : 'car'));
  const specLine = [car.year, car.km != null ? fmtKm(car.km) : null, car.hp ? t('common.ps', { hp: car.hp }) : null, car.code ? t('common.code', { code: car.code }) : null].filter(Boolean).join(' · ');
  const years = Math.round(CONFIG.finance.defaultMonths / 12);

  const specs = [
    ['detail.year', car.year],
    ['detail.km', car.km != null ? fmtKm(car.km) : null],
    ['detail.engine', car.engine],
    ['detail.power', car.hp ? t('common.ps', { hp: car.hp }) : null],
    ['detail.fuel', car.fuel ? enumLabel('fuel', car.fuel) : null],
    ['detail.transmission', car.transmission ? enumLabel('transmission', car.transmission) : null],
    ['detail.body', car.bodyType ? enumLabel('bodyType', car.bodyType) : null],
    ['detail.drivetrain', car.drivetrain ? enumLabel('drivetrain', car.drivetrain) : null],
    ['detail.colour', car.colour],
    ['detail.code', car.code],
    ['detail.acceleration', car.acceleration],
    ['detail.topSpeed', car.topSpeed]
  ].filter(([, v]) => v != null && v !== '');

  const metaPrice = sold ? t('detail.soldLabel') : priceText(car, i18n);
  const thumbs = car.images.slice(0, THUMBS);
  const remaining = n - THUMBS;
  const similarLink = `/vetura?brand=${encodeURIComponent(car.brandSlug)}${car.bodyType ? `&bodyType=${car.bodyType}` : ''}`;

  return (
    <div ref={pageRef}>
      <Seo
        title={titleYear}
        description={t('meta.car.description', { title: titleYear, specs: specParts(car, i18n).join(', '), price: metaPrice })}
        path={`/vetura/${encodeURIComponent(car.id)}`}
        image={car.images[0]}
        jsonLd={carJsonLd(car)}
        type="product"
      />
      <div className="container-site pb-10 pt-24 tablet:pt-28">
        <nav aria-label={t('detail.breadcrumb')}>
          <ol className="flex flex-wrap items-center gap-1.5 font-mono text-xs text-muted">
            <li><Link to="/" className="inline-flex min-h-[32px] items-center hover:text-text">{t('nav.home')}</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link to="/vetura" className="inline-flex min-h-[32px] items-center hover:text-text">{t('nav.vehicles')}</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-text/85">{titleYear}</li>
          </ol>
        </nav>

        <div className="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(340px,1fr)] lg:gap-12">
          {/* ── gallery ── */}
          <div className="min-w-0">
            <div className="-mx-4 tablet:mx-0">
              <Carousel
                images={car.images}
                title={title}
                brandSlug={car.brandSlug}
                aspect="aspect-[4/3]"
                rounded="tablet:rounded-card"
                eager
                index={index}
                onIndexChange={setIndex}
                onOpen={() => n && setLightbox(true)}
                sizes="(max-width: 1023px) 100vw, 60vw"
                overlay={badges.length ? (
                  <div className="pointer-events-none absolute left-3 top-3 flex gap-1.5">
                    {badges.map(b => <span key={b.key} className={`badge ${b.tone === 'accent' ? 'badge-accent' : 'badge-light'}`}>{b.text}</span>)}
                  </div>
                ) : null}
              />
            </div>
            {n > 1 && (
              <ul className="mt-3 grid grid-cols-4 gap-2 tablet:grid-cols-8" aria-label={t('detail.gallery')}>
                {thumbs.map((src, i) => {
                  const isMore = i === THUMBS - 1 && remaining > 0;
                  return (
                    <li key={i}>
                      <button
                        type="button"
                        onClick={() => { setIndex(i); if (isMore) setLightbox(true); }}
                        aria-label={isMore ? plural('detail.morePhotos', remaining + 1) : t('detail.openPhoto', { i: i + 1, n })}
                        aria-current={i === index ? 'true' : undefined}
                        className={`relative block aspect-[4/3] w-full overflow-hidden rounded-lg bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text ${i === index ? 'ring-2 ring-text' : 'opacity-75 hover:opacity-100'}`}
                      >
                        <img src={src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                        {isMore && (
                          <span className="absolute inset-0 flex items-center justify-center bg-black/65 font-mono text-sm text-white">
                            {plural('detail.morePhotos', remaining + 1)}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* ── sticky panel ── */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-2"><BrandMark slug={car.brandSlug} className="h-5 w-6" /></span>
              <span className="text-text/85">{car.brand}</span>
            </div>
            <h1 className="mt-3 font-display text-[36px] font-semibold leading-[1.02] tracking-display tablet:text-[48px]">{car.model}</h1>
            {specLine && <p className="mt-2 font-mono text-[13px] text-muted">{specLine}</p>}

            <div className="mt-6 rounded-card border border-border bg-surface p-5">
              {sold ? (
                <p className="font-mono text-lg uppercase tracking-eyebrow text-text">{t('detail.soldLabel')}</p>
              ) : car.effectivePrice == null ? (
                <p className="font-display text-2xl font-semibold tracking-display">
                  {t('common.onRequest')} <span className="block text-base font-normal text-muted">— {t('common.onRequestNote')}</span>
                </p>
              ) : (
                <div>
                  <p className="font-mono text-xs uppercase tracking-eyebrow text-muted">{car.hasActiveOffer ? t('detail.offerLabel') : t('detail.priceLabel')}</p>
                  <div className="mt-1 flex flex-wrap items-baseline gap-x-3">
                    <span className={`font-display text-[40px] font-semibold leading-none tracking-display ${car.hasActiveOffer ? 'text-accent' : 'text-text'}`}>{fmtPrice(car.effectivePrice)}</span>
                    {car.hasActiveOffer && car.price != null && <span className="price-strike font-mono"><span className="sr-only">{t('common.was', { price: '' })}</span>{fmtPrice(car.price)}</span>}
                  </div>
                </div>
              )}

              {reserved && <p className="mt-4 rounded-2xl bg-surface-2 px-4 py-3 text-sm text-text/90">{t('detail.reservedNotice')}</p>}
              {arriving && <p className="mt-4 rounded-2xl bg-surface-2 px-4 py-3 text-sm text-text/90">{month ? t('detail.arrivingNotice', { month }) : t('detail.arrivingSoonNotice')}</p>}
              {sold && <p className="mt-3 text-sm text-muted">{t('detail.soldNotice')}</p>}

              {sold ? (
                <div className="mt-5"><Button to={similarLink} arrow className="w-full">{t('detail.findSimilar')}</Button></div>
              ) : (
                <>
                  <div className="mt-5 flex flex-col gap-2.5">
                    {CONFIG.contact.whatsapp && (
                      <Button href={waHref} target="_blank" rel="noopener noreferrer" variant="whatsapp" icon="whatsapp" className="min-h-[56px] w-full text-base">
                        {reserved ? t('detail.askAvailability') : t('detail.whatsapp')}
                      </Button>
                    )}
                    <div className="grid grid-cols-2 gap-2.5">
                      {CONFIG.contact.viber && (
                        <Button href={viberLink()} variant="secondary" icon="viber">{t('detail.viber')}</Button>
                      )}
                      <Button variant="secondary" icon="phone" onClick={() => openCall(carMessage(t, car, reserved ? 'availability' : 'car'))}>{t('detail.call')}</Button>
                    </div>
                    <div className="grid grid-cols-3 gap-2.5">
                      <Button variant="ghost" icon="heart" onClick={actions.toggleFav} aria-pressed={actions.isFav} className="border border-border !px-3">{actions.isFav ? t('detail.saved') : t('detail.save')}</Button>
                      <Button variant="ghost" icon="share" onClick={actions.share} className="border border-border !px-3">{t('detail.share')}</Button>
                      <Button variant="ghost" icon="compare" onClick={actions.toggleCompare} aria-pressed={actions.isCompared} className="border border-border !px-3">{t('detail.compare')}</Button>
                    </div>
                  </div>
                  {car.effectivePrice != null && (
                    <button
                      type="button"
                      onClick={() => setFinanceOpen(true)}
                      className="group mt-4 flex min-h-tap w-full items-center justify-between rounded-2xl border border-border px-4 text-left text-sm text-text/90 transition-colors hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text"
                    >
                      <span className="flex items-center gap-2"><Icon name="calculator" size={18} />
                        {t('detail.financeTeaser', { pct: 100 - CONFIG.finance.defaultDownPct, years: plural('common.years', years) }).replace(/\s*→\s*$/, '')}
                      </span>
                      <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1"><Icon name="arrowRight" size={18} /></span>
                    </button>
                  )}
                </>
              )}
            </div>

            {arriving && (
              <div className="mt-5 rounded-card border border-border bg-surface p-5">
                <h2 className="font-display text-xl font-semibold tracking-display">{t('lead.notifyTitle')}</h2>
                <p className="mb-4 mt-1 text-sm text-muted">{t('lead.notifyIntro')}</p>
                <LeadForm source="notify" car={car} withWhatsapp submitLabel={t('lead.notifySubmit')} />
              </div>
            )}
          </aside>
        </div>

        {/* ── specs, description, equipment ── */}
        <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1.45fr)_minmax(340px,1fr)] lg:gap-12">
          <div className="min-w-0 space-y-12">
            {specs.length > 0 && (
              <section className="reveal" aria-labelledby="specs-title">
                <h2 id="specs-title" className="font-display text-2xl font-semibold tracking-display">{t('detail.specs')}</h2>
                <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-card border border-border bg-border tablet:grid-cols-3">
                  {specs.map(([label, value]) => (
                    <div key={label} className="bg-surface p-4">
                      <dt className="font-mono text-[11px] uppercase tracking-eyebrow text-muted">{t(label)}</dt>
                      <dd className="mt-1 text-[15px] text-text">{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
            {description && (
              <section className="reveal" aria-labelledby="desc-title">
                <h2 id="desc-title" className="font-display text-2xl font-semibold tracking-display">{t('detail.description')}</h2>
                <p className="mt-4 whitespace-pre-line text-[16px] leading-relaxed text-text/85">{description}</p>
              </section>
            )}
            {car.features.length > 0 && (
              <section className="reveal" aria-labelledby="eq-title">
                <h2 id="eq-title" className="font-display text-2xl font-semibold tracking-display">{t('detail.equipment')}</h2>
                <ul className="mt-5 grid gap-2 tablet:grid-cols-2">
                  {car.features.map(f => (
                    <li key={f} className="flex items-start gap-3 rounded-2xl border border-border bg-surface px-4 py-3 text-[15px] text-text/90">
                      <span className="mt-0.5 text-text"><Icon name="check" size={18} /></span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {!sold && (
            <div className="space-y-5">
              <section className="reveal rounded-card border border-border bg-surface p-6" aria-labelledby="contact-title">
                <h2 id="contact-title" className="font-display text-xl font-semibold tracking-display">{t('detail.contactTitle')}</h2>
                <div className="mt-4">
                  <LeadForm source="detail" car={car} withNotes withWhatsapp />
                </div>
              </section>
              {CONFIG.tradeIn.enabled && (
                <section className="reveal rounded-card border border-border bg-surface p-6" aria-labelledby="trade-title">
                  <h2 id="trade-title" className="font-display text-xl font-semibold tracking-display">{t('detail.tradeTitle')}</h2>
                  <p className="mt-1 text-sm text-muted">{t('detail.tradeText')}</p>
                  <div className="mt-4"><Button variant="secondary" icon="swap" onClick={() => setTradeOpen(true)}>{t('detail.tradeCta')}</Button></div>
                </section>
              )}
            </div>
          )}
        </div>
      </div>

      {similar.length > 0 && (
        <Rail id="similar" title={t('detail.similar')} viewAll={{ to: similarLink, label: t('featured.viewAll') }}>
          {similar.map(c => <CarCard key={c.id} car={c} variant="rail" />)}
        </Rail>
      )}

      <Lightbox open={lightbox} onClose={() => setLightbox(false)} images={car.images} index={index} onIndexChange={setIndex} title={title} brandSlug={car.brandSlug} />
      <FinanceDialog open={financeOpen} onClose={() => setFinanceOpen(false)} car={car} />
      <TradeInDialog open={tradeOpen} onClose={() => setTradeOpen(false)} />
    </div>
  );
}

function CarNotFound() {
  const { t } = useI18n();
  return (
    <>
      <Seo title={t('meta.notFound.title')} description={t('meta.notFound.description')} />
      <section className="container-site flex min-h-[70svh] flex-col items-start justify-center pb-16 pt-32">
        <h1 className="font-display text-[38px] font-semibold leading-[1.02] tracking-display tablet:text-6xl">{t('detail.notFoundTitle')}</h1>
        <p className="mt-4 max-w-xl text-lg text-muted">{t('detail.notFoundText')}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button to="/vetura" arrow>{t('detail.backToStock')}</Button>
          <Button to="/" variant="secondary">{t('notFound.home')}</Button>
        </div>
      </section>
    </>
  );
}

function DetailSkeleton({ label }) {
  return (
    <div className="container-site pt-24 tablet:pt-28" aria-busy="true" aria-label={label}>
      <div aria-hidden="true" className="grid gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(340px,1fr)] lg:gap-12">
        <div className="skeleton-block -mx-4 aspect-[4/3] tablet:mx-0 tablet:rounded-card" />
        <div className="space-y-4">
          <div className="skeleton-block h-4 w-24 rounded" />
          <div className="skeleton-block h-12 w-3/4 rounded-xl" />
          <div className="skeleton-block h-4 w-1/2 rounded" />
          <div className="skeleton-block h-48 w-full rounded-card" />
        </div>
      </div>
    </div>
  );
}

export { DetailSkeleton };
