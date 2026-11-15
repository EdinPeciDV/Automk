import { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import BrandMark from '../components/BrandMark.jsx';
import Icon from '../components/Icon.jsx';
import { Eyebrow } from '../components/Button.jsx';
import { ErrorState } from '../components/States.jsx';
import { useBrands } from '../api/hooks.js';
import { useReveal } from '../lib/useReveal.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

/** Brands (PART 16): numbered rows, alphabetical, live non-sold counts; 0 = muted "Coming soon", not a link. */
export default function Brands() {
  const { t, plural } = useI18n();
  const brandsQ = useBrands();
  const ref = useRef(null);
  const brands = useMemo(
    () => (brandsQ.data ? [...brandsQ.data].sort((a, b) => a.name.localeCompare(b.name)) : null),
    [brandsQ.data]
  );
  useReveal(ref, [Boolean(brands)]);

  return (
    <div ref={ref}>
      <Seo title={t('meta.brands.title')} description={t('meta.brands.description')} />
      <div className="container-site pb-20 pt-28 tablet:pt-36">
        <header className="max-w-3xl">
          <Eyebrow>{t('brandsPage.eyebrow')}</Eyebrow>
          <h1 className="mt-3 font-display text-[40px] font-semibold leading-[1.02] tracking-display tablet:text-[60px] lg:text-[72px]">{t('brandsPage.title')}</h1>
          <p className="mt-4 flex items-center gap-2 text-muted">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
            {t('brandsPage.sub')}
          </p>
        </header>

        <div className="mt-12">
          {brandsQ.isError && !brands ? (
            <ErrorState onRetry={brandsQ.refetch} />
          ) : !brands ? (
            <ul aria-busy="true" className="border-t border-border">
              {Array.from({ length: 8 }, (_, i) => (
                <li key={i} className="flex items-center gap-6 border-b border-border py-6" aria-hidden="true">
                  <div className="skeleton-block h-4 w-8 rounded" />
                  <div className="skeleton-block h-12 w-16 rounded" />
                  <div className="skeleton-block h-8 w-1/3 rounded" />
                </li>
              ))}
            </ul>
          ) : (
            <ol className="border-t border-border">
              {brands.map((b, i) => {
                const n = String(i + 1).padStart(2, '0');
                const content = (
                  <>
                    <span className="w-8 shrink-0 font-mono text-sm text-muted">{n}</span>
                    <BrandMark slug={b.slug} logo={b.logo} className="h-10 w-14 shrink-0 tablet:h-14 tablet:w-20" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-[28px] font-semibold leading-tight tracking-display tablet:text-[44px]">{b.name}</span>
                      {b.models.length > 0 && <span className="mt-1 block truncate font-mono text-[12px] text-muted">{b.models.slice(0, 5).join(' · ')}</span>}
                    </span>
                    {b.carCount > 0 ? (
                      <span className="flex shrink-0 items-center gap-3">
                        <span className="hidden rounded-pill border border-border px-4 py-2 font-mono text-xs text-text/85 tablet:inline-block">{plural('brandsPage.vehicles', b.carCount)}</span>
                        <span className="font-mono text-xs text-text/85 tablet:hidden">{b.carCount}</span>
                        <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1"><Icon name="arrowRight" size={22} /></span>
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-pill border border-border px-4 py-2 font-mono text-xs text-muted">{t('brandsPage.comingSoon')}</span>
                    )}
                  </>
                );
                return (
                  <li key={b.slug} className="reveal border-b border-border">
                    {b.carCount > 0 ? (
                      <Link
                        to={`/vetura?brand=${encodeURIComponent(b.slug)}`}
                        aria-label={`${b.name} — ${plural('brandsPage.vehicles', b.carCount)}`}
                        className="group -mx-4 flex min-h-[88px] items-center gap-4 px-4 py-5 text-text transition-colors hover:bg-white/[0.035] focus-visible:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-text tablet:gap-8"
                      >
                        {content}
                      </Link>
                    ) : (
                      <div className="flex min-h-[88px] items-center gap-4 py-5 text-text/40 tablet:gap-8" aria-disabled="true">{content}</div>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
