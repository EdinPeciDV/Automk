import { useI18n } from '../i18n/I18nProvider.jsx';
import { refreshScrollTriggers } from '../lib/gsap.js';

/** SQ / EN switch: re-renders in place (no reload), keeps URL, filters and scroll. */
export default function LangSwitch({ className = '' }) {
  const { lang, setLang, t } = useI18n();
  const pick = l => {
    if (l === lang) return;
    setLang(l);
    refreshScrollTriggers(200);
  };
  return (
    <div role="group" aria-label={t('nav.switchLanguage')} className={`inline-flex h-12 items-center rounded-pill border border-border bg-black/30 p-1 backdrop-blur ${className}`}>
      {['sq', 'en'].map(l => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={lang === l}
          onClick={() => pick(l)}
          className={`h-10 min-w-[44px] rounded-pill px-2.5 font-mono text-xs font-medium uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text ${
            lang === l ? 'bg-text text-bg' : 'text-text/70 hover:text-text'
          }`}
        >
          {l === 'sq' ? 'SQ' : 'EN'}
        </button>
      ))}
    </div>
  );
}
