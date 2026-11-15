import { useRef } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { Eyebrow } from './Button.jsx';
import { useI18n } from '../i18n/I18nProvider.jsx';

/**
 * Horizontal rail: native scrolling with scroll-snap; arrow buttons only on
 * fine pointers. Items: ~85vw on phone, fixed widths on tablet/desktop.
 */
export default function Rail({ id, eyebrow, title, sub, viewAll, children, itemClass = 'w-[85vw] tablet:w-[340px] lg:w-[380px]' }) {
  const { t } = useI18n();
  const scroller = useRef(null);
  const by = dir => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const items = Array.isArray(children) ? children : [children];

  return (
    <section className="section" aria-labelledby={`${id}-title`}>
      <div className="container-site">
        <div className="reveal flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            <h2 id={`${id}-title`} className="section-title mt-3">{title}</h2>
            {sub && <p className="mt-3 text-muted">{sub}</p>}
          </div>
          <div className="flex items-center gap-2">
            {viewAll && (
              <Link to={viewAll.to} className="group inline-flex min-h-tap items-center gap-2 rounded-pill px-2 text-[15px] text-text/85 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text">
                <span>{viewAll.label}</span>
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1"><Icon name="arrowRight" size={18} /></span>
              </Link>
            )}
            <div className="rail-arrows hidden gap-2">
              <button type="button" onClick={() => by(-1)} aria-label={t('rail.prev')} className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-border bg-surface-2 text-text hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text">
                <Icon name="chevronLeft" size={20} />
              </button>
              <button type="button" onClick={() => by(1)} aria-label={t('rail.next')} className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-border bg-surface-2 text-text hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text">
                <Icon name="chevronRight" size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
      <div
        ref={scroller}
        className="rail mt-8 flex gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 tablet:scroll-px-6 tablet:gap-5 tablet:px-6 xl:px-[max(24px,calc((100vw-1360px)/2+24px))] xl:scroll-px-[max(24px,calc((100vw-1360px)/2+24px))]"
        role="list"
      >
        {items.map((child, i) => (
          <div key={child && child.key != null ? child.key : i} role="listitem" className={`reveal-rail shrink-0 ${itemClass}`}>
            {child}
          </div>
        ))}
      </div>
    </section>
  );
}
