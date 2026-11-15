import { useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Logo from './Logo.jsx';
import LangSwitch from './LangSwitch.jsx';
import MenuOverlay from './MenuOverlay.jsx';
import { IconButton } from './Button.jsx';
import { useScrollFrame } from '../lib/raf.js';
import { waLink } from '../lib/whatsapp.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

export const NAV_ITEMS = [
  { to: '/', key: 'nav.home', end: true },
  { to: '/vetura', key: 'nav.vehicles' },
  { to: '/te-shitura', key: 'nav.hall' },
  { to: '/markat', key: 'nav.brands' },
  { to: '/per-ne', key: 'nav.about' },
  { to: '/kontakt', key: 'nav.contact' }
];

export default function Header() {
  const { t } = useI18n();
  const headerRef = useRef(null);
  const menuBtnRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  /* >24px scrolled: blur + darker background (shared rAF loop, no re-render) */
  useScrollFrame(y => {
    const el = headerRef.current;
    if (!el) return;
    const v = y > 24 ? 'true' : 'false';
    if (el.dataset.scrolled !== v) el.dataset.scrolled = v;
  });

  return (
    <header ref={headerRef} data-scrolled="false" className="site-header fixed inset-x-0 top-0 z-header">
      <div className="mx-auto flex h-16 max-w-site items-center justify-between gap-3 px-4 tablet:h-[76px] tablet:px-6">
        <Link
          to="/"
          aria-label={t('nav.logoHome')}
          className="-ml-1 flex h-12 items-center rounded-lg px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text"
        >
          <Logo decorative className="block h-[28px] w-[124px] tablet:h-[32px] tablet:w-[142px]" />
        </Link>

        <div className="flex items-center gap-2">
          <nav aria-label={t('nav.mainNav')} className="hidden lg:block">
            <ul className="flex items-center rounded-pill border border-border bg-black/30 p-1 backdrop-blur">
              {NAV_ITEMS.map(item => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className="flex h-10 items-center rounded-pill px-4 text-sm text-text/75 transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text aria-[current=page]:bg-white/10 aria-[current=page]:text-text"
                  >
                    {t(item.key)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <LangSwitch />
          <IconButton
            href={waLink(t('wa.general'))}
            target="_blank"
            rel="noopener noreferrer"
            icon="whatsapp"
            label={`${t('nav.whatsappLabel')} ${t('common.newTab')}`}
            className="hidden border border-border bg-black/30 text-text backdrop-blur hover:border-border-strong lg:inline-flex"
          />
          <IconButton
            ref={menuBtnRef}
            icon="menu"
            label={t('nav.openMenu')}
            aria-expanded={menuOpen}
            aria-haspopup="dialog"
            onClick={() => setMenuOpen(true)}
            className="border border-border bg-black/30 text-text backdrop-blur hover:border-border-strong"
          />
        </div>
      </div>
      <MenuOverlay open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  );
}
