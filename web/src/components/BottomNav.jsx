import { useRef } from 'react';
import { NavLink } from 'react-router-dom';
import Icon from './Icon.jsx';
import { useScrollFrame } from '../lib/raf.js';
import { waLink } from '../lib/whatsapp.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

/**
 * Phone (<744px) bottom navigation, YouTube-app style floating pill.
 * Hides on scroll down, shows on scroll up (transform only, shared rAF loop);
 * always visible near the top. Clears env(safe-area-inset-bottom).
 */
export default function BottomNav() {
  const { t } = useI18n();
  const ref = useRef(null);
  const last = useRef(0);

  useScrollFrame(y => {
    const el = ref.current;
    if (!el) return;
    const dy = y - last.current;
    last.current = y;
    let hidden = el.dataset.hidden === 'true';
    if (y < 80) hidden = false;
    else if (dy > 6) hidden = true;
    else if (dy < -6) hidden = false;
    const v = hidden ? 'true' : 'false';
    if (el.dataset.hidden !== v) el.dataset.hidden = v;
  });

  const item = 'flex min-h-[52px] min-w-[64px] flex-1 flex-col items-center justify-center gap-0.5 rounded-pill px-2 text-[11px] text-text/70 transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text aria-[current=page]:text-text';

  return (
    <nav
      ref={ref}
      data-hidden="false"
      aria-label={t('nav.quickNav')}
      className="bottom-nav fixed inset-x-0 bottom-0 z-bottomnav px-3 pb-[max(10px,env(safe-area-inset-bottom))] tablet:hidden"
    >
      <ul className="mx-auto flex max-w-[420px] items-stretch gap-1 rounded-pill border border-white/10 bg-[#141416]/90 p-1.5 shadow-[0_12px_40px_rgba(0,0,0,.55)] backdrop-blur-xl">
        <li className="flex flex-1">
          <NavLink to="/" end className={item}>
            <Icon name="home" size={22} />
            <span>{t('nav.home')}</span>
          </NavLink>
        </li>
        <li className="flex flex-1">
          <NavLink to="/vetura" className={item}>
            <Icon name="car" size={22} />
            <span>{t('nav.vehicles')}</span>
          </NavLink>
        </li>
        <li className="flex flex-1">
          <NavLink to="/markat" className={item}>
            <Icon name="grid" size={22} />
            <span>{t('nav.brands')}</span>
          </NavLink>
        </li>
        <li className="flex flex-1">
          <a href={waLink(t('wa.general'))} target="_blank" rel="noopener noreferrer" className={item}>
            <span className="text-whatsapp"><Icon name="whatsapp" size={22} /></span>
            <span>{t('nav.whatsapp')}</span>
            <span className="sr-only">{t('common.newTab')}</span>
          </a>
        </li>
      </ul>
    </nav>
  );
}
