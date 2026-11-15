import { useRef } from 'react';
import { createPortal } from 'react-dom';
import Carousel from './Carousel.jsx';
import Icon from './Icon.jsx';
import { useFocusTrap } from './Dialog.jsx';
import { useI18n } from '../i18n/I18nProvider.jsx';

/**
 * Full-screen photo viewer: swipe, ←/→, Esc, focus trap, counter;
 * focus returns to the trigger on close.
 */
export default function Lightbox({ open, onClose, images, index, onIndexChange, title, brandSlug }) {
  const { t } = useI18n();
  const ref = useRef(null);
  const closeRef = useRef(null);
  useFocusTrap(ref, open, { onEscape: onClose, initialFocusRef: closeRef });
  if (!open) return null;

  const n = images.length;
  const go = i => onIndexChange(Math.max(0, Math.min(n - 1, i)));

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={t('lightbox.label', { title })}
      className="fade-in fixed inset-0 z-lightbox flex flex-col bg-black"
      onKeyDown={e => {
        if (e.defaultPrevented) return;
        if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
      }}
    >
      <div className="flex items-center justify-between gap-3 px-4 pt-[max(12px,env(safe-area-inset-top))]">
        <p className="font-mono text-sm text-text/85" aria-live="polite">{t('carousel.counter', { i: index + 1, n })}</p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={t('lightbox.close')}
          className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/20 text-text hover:border-white/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text"
        >
          <Icon name="close" size={22} />
        </button>
      </div>
      <div className="relative min-h-0 flex-1 px-0 pb-[max(16px,env(safe-area-inset-bottom))] pt-2 tablet:px-16">
        <Carousel
          images={images}
          title={title}
          brandSlug={brandSlug}
          aspect="h-full w-full"
          fit="contain"
          index={index}
          onIndexChange={go}
          showDots={false}
          eager
          className="!bg-black"
        />
        {n > 1 && (
          <>
            <button type="button" onClick={() => go(index - 1)} disabled={index === 0} aria-label={t('carousel.prev')}
              className="absolute left-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text tablet:flex">
              <Icon name="chevronLeft" size={24} />
            </button>
            <button type="button" onClick={() => go(index + 1)} disabled={index === n - 1} aria-label={t('carousel.next')}
              className="absolute right-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text tablet:flex">
              <Icon name="chevronRight" size={24} />
            </button>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}
