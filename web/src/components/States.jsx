import Button from './Button.jsx';
import Icon from './Icon.jsx';
import { useI18n } from '../i18n/I18nProvider.jsx';

/** Localized load-error state with a retry button. Never a blank screen. */
export function ErrorState({ onRetry, compact = false, className = '' }) {
  const { t } = useI18n();
  return (
    <div role="alert" className={`flex flex-col items-center rounded-card border border-border bg-surface text-center ${compact ? 'gap-3 p-6' : 'gap-4 px-6 py-14'} ${className}`}>
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-2 text-muted" aria-hidden="true">
        <Icon name="close" size={22} />
      </span>
      <div>
        <p className="font-display text-lg font-semibold tracking-display text-text">{t('common.loadError')}</p>
        <p className="mt-1 text-sm text-muted">{t('common.loadErrorHint')}</p>
      </div>
      {onRetry && (
        <Button variant="secondary" onClick={() => onRetry()}>
          {t('common.retry')}
        </Button>
      )}
    </div>
  );
}

/** Generic page skeleton used as the lazy-route fallback. */
export function PageSkeleton({ hero = false }) {
  return (
    <div aria-busy="true" className="mx-auto max-w-site px-4 pt-28 tablet:px-6 tablet:pt-36">
      <div aria-hidden="true" className="space-y-4">
        <div className="skeleton-block h-3 w-28 rounded-pill" />
        <div className={`skeleton-block rounded-xl ${hero ? 'h-16 w-4/5' : 'h-10 w-3/5'}`} />
        <div className="skeleton-block h-4 w-2/5 rounded-pill" />
      </div>
      <div aria-hidden="true" className="mt-10 grid gap-6 tablet:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map(i => (
          <div key={i} className="skeleton-block aspect-[4/3] rounded-card" />
        ))}
      </div>
    </div>
  );
}
