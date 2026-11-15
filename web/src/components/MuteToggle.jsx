import { useSyncExternalStore } from 'react';
import Icon from './Icon.jsx';
import { isMuted, setMuted, subscribeMuted } from '../lib/audio.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

export function useMuted() {
  const muted = useSyncExternalStore(subscribeMuted, isMuted, () => false);
  return [muted, setMuted];
}

/** Intro-sound mute toggle (intro, gate and footer). Remembered in automk.muted. */
export default function MuteToggle({ bilingual = false, withLabel = false, className = '' }) {
  const { t } = useI18n();
  const [muted, set] = useMuted();
  const label = bilingual
    ? (muted ? t('intro.unmuteBoth') : t('intro.muteBoth'))
    : (muted ? t('intro.unmute') : t('intro.mute'));
  return (
    <button
      type="button"
      onClick={() => set(!muted)}
      aria-pressed={muted}
      aria-label={withLabel ? undefined : label}
      className={`inline-flex min-h-tap min-w-tap items-center justify-center gap-2 rounded-pill px-3 text-sm text-text/80 transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text ${className}`}
    >
      <Icon name={muted ? 'soundOff' : 'soundOn'} size={20} />
      {withLabel && <span>{label}</span>}
    </button>
  );
}
