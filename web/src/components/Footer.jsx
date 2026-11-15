import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import Icon from './Icon.jsx';
import LangSwitch from './LangSwitch.jsx';
import MuteToggle from './MuteToggle.jsx';
import { useCallSheet, useSocialLinks } from './ContactActions.jsx';
import { CONFIG } from '../config.js';
import { hoursRows } from '../lib/hours.js';
import { waLink } from '../lib/whatsapp.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

const LINKS = [
  ['/vetura', 'nav.vehicles'],
  ['/oferta', 'nav.offers'],
  ['/te-shitura', 'nav.hall'],
  ['/markat', 'nav.brands'],
  ['/per-ne', 'nav.about'],
  ['/kontakt', 'nav.contact']
];

export default function Footer() {
  const { t, list } = useI18n();
  const openCall = useCallSheet();
  const social = useSocialLinks();
  const rows = hoursRows(CONFIG.hours, list);
  const linkCls = 'inline-flex min-h-[40px] items-center text-sm text-muted transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text rounded';

  return (
    <footer className="relative z-content border-t border-border bg-bg pb-[calc(96px+env(safe-area-inset-bottom))] pt-14 tablet:pb-10">
      <div className="mx-auto grid max-w-site gap-10 px-4 tablet:grid-cols-2 tablet:px-6 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <Logo label="AUTO MK" className="block h-[34px] w-[150px]" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">{t('footer.tagline')}</p>
          {social.length > 0 && (
            <div className="mt-5">
              <p className="sr-only">{t('footer.follow')}</p>
              <ul className="flex gap-2">
                {social.map(s => (
                  <li key={s.key}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${s.label} ${t('common.newTab')}`}
                      className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-border text-text/80 transition-colors hover:border-border-strong hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text"
                    >
                      <Icon name={s.key} size={20} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <nav aria-label={t('footer.explore')}>
          <h2 className="font-mono text-xs uppercase tracking-eyebrow text-muted">{t('footer.explore')}</h2>
          <ul className="mt-3 flex flex-col">
            {LINKS.map(([to, key]) => (
              <li key={to}><Link to={to} className={linkCls}>{t(key)}</Link></li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-mono text-xs uppercase tracking-eyebrow text-muted">{t('footer.contact')}</h2>
          <ul className="mt-3 flex flex-col">
            {CONFIG.contact.phones.map(p => (
              <li key={p.tel}>
                <button type="button" onClick={() => openCall()} className={`${linkCls} font-mono text-text/90`}>
                  {p.display}
                </button>
              </li>
            ))}
            {CONFIG.contact.whatsapp && (
              <li>
                <a href={waLink(t('wa.general'))} target="_blank" rel="noopener noreferrer" className={linkCls}>
                  WhatsApp <span className="sr-only">{t('common.newTab')}</span>
                </a>
              </li>
            )}
            {CONFIG.contact.email && (
              <li><a href={`mailto:${CONFIG.contact.email}`} className={linkCls}>{CONFIG.contact.email}</a></li>
            )}
            {CONFIG.contact.address && (
              <li className="pt-1 text-sm text-muted">{CONFIG.contact.address}</li>
            )}
          </ul>
        </div>

        <div>
          <h2 className="font-mono text-xs uppercase tracking-eyebrow text-muted">{t('footer.hours')}</h2>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
            {rows.map(r => (
              <div key={r.day} className="contents">
                <dt className="text-muted">{r.label}</dt>
                <dd className="font-mono text-text/85">{r.slots.length ? r.slots.join(', ') : t('contactPage.closedDay')}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="mx-auto mt-12 flex max-w-site flex-col gap-4 border-t border-border px-4 pt-6 tablet:flex-row tablet:items-center tablet:justify-between tablet:pl-6 tablet:pr-24">
        <p className="text-xs text-muted">{t('footer.rights', { year: new Date().getFullYear() })}</p>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted">{t('footer.sound')}</span>
          <MuteToggle />
          <LangSwitch />
        </div>
      </div>
    </footer>
  );
}
