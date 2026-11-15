import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon.jsx';
import { useI18n } from '../i18n/I18nProvider.jsx';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

let scrollLocks = 0;
function lockScroll() {
  if (scrollLocks++ === 0) {
    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.overflow = 'hidden';
    if (gap > 0) document.documentElement.style.paddingRight = gap + 'px';
  }
}
function unlockScroll() {
  if (--scrollLocks <= 0) {
    scrollLocks = 0;
    document.documentElement.style.overflow = '';
    document.documentElement.style.paddingRight = '';
  }
}

/**
 * Focus trap + Esc + backdrop + scroll lock + focus return, for every
 * dialog, sheet, menu and lightbox.
 */
export function useFocusTrap(containerRef, active, { onEscape, initialFocusRef } = {}) {
  const escRef = useRef(onEscape);
  escRef.current = onEscape;

  useEffect(() => {
    if (!active) return undefined;
    const trigger = document.activeElement;
    const container = containerRef.current;
    lockScroll();

    const focusFirst = () => {
      const target = (initialFocusRef && initialFocusRef.current) || (container && container.querySelector(FOCUSABLE)) || container;
      if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
    };
    const raf = requestAnimationFrame(focusFirst);

    const onKey = e => {
      if (!container) return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (escRef.current) escRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = Array.from(container.querySelectorAll(FOCUSABLE)).filter(el => el.offsetParent !== null || el === document.activeElement);
      if (!items.length) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || !container.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey, true);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', onKey, true);
      unlockScroll();
      if (trigger && typeof trigger.focus === 'function' && document.contains(trigger)) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, [active, containerRef, initialFocusRef]);
}

/**
 * @param {'center'|'sheet'|'full'|'drawer'} variant
 *   center: centred dialog · sheet: bottom sheet on phone, centred ≥744px ·
 *   full: full-screen overlay · drawer: right-side panel
 */
export default function Dialog({
  open, onClose, title, hideTitle = false, variant = 'center', children,
  initialFocusRef, className = '', footer, wide = false, draggable = false, labelledBy
}) {
  const { t } = useI18n();
  const ref = useRef(null);
  const panelRef = useRef(null);
  const titleId = useId();
  const drag = useRef(null);
  useFocusTrap(ref, open, { onEscape: onClose, initialFocusRef });

  if (!open) return null;

  const onHandleDown = e => {
    if (!draggable || !panelRef.current) return;
    drag.current = { y: e.clientY, dy: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onHandleMove = e => {
    if (!drag.current || !panelRef.current) return;
    drag.current.dy = Math.max(0, e.clientY - drag.current.y);
    panelRef.current.style.transform = `translateY(${drag.current.dy}px)`;
  };
  const onHandleUp = () => {
    if (!drag.current || !panelRef.current) return;
    const { dy } = drag.current;
    drag.current = null;
    panelRef.current.style.transform = '';
    if (dy > 90) onClose();
  };

  const layouts = {
    center: 'items-center justify-center p-4',
    sheet: 'items-end justify-center tablet:items-center tablet:p-6',
    full: 'items-stretch justify-stretch',
    drawer: 'items-stretch justify-end'
  };
  const panels = {
    center: `dialog-pop w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} max-h-[calc(100svh-32px)] rounded-card border border-border bg-surface`,
    sheet: `sheet-up w-full ${wide ? 'tablet:max-w-3xl' : 'tablet:max-w-lg'} max-h-[92svh] rounded-t-[24px] border border-border bg-surface pb-[env(safe-area-inset-bottom)] tablet:rounded-card tablet:pb-0`,
    full: 'fade-in h-full w-full bg-bg',
    drawer: 'drawer-in h-full w-full max-w-md border-l border-border bg-surface'
  };

  return createPortal(
    <div ref={ref} className={`fixed inset-0 z-sheet flex ${layouts[variant]}`} role="presentation">
      {variant !== 'full' && (
        <div className="fade-in absolute inset-0 bg-black/70 backdrop-blur-[2px]" aria-hidden="true" onClick={onClose} />
      )}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy || titleId}
        tabIndex={-1}
        className={`relative flex flex-col overflow-hidden outline-none ${panels[variant]} ${className}`}
      >
        {variant === 'sheet' && (
          <div
            className={`flex justify-center pt-3 tablet:hidden ${draggable ? 'cursor-grab touch-none' : ''}`}
            onPointerDown={onHandleDown}
            onPointerMove={onHandleMove}
            onPointerUp={onHandleUp}
            onPointerCancel={onHandleUp}
            aria-hidden="true"
          >
            <span className="h-1 w-10 rounded-full bg-white/25" />
          </div>
        )}
        <div className={`flex items-start gap-4 px-5 pt-4 tablet:px-6 tablet:pt-5 ${hideTitle ? 'justify-end' : 'justify-between'}`}>
          <h2 id={titleId} className={hideTitle ? 'sr-only' : 'pt-2.5 font-display text-xl font-semibold tracking-display text-text'}>{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="-mr-2 inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-muted hover:bg-white/5 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text"
          >
            <Icon name="close" size={22} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 pt-2 tablet:px-6 tablet:pb-6">{children}</div>
        {footer && <div className="border-t border-border px-5 py-4 tablet:px-6">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}
