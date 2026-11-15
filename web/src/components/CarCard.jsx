import { memo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Carousel from './Carousel.jsx';
import BrandMark from './BrandMark.jsx';
import Dialog from './Dialog.jsx';
import Icon from './Icon.jsx';
import { LeadDialog } from './LeadForm.jsx';
import { useToast } from './Toast.jsx';
import { copyText } from './ContactActions.jsx';
import { compareStore, favsStore, useCompareIds, useFavIds } from '../lib/collections.js';
import { carBadges, carTitle, priceText, specParts } from '../lib/carText.js';
import { absoluteUrl, carMessage, waLink } from '../lib/whatsapp.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

/** Save / compare / share actions shared by the card and the detail page. */
export function useCarActions(car) {
  const i18n = useI18n();
  const { t } = i18n;
  const toast = useToast();
  const favIds = useFavIds();
  const compareIds = useCompareIds();
  const isFav = favIds.includes(car.id);
  const isCompared = compareIds.includes(car.id);

  const toggleFav = () => {
    const r = favsStore.toggle(car.id);
    toast(r === 'added' ? t('favs.added') : t('favs.removed'));
  };
  const toggleCompare = () => {
    const r = compareStore.toggle(car.id);
    toast(r === 'full' ? t('compare.max') : r === 'added' ? t('compare.added') : t('compare.removed'));
  };
  const share = async () => {
    const url = absoluteUrl(`/vetura/${encodeURIComponent(car.id)}`);
    const title = carTitle(car);
    if (navigator.share) {
      try {
        await navigator.share({ title, text: t('share.text', { title }), url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    toast((await copyText(url)) ? t('share.copied') : t('share.copyFailed'));
  };
  const whatsappHref = waLink(carMessage(t, car, car.status === 'reserved' ? 'availability' : 'car'));
  return { isFav, isCompared, toggleFav, toggleCompare, share, whatsappHref };
}

function Badges({ car, i18n }) {
  const badges = carBadges(car, i18n);
  if (!badges.length) return null;
  return (
    <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
      {badges.map(b => (
        <span key={b.key} className={`badge ${b.tone === 'accent' ? 'badge-accent' : 'badge-light'}`}>{b.text}</span>
      ))}
    </div>
  );
}

/**
 * One car card, one DOM; only the layout changes by width (no UA sniffing).
 * Phone (<744px): YouTube mobile feed anatomy — full-bleed 16:9 carousel,
 *   40–48px brand circle, 2-line title, mono spec line, "See more →", ⋮ sheet.
 * Tablet/desktop (≥744px): rounded 20px card, 4:3 carousel, brand logo inline,
 *   spec line, divider, price + heart/compare. Hover lift on fine pointers only.
 * variant 'rail': not full-bleed on phone (12px photo radius), swipe disabled.
 */
function CarCard({ car, variant = 'feed', eager = false, sold = false }) {
  const i18n = useI18n();
  const { t } = i18n;
  const navigate = useNavigate();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const moreRef = useRef(null);
  const actions = useCarActions(car);
  const href = `/vetura/${encodeURIComponent(car.id)}`;
  const title = carTitle(car);
  const rail = variant === 'rail';
  const specs = specParts(car, i18n);
  const phoneLine = [...specs, sold ? null : priceText(car, i18n)].filter(Boolean).join(' · ');

  const open = e => {
    if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1)) {
      window.open(href, '_blank', 'noopener');
      return;
    }
    navigate(href);
  };

  const sheetItem = 'flex min-h-[56px] w-full items-center gap-4 rounded-2xl px-4 text-left text-[16px] text-text transition-colors hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text';

  return (
    <article
      className={`car-card relative flex flex-col ${rail ? '' : ''} tablet:overflow-hidden tablet:rounded-card tablet:border tablet:border-border tablet:bg-surface ${sold ? '' : 'car-card-grid'}`}
      aria-label={title}
    >
      <div className={rail ? '' : '-mx-4 tablet:mx-0'}>
        <Carousel
          images={car.images}
          title={title}
          brandSlug={car.brandSlug}
          aspect="aspect-video tablet:aspect-[4/3]"
          rounded={rail ? 'rounded-xl tablet:rounded-none' : ''}
          swipe={!rail}
          eager={eager}
          onOpen={open}
          sizes="(max-width: 743px) 100vw, (max-width: 1023px) 50vw, 33vw"
          overlay={<Badges car={car} i18n={i18n} />}
        />
      </div>

      {/* ── phone: YouTube anatomy ── */}
      <div className="flex gap-3 pt-3 tablet:hidden">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-2 text-text">
          <BrandMark slug={car.brandSlug} className="h-5 w-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-[16px] font-semibold leading-snug text-text">
            <Link to={href} className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text">{title}</Link>
          </h3>
          <p className="mt-1 font-mono text-[12px] leading-relaxed text-muted">
            {sold ? <>{specs.join(' · ')}<br /><span className="text-text/80">{t('hallRail.soldBy')}</span></> : phoneLine}
          </p>
          <Link to={href} tabIndex={-1} className="mt-1 inline-flex min-h-[32px] items-center text-sm text-text/85 hover:text-text">
            {t('card.seeMore')}
          </Link>
        </div>
        {!sold && (
          <button
            ref={moreRef}
            type="button"
            onClick={() => setSheetOpen(true)}
            aria-label={t('card.more', { title })}
            aria-haspopup="dialog"
            className="-mr-3 -mt-1 inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-text/80 hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text"
          >
            <Icon name="dots" size={22} />
          </button>
        )}
      </div>

      {/* ── tablet / desktop: grid card ── */}
      <div className="hidden flex-1 flex-col p-4 tablet:flex lg:p-5">
        <div className="flex items-center gap-2.5">
          <BrandMark slug={car.brandSlug} className="h-5 w-6 shrink-0 text-text" />
          <h3 className="min-w-0 truncate font-display text-[19px] font-semibold tracking-display text-text">
            <Link to={href} className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text">{title}</Link>
          </h3>
        </div>
        <p className="mt-1.5 font-mono text-[12px] text-muted">{specs.join(' · ')}</p>
        <div className="mt-4 border-t border-border" />
        <div className="mt-3 flex items-center justify-between gap-3">
          {sold ? (
            <span className="font-mono text-[12px] uppercase tracking-eyebrow text-text/80">{t('hallRail.soldBy')}</span>
          ) : (
            <div className="min-w-0">
              {car.effectivePrice == null ? (
                <span className="font-mono text-[13px] uppercase tracking-wider text-text">{t('common.askForPriceUpper')}</span>
              ) : (
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className={`font-display text-xl font-semibold tracking-display ${car.hasActiveOffer ? 'text-accent' : 'text-text'}`}>{i18n.fmtPrice(car.effectivePrice)}</span>
                  {car.hasActiveOffer && car.price != null && (
                    <span className="price-strike text-sm"><span className="sr-only">{t('common.was', { price: '' })}</span>{i18n.fmtPrice(car.price)}</span>
                  )}
                </div>
              )}
            </div>
          )}
          {!sold && (
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={actions.toggleFav}
                aria-pressed={actions.isFav}
                aria-label={actions.isFav ? t('card.unsave') : t('card.save')}
                className={`inline-flex h-12 w-12 items-center justify-center rounded-full border border-border transition-colors hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text ${actions.isFav ? 'bg-text text-bg' : 'text-text'}`}
              >
                <Icon name="heart" size={19} />
              </button>
              <button
                type="button"
                onClick={actions.toggleCompare}
                aria-pressed={actions.isCompared}
                aria-label={actions.isCompared ? t('card.uncompare') : t('card.compare')}
                className={`inline-flex h-12 w-12 items-center justify-center rounded-full border border-border transition-colors hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text ${actions.isCompared ? 'bg-text text-bg' : 'text-text'}`}
              >
                <Icon name="compare" size={19} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── ⋮ sheet (phone) ── */}
      <Dialog open={sheetOpen} onClose={() => setSheetOpen(false)} title={title} variant="sheet">
        <ul className="flex flex-col gap-1">
          <li>
            <button type="button" className={sheetItem} onClick={() => { actions.toggleFav(); setSheetOpen(false); }}>
              <Icon name="heart" size={22} />
              <span>{actions.isFav ? t('card.unsave') : t('card.save')}</span>
            </button>
          </li>
          <li>
            <button type="button" className={sheetItem} onClick={() => { actions.toggleCompare(); setSheetOpen(false); }}>
              <Icon name="compare" size={22} />
              <span>{actions.isCompared ? t('card.uncompare') : t('card.compare')}</span>
            </button>
          </li>
          <li>
            <button type="button" className={sheetItem} onClick={() => { setSheetOpen(false); actions.share(); }}>
              <Icon name="share" size={22} />
              <span>{t('card.share')}</span>
            </button>
          </li>
          <li>
            <a href={actions.whatsappHref} target="_blank" rel="noopener noreferrer" className={sheetItem} onClick={() => setSheetOpen(false)}>
              <span className="text-whatsapp"><Icon name="whatsapp" size={22} /></span>
              <span>{t('card.askWhatsApp')}</span>
              <span className="sr-only">{t('common.newTab')}</span>
            </a>
          </li>
          <li>
            <button type="button" className={sheetItem} onClick={() => { setSheetOpen(false); setAskOpen(true); }}>
              <Icon name="phone" size={22} />
              <span>{t('card.askAbout')}</span>
            </button>
          </li>
          <li className="mt-2 border-t border-border pt-2">
            <button type="button" className={`${sheetItem} justify-center text-muted`} onClick={() => setSheetOpen(false)}>
              {t('common.cancel')}
            </button>
          </li>
        </ul>
      </Dialog>

      <LeadDialog
        open={askOpen}
        onClose={() => setAskOpen(false)}
        title={t('lead.askTitle')}
        intro={t('lead.askIntro', { title })}
        source="card"
        car={car}
      />
    </article>
  );
}

export default memo(CarCard);

/**
 * Skeleton with the same anatomy: phone = full-width 16:9 rectangle, circle,
 * two long bars + one short bar (#3F3F3F on #0F0F0F, 1.4s shimmer);
 * tablet/desktop = the grid card's shape.
 */
export function CarCardSkeleton({ variant = 'feed' }) {
  const rail = variant === 'rail';
  return (
    <div className="skeleton-surface flex flex-col tablet:overflow-hidden tablet:rounded-card tablet:border tablet:border-border" aria-hidden="true">
      <div className={rail ? '' : '-mx-4 tablet:mx-0'}>
        <div className={`skeleton-block aspect-video tablet:aspect-[4/3] ${rail ? 'rounded-xl tablet:rounded-none' : ''}`} />
      </div>
      <div className="flex gap-3 pb-1 pt-3 tablet:hidden">
        <div className="skeleton-block h-11 w-11 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2.5 pt-0.5">
          <div className="skeleton-block h-3.5 w-[92%] rounded" />
          <div className="skeleton-block h-3.5 w-[78%] rounded" />
          <div className="skeleton-block h-3.5 w-[34%] rounded" />
        </div>
      </div>
      <div className="hidden space-y-3 p-4 tablet:block lg:p-5">
        <div className="skeleton-block h-5 w-3/4 rounded" />
        <div className="skeleton-block h-3 w-2/3 rounded" />
        <div className="border-t border-border pt-3">
          <div className="flex items-center justify-between">
            <div className="skeleton-block h-5 w-24 rounded" />
            <div className="flex gap-1">
              <div className="skeleton-block h-12 w-12 rounded-full" />
              <div className="skeleton-block h-12 w-12 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
