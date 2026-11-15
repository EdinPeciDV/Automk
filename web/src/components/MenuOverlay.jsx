import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { NavLink } from 'react-router-dom';
import Logo from './Logo.jsx';
import Icon from './Icon.jsx';
import LangSwitch from './LangSwitch.jsx';
import { useFocusTrap } from './Dialog.jsx';
import { useCallSheet, useSocialLinks } from './ContactActions.jsx';
import { CONFIG } from '../config.js';
import { waLink } from '../lib/whatsapp.js';
import { useFavIds } from '../lib/collections.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

const ROUTES = [
  { to: '/', key: 'nav.home', end: true },
  { to: '/vetura', key: 'nav.vehicles', end: true },
  { to: '/oferta', key: 'nav.offers' },
  { to: '/te-shitura', key: 'nav.hall' },
  { to: '/markat', key: 'nav.brands' },
  { to: '/per-ne', key: 'nav.about' },
  { to: '/kontakt', key: 'nav.contact' }
];

/** Full-screen menu: every route incl. Offers and Saved; focus trap, Esc, focus returns to the trigger. */
export default function MenuOverlay({ open, onClose }) {
  const { t } = useI18n();
  const ref = useRef(null);
  const favs = useFavIds();
  const openCall = useCallSheet();
  const social = useSocialLinks();
  useFocusTrap(ref, open, { onEscape: onClose });

  if (!open) return null;

  return createPortal(
    <div ref={ref} role="dialog" aria-modal="true" aria-label={t('nav.menu')} className="menu-overlay fade-in fixed inset-0 z-sheet overflow-y-auto bg-bg/95 backdrop-blur-xl">
      <div className="mx-auto flex min-h-full max-w-site flex-col px-4 pb-[max(24px,env(safe-area-inset-bottom))] tablet:px-6">
        <div className="flex h-16 items-center justify-between tablet:h-[76px]">
          <Logo decorative className="block h-[28px] w-[124px] tablet:h-[32px] tablet:w-[142px]" />
          <div className="flex items-center gap-2">
            <LangSwitch />
            <button
              type="button"
              onClick={onClose}
              aria-label={t('nav.closeMenu')}
              className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-border bg-surface-2 text-text hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text"
            >
              <Icon name="close" size={22} />
            </button>
          </div>
        </div>

        <nav aria-label={t('nav.mainNav')} className="mt-6 tablet:mt-10">
          <ul className="flex flex-col">
            {ROUTES.map((r, i) => (
              <li key={r.to} className="menu-item" style={{ animationDelay: `${60 + i * 35}ms` }}>
                <NavLink
                  to={r.to}
                  end={r.end}
                  onClick={onClose}
                  className="group flex min-h-[60px] items-center justify-between border-b border-border py-2 font-display text-[34px] font-semibold leading-none tracking-display text-text/80 transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text aria-[current=page]:text-text tablet:text-5xl"
                >
                  <span>{t(r.key)}</span>
                  <span aria-hidden="true" className="text-muted transition-transform duration-300 group-hover:translate-x-1">
                    <Icon name="arrowRight" size={26} />
                  </span>
                </NavLink>
              </li>
            ))}
            <li className="menu-item" style={{ animationDelay: `${60 + ROUTES.length * 35}ms` }}>
              <NavLink
                to={favs.length ? `/vetura?ids=${favs.map(encodeURIComponent).join(',')}` : '/vetura?ids='}
                onClick={onClose}
                className="flex min-h-[60px] items-center gap-3 border-b border-border py-2 text-lg text-text/80 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text"
              >
                <Icon name="heart" size={22} />
                <span>{t('nav.savedCount', { n: favs.length })}</span>
              </NavLink>
            </li>
          </ul>
        </nav>

        <div className="mt-auto flex flex-wrap items-center gap-3 pt-10">
          <button
            type="button"
            onClick={() => { onClose(); openCall(); }}
            className="inline-flex min-h-tap items-center gap-2 rounded-pill border border-border bg-surface-2 px-5 text-sm text-text hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text"
          >
            <Icon name="phone" size={18} />
            <span className="font-mono">{CONFIG.contact.phones.map(p => p.display).join(' · ')}</span>
          </button>
          {CONFIG.contact.whatsapp && (
            <a
              href={waLink(t('wa.general'))}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-tap items-center gap-2 rounded-pill bg-whatsapp px-5 text-sm font-medium text-[#04130A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text"
            >
              <Icon name="whatsapp" size={18} />
              <span>{t('nav.whatsapp')}</span>
              <span className="sr-only">{t('common.newTab')}</span>
            </a>
          )}
          {social.map(s => (
            <a
              key={s.key}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${s.label} ${t('common.newTab')}`}
              className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-border text-text/80 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text"
            >
              <Icon name={s.key} size={20} />
            </a>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
}
