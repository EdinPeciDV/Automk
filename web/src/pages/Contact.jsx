import { useEffect, useRef, useState } from 'react';
import Seo from '../components/Seo.jsx';
import Icon from '../components/Icon.jsx';
import ShowroomMap from '../components/ShowroomMap.jsx';
import Button, { Eyebrow } from '../components/Button.jsx';
import { LeadForm } from '../components/LeadForm.jsx';
import { useCallSheet, useSocialLinks } from '../components/ContactActions.jsx';
import { useCars } from '../api/hooks.js';
import { CONFIG } from '../config.js';
import { hoursRows, openStatus, statusLabel } from '../lib/hours.js';
import { mapsUrl } from '../lib/maps.js';
import { sortCars } from '../lib/filters.js';
import { viberLink, waLink } from '../lib/whatsapp.js';
import { useReveal } from '../lib/useReveal.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

/** Live "Open now / Closed, opens …" badge, Europe/Belgrade time, re-evaluated every minute. */
function useOpenStatus() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);
  return openStatus(CONFIG.hours, now);
}

export default function Contact() {
  const { t, list } = useI18n();
  const openCall = useCallSheet();
  const social = useSocialLinks();
  const status = useOpenStatus();
  const { data: cars } = useCars();
  const ref = useRef(null);
  useReveal(ref, []);
  const c = CONFIG.contact;
  const directions = mapsUrl();
  const rows = hoursRows(CONFIG.hours, list);
  const today = new Intl.DateTimeFormat('en-US', { timeZone: CONFIG.hours.timezone, weekday: 'short' }).format(new Date());
  const todayIndex = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(today);

  const row = 'flex min-h-[64px] items-center gap-4 border-b border-border py-3';
  const iconBox = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-2 text-text';

  return (
    <div ref={ref}>
      <Seo title={t('meta.contact.title')} description={t('meta.contact.description')} />
      <div className="container-site pb-20 pt-28 tablet:pt-36">
        <header className="max-w-3xl">
          <Eyebrow>{t('contactPage.eyebrow')}</Eyebrow>
          <h1 className="mt-3 font-display text-[40px] font-semibold leading-[1.02] tracking-display tablet:text-[60px] lg:text-[72px]">{t('contactPage.title')}</h1>
          <p className="mt-4 max-w-xl text-lg text-muted">{t('contactPage.sub')}</p>
        </header>

        <div className="mt-12 grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="reveal">
            <ul className="border-t border-border">
              <li className={row}>
                <span className={iconBox}><Icon name="phone" size={20} /></span>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[11px] uppercase tracking-eyebrow text-muted">{t('contactPage.phone')}</p>
                  <div className="flex flex-wrap gap-x-4">
                    {c.phones.map(p => (
                      <button key={p.tel} type="button" onClick={() => openCall()} className="min-h-[40px] rounded font-mono text-lg text-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text">
                        {p.display}
                      </button>
                    ))}
                  </div>
                </div>
              </li>
              {c.whatsapp && (
                <li className={row}>
                  <span className={`${iconBox} !text-whatsapp`}><Icon name="whatsapp" size={20} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[11px] uppercase tracking-eyebrow text-muted">{t('contactPage.whatsapp')}</p>
                    <a href={waLink(t('wa.general'))} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[40px] items-center rounded text-lg text-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text">
                      {c.phones.find(p => p.tel === c.whatsapp)?.display || c.whatsapp}
                      <span className="sr-only"> {t('common.newTab')}</span>
                    </a>
                  </div>
                </li>
              )}
              {c.viber && (
                <li className={row}>
                  <span className={iconBox}><Icon name="viber" size={20} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[11px] uppercase tracking-eyebrow text-muted">{t('contactPage.viber')}</p>
                    <a href={viberLink()} className="inline-flex min-h-[40px] items-center rounded text-lg text-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text">
                      {c.phones.find(p => p.tel === c.viber)?.display || c.viber}
                    </a>
                  </div>
                </li>
              )}
              {c.email && (
                <li className={row}>
                  <span className={iconBox}><Icon name="mail" size={20} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[11px] uppercase tracking-eyebrow text-muted">{t('contactPage.email')}</p>
                    <a href={`mailto:${c.email}`} className="inline-flex min-h-[40px] items-center rounded text-lg text-text hover:underline">{c.email}</a>
                  </div>
                </li>
              )}
              {c.address && (
                <li className={row}>
                  <span className={iconBox}><Icon name="pin" size={20} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[11px] uppercase tracking-eyebrow text-muted">{t('contactPage.address')}</p>
                    <p className="text-lg text-text">{c.address}</p>
                  </div>
                </li>
              )}
              {social.map(s => (
                <li key={s.key} className={row}>
                  <span className={iconBox}><Icon name={s.key} size={20} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[11px] uppercase tracking-eyebrow text-muted">{s.label}</p>
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[40px] items-center rounded text-lg text-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text">
                      {s.key === 'instagram' ? '@automk.ks' : s.label}
                      <span className="sr-only"> {t('common.newTab')}</span>
                    </a>
                  </div>
                </li>
              ))}
            </ul>

            <section className="mt-10" aria-labelledby="hours-title">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="hours-title" className="font-display text-2xl font-semibold tracking-display">{t('contactPage.hours')}</h2>
                <span className={`inline-flex items-center gap-2 rounded-pill border px-3 py-1.5 text-sm ${status.open ? 'border-white/25 text-text' : 'border-border text-text/85'}`} aria-live="polite">
                  <span aria-hidden="true" className={`h-2 w-2 rounded-full ${status.open ? 'bg-accent' : 'bg-muted'}`} />
                  {statusLabel(status, t, list)}
                </span>
              </div>
              <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-8 gap-y-2">
                {rows.map(r => (
                  <div key={r.day} className="contents">
                    <dt className={r.day === todayIndex ? 'font-medium text-text' : 'text-muted'}>{r.label}</dt>
                    <dd className={`font-mono ${r.day === todayIndex ? 'text-text' : 'text-text/80'}`}>{r.slots.length ? r.slots.join(', ') : t('contactPage.closedDay')}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>

          <div className="reveal flex flex-col gap-6">
            <div className="relative aspect-[5/3] overflow-hidden rounded-card border border-border">
              <ShowroomMap className="absolute inset-0" />
              {directions && (
                <div className="absolute bottom-4 left-4">
                  <Button href={directions} target="_blank" rel="noopener noreferrer" icon="pin">{t('contactPage.directions')}</Button>
                </div>
              )}
            </div>
            <section className="rounded-card border border-border bg-surface p-6 tablet:p-8" aria-labelledby="viewing-title">
              <h2 id="viewing-title" className="font-display text-2xl font-semibold tracking-display">{t('contactPage.formTitle')}</h2>
              <p className="mb-5 mt-1 text-sm text-muted">{t('contactPage.formIntro')}</p>
              <LeadForm source="contact" cars={cars ? sortCars(cars, 'latest') : []} withDate withNotes withWhatsapp />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
