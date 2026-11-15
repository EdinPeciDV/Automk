import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import Button from './Button.jsx';
import { useI18n } from '../i18n/I18nProvider.jsx';

/**
 * Root errorElement: a render error or a failed lazy-chunk load never shows
 * React Router's default error page.
 */
export default function RouteError() {
  const { t } = useI18n();

  useEffect(() => {
    document.documentElement.classList.remove('has-intro', 'has-gate');
    const cover = document.getElementById('boot-cover');
    if (cover && cover.parentNode) cover.parentNode.removeChild(cover);
    document.documentElement.style.overflow = '';
  }, []);

  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-bg px-6 text-center">
      <Logo label="AUTO MK" className="block h-[34px] w-[150px]" />
      <h1 className="mt-10 font-display text-3xl font-semibold tracking-display text-text tablet:text-4xl">{t('routeError.title')}</h1>
      <p className="mt-3 max-w-md text-muted">{t('routeError.text')}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button onClick={() => window.location.reload()}>{t('routeError.reload')}</Button>
        <Link
          to="/"
          reloadDocument
          className="inline-flex min-h-tap items-center rounded-pill border border-border bg-surface-2 px-6 text-[15px] text-text hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text"
        >
          {t('routeError.home')}
        </Link>
      </div>
    </main>
  );
}
