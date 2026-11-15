import { useEffect, useRef, useState } from 'react';
import Dots from './Dots.jsx';
import Icon from './Icon.jsx';
import BrandMark from './BrandMark.jsx';
import { refreshScrollTriggers } from '../lib/gsap.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

const LOCK_DISTANCE = 8;     // px before deciding horizontal vs vertical intent
const SWIPE_DISTANCE = 40;   // px to advance
const FLICK_VELOCITY = 0.45; // px/ms to advance on a quick flick

/**
 * Photo carousel (PART 12): pointer swipe with horizontal-intent detection
 * (touch-action: pan-y — vertical page scroll is never blocked), 40px / flick
 * threshold, 450ms cubic-bezier(0.22,1,0.36,1) track, rubber-band at the ends,
 * a tap opens the car (a swipe never does), ←/→ when focused, lazy images
 * (current + next, plus the previous after moving back), fixed aspect box.
 */
export default function Carousel({
  images = [],
  title,
  brandSlug,
  brandLogo,
  aspect = 'aspect-video',
  rounded = '',
  swipe = true,
  eager = false,
  onOpen,
  overlay = null,
  sizes,
  className = '',
  index: controlledIndex,
  onIndexChange,
  fit = 'cover',
  showDots = true
}) {
  const { t } = useI18n();
  const n = images.length;
  const [innerIndex, setInnerIndex] = useState(0);
  const index = controlledIndex ?? innerIndex;
  const setIndex = i => (onIndexChange ? onIndexChange(i) : setInnerIndex(i));
  const [loaded, setLoaded] = useState(() => new Set([0, 1]));
  const trackRef = useRef(null);
  const drag = useRef(null);
  const suppressClick = useRef(false);
  const prevIndex = useRef(0);

  useEffect(() => {
    const movedBack = index < prevIndex.current;
    prevIndex.current = index;
    setLoaded(prev => {
      const want = [index, index + 1];
      if (movedBack) want.push(index - 1);
      if (want.every(i => i < 0 || i >= n || prev.has(i))) return prev;
      const next = new Set(prev);
      want.forEach(i => { if (i >= 0 && i < n) next.add(i); });
      return next;
    });
  }, [index, n]);

  const go = i => setIndex(Math.max(0, Math.min(n - 1, i)));

  const setTrack = (dx, dragging) => {
    const el = trackRef.current;
    if (!el) return;
    el.classList.toggle('is-dragging', dragging);
    el.style.transform = `translate3d(calc(${-index * 100}% + ${dx}px), 0, 0)`;
  };

  const onPointerDown = e => {
    if (!swipe || n < 2 || (e.pointerType === 'mouse' && e.button !== 0)) return;
    drag.current = { x: e.clientX, y: e.clientY, t: performance.now(), lock: null, id: e.pointerId, dx: 0 };
  };

  const onPointerMove = e => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (d.lock === null) {
      if (Math.abs(dx) < LOCK_DISTANCE && Math.abs(dy) < LOCK_DISTANCE) return;
      d.lock = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (d.lock === 'y') { drag.current = null; return; }
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    }
    const atStart = index === 0 && dx > 0;
    const atEnd = index === n - 1 && dx < 0;
    d.dx = atStart || atEnd ? dx * 0.35 : dx;
    setTrack(d.dx, true);
  };

  const endDrag = e => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.lock !== 'x') return;
    const dt = Math.max(1, performance.now() - d.t);
    const v = d.dx / dt;
    let next = index;
    if (d.dx <= -SWIPE_DISTANCE || v <= -FLICK_VELOCITY) next = index + 1;
    else if (d.dx >= SWIPE_DISTANCE || v >= FLICK_VELOCITY) next = index - 1;
    suppressClick.current = true;
    window.setTimeout(() => { suppressClick.current = false; }, 0);
    const clamped = Math.max(0, Math.min(n - 1, next));
    const el = trackRef.current;
    if (el) {
      el.classList.remove('is-dragging');
      el.style.transform = `translate3d(${-clamped * 100}%, 0, 0)`;
    }
    setIndex(clamped);
    if (e && e.currentTarget && e.currentTarget.hasPointerCapture && e.currentTarget.hasPointerCapture(e.pointerId)) {
      try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    }
  };

  const onClick = e => {
    if (suppressClick.current) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (e.target.closest('button')) return;
    if (onOpen) onOpen(e, index);
  };

  const onKeyDown = e => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
    else if (e.key === 'Enter' && onOpen && e.target === e.currentTarget) { onOpen(e, index); }
  };

  if (n === 0) {
    return (
      <div className={`relative ${aspect} ${rounded} flex items-center justify-center overflow-hidden bg-surface-2 ${className}`}
           onClick={onOpen ? e => onOpen(e) : undefined}
           role={onOpen ? 'presentation' : undefined}>
        <BrandMark slug={brandSlug} logo={brandLogo} className="h-1/4 w-1/3 text-white/25" />
        <span className="absolute bottom-3 left-1/2 -translate-x-1/2 font-mono text-[11px] uppercase tracking-eyebrow text-muted">{t('carousel.noPhoto')}</span>
        {overlay}
      </div>
    );
  }

  return (
    <div
      className={`carousel group/carousel relative ${aspect} ${rounded} select-none overflow-hidden bg-surface-2 outline-none focus-visible:ring-2 focus-visible:ring-text focus-visible:ring-offset-2 focus-visible:ring-offset-bg ${onOpen ? 'cursor-pointer' : ''} ${className}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={t('carousel.label', { title })}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onClickCapture={onClick}
    >
      <div
        className="absolute inset-0"
        style={{ touchAction: 'pan-y' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div
          ref={trackRef}
          className="carousel-track flex h-full"
          style={{ transform: `translate3d(${-index * 100}%, 0, 0)` }}
        >
          {images.map((src, i) => (
            <div
              key={i}
              className="relative h-full w-full shrink-0"
              role="group"
              aria-roledescription="slide"
              aria-label={t('carousel.slide', { i: i + 1, n })}
              aria-hidden={i !== index ? 'true' : undefined}
            >
              {loaded.has(i) && (
                <img
                  src={src}
                  alt={t('carousel.alt', { title, i: i + 1, n })}
                  loading={eager && i === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  draggable="false"
                  sizes={sizes}
                  onLoad={i === 0 ? () => refreshScrollTriggers(300) : undefined}
                  className={`carousel-img h-full w-full transition-transform duration-500 ease-out ${fit === 'contain' ? 'object-contain' : 'object-cover'}`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {overlay}

      {n > 1 && (
        <>
          <span className="pointer-events-none absolute right-3 top-3 rounded-pill bg-black/65 px-2 py-0.5 font-mono text-[11px] text-white backdrop-blur" aria-hidden="true">
            {t('carousel.counter', { i: index + 1, n })}
          </span>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-12 items-end justify-center bg-gradient-to-t from-black/45 to-transparent pb-3">
            {showDots && <Dots count={n} active={index} />}
          </div>
          <span className="sr-only" aria-live="polite">{t('carousel.slide', { i: index + 1, n })}</span>
          <button
            type="button"
            tabIndex={-1}
            aria-label={t('carousel.prev')}
            onClick={e => { e.stopPropagation(); go(index - 1); }}
            disabled={index === 0}
            className="carousel-arrow absolute left-2 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white opacity-0 backdrop-blur transition-opacity duration-200 disabled:pointer-events-none disabled:opacity-0 group-hover/carousel:opacity-100"
          >
            <Icon name="chevronLeft" size={20} />
          </button>
          <button
            type="button"
            tabIndex={-1}
            aria-label={t('carousel.next')}
            onClick={e => { e.stopPropagation(); go(index + 1); }}
            disabled={index === n - 1}
            className="carousel-arrow absolute right-2 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white opacity-0 backdrop-blur transition-opacity duration-200 disabled:pointer-events-none disabled:opacity-0 group-hover/carousel:opacity-100"
          >
            <Icon name="chevronRight" size={20} />
          </button>
        </>
      )}
    </div>
  );
}
