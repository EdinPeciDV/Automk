import Seo from '../components/Seo.jsx';
import Button, { Eyebrow } from '../components/Button.jsx';
import { useI18n } from '../i18n/I18nProvider.jsx';

export default function NotFound() {
  const { t } = useI18n();
  return (
    <>
      <Seo title={t('meta.notFound.title')} description={t('meta.notFound.description')} />
      <section className="container-site flex min-h-[78svh] flex-col items-start justify-center pb-16 pt-32">
        <Eyebrow>{t('notFound.eyebrow')}</Eyebrow>
        <h1 className="mt-4 max-w-3xl font-display text-[40px] font-semibold leading-[1.02] tracking-display tablet:text-6xl">{t('notFound.title')}</h1>
        <p className="mt-4 max-w-xl text-lg text-muted">{t('notFound.text')}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button to="/" arrow>{t('notFound.home')}</Button>
          <Button to="/vetura" variant="secondary">{t('notFound.vehicles')}</Button>
        </div>
      </section>
    </>
  );
}
