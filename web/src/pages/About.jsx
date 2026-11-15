import { useRef } from 'react';
import Seo from '../components/Seo.jsx';
import Icon from '../components/Icon.jsx';
import Button, { Eyebrow } from '../components/Button.jsx';
import { StatsRow } from '../components/home/HomeSections.jsx';
import { useStats } from '../api/hooks.js';
import { CONFIG } from '../config.js';
import { useReveal } from '../lib/useReveal.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

/** About (PART 16): story, values, showroom, stats counters, CTA. */
export default function About() {
  const { t } = useI18n();
  const { data: stats } = useStats();
  const ref = useRef(null);
  useReveal(ref, []);
  const values = [
    ['shield', 'about.value1Title', 'about.value1Text'],
    ['sparkle', 'about.value2Title', 'about.value2Text'],
    ['user', 'about.value3Title', 'about.value3Text']
  ];

  return (
    <div ref={ref}>
      <Seo title={t('meta.about.title')} description={t('meta.about.description')} />
      <div className="container-site pb-20 pt-28 tablet:pt-36">
        <header className="max-w-4xl">
          <Eyebrow>{t('about.eyebrow')}</Eyebrow>
          <h1 className="mt-3 font-display text-[40px] font-semibold leading-[1.02] tracking-display tablet:text-[60px] lg:text-[72px]">{t('about.title')}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-text/85 tablet:text-xl">{t('about.lead')}</p>
          {CONFIG.foundedYear && <p className="mt-4 font-mono text-sm text-muted">{t('about.founded', { year: CONFIG.foundedYear })}</p>}
        </header>

        <section className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16" aria-labelledby="story-title">
          <div className="reveal relative overflow-hidden rounded-card border border-border bg-surface-2">
            <img src={CONFIG.scene.car.src} alt={t('about.showroomTitle')} loading="lazy" decoding="async" className="aspect-[4/3] h-full w-full object-cover" />
          </div>
          <div className="reveal">
            <h2 id="story-title" className="section-title">{t('about.storyTitle')}</h2>
            <div className="mt-5 space-y-4 text-[17px] leading-relaxed text-text/85">
              <p>{t('about.story1')}</p>
              <p>{t('about.story2')}</p>
              <p>{t('about.story3')}</p>
            </div>
          </div>
        </section>

        <section className="mt-20" aria-labelledby="values-title">
          <h2 id="values-title" className="reveal section-title">{t('about.valuesTitle')}</h2>
          <ul className="mt-8 grid gap-4 tablet:grid-cols-3">
            {values.map(([icon, title, text]) => (
              <li key={title} className="reveal rounded-card border border-border bg-surface p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-2"><Icon name={icon} size={20} /></span>
                <h3 className="mt-5 font-display text-xl font-semibold tracking-display">{t(title)}</h3>
                <p className="mt-2 leading-relaxed text-muted">{t(text)}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-20 grid gap-8 lg:grid-cols-2" aria-labelledby="showroom-title">
          <div className="reveal">
            <h2 id="showroom-title" className="section-title">{t('about.showroomTitle')}</h2>
            <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-text/85">{t('about.showroomText')}</p>
          </div>
          <div className="reveal">
            <h2 className="mb-4 font-mono text-xs uppercase tracking-eyebrow text-muted">{t('about.statsTitle')}</h2>
            <StatsRow stats={stats} labelKey="about.statsTitle" />
          </div>
        </section>

        <section className="reveal mt-20 rounded-card border border-border bg-surface p-8 text-center tablet:p-12" aria-labelledby="about-cta">
          <h2 id="about-cta" className="section-title">{t('about.ctaTitle')}</h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button to="/vetura" arrow>{t('about.ctaInventory')}</Button>
            <Button to="/kontakt" variant="outline">{t('about.ctaContact')}</Button>
          </div>
        </section>
      </div>
    </div>
  );
}
