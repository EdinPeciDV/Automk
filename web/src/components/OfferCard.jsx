import { Link } from 'react-router-dom';
import BrandMark from './BrandMark.jsx';
import { getNow } from '../config.js';
import { carTitle, specParts } from '../lib/carText.js';
import { parseTime } from '../lib/normalize.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

const DAY = 24 * 60 * 60 * 1000;

/** "Until 31 January 2027" · "Ends in 5 days" · "Ends today" · "Limited time" */
export function offerEndLabel(car, i18n) {
  const { t, plural, fmtDate } = i18n;
  if (!car.offerEndsAt) return t('offers.limited');
  const end = parseTime(car.offerEndsAt);
  if (!Number.isFinite(end)) return t('offers.limited');
  const left = end - getNow();
  if (left < DAY && new Date(end).toDateString() === new Date(getNow()).toDateString()) return t('offers.endsToday');
  const days = Math.ceil(left / DAY);
  if (days <= 30) return plural('offers.endsIn', days);
  return t('offers.until', { date: fmtDate(car.offerEndsAt) });
}

/** Offer card: photo, OFFER badge, struck-through original price, offer price, end date. */
export default function OfferCard({ car }) {
  const i18n = useI18n();
  const { t, fmtPrice } = i18n;
  const href = `/vetura/${encodeURIComponent(car.id)}`;
  const title = carTitle(car);
  const saving = car.price != null && car.offerPrice != null ? car.price - car.offerPrice : null;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface transition-colors hover:border-border-strong">
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-2">
        {car.images[0] ? (
          <img src={car.images[0]} alt={title} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
        ) : (
          <div className="flex h-full items-center justify-center text-white/25"><BrandMark slug={car.brandSlug} className="h-1/4 w-1/3" /></div>
        )}
        <span className="badge badge-accent absolute left-3 top-3">{t('card.badgeOffer')}</span>
      </div>
      <div className="flex flex-1 flex-col p-4 lg:p-5">
        <div className="flex items-center gap-2.5">
          <BrandMark slug={car.brandSlug} className="h-5 w-6 shrink-0 text-text" />
          <h3 className="min-w-0 truncate font-display text-lg font-semibold tracking-display">
            <Link to={href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-card focus-visible:after:ring-2 focus-visible:after:ring-text">{title}</Link>
          </h3>
        </div>
        <p className="mt-1 font-mono text-[12px] text-muted">{specParts(car, i18n).join(' · ')}</p>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-4">
          <div>
            {car.price != null && <p className="price-strike font-mono text-sm"><span className="sr-only">{t('common.was', { price: '' })}</span>{fmtPrice(car.price)}</p>}
            <p className="font-display text-2xl font-semibold tracking-display text-accent">{fmtPrice(car.offerPrice)}</p>
          </div>
          <div className="text-right">
            {saving > 0 && <p className="font-mono text-[12px] text-text/85">{t('offers.youSave', { amount: fmtPrice(saving) })}</p>}
            <p className="font-mono text-[12px] uppercase tracking-wider text-muted">
              <span aria-hidden="true" className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-accent align-middle" />
              {offerEndLabel(car, i18n)}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
