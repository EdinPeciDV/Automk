import { useRef, useState } from 'react';
import Logo from './Logo.jsx';
import MuteToggle from './MuteToggle.jsx';
import { useBoot } from './BootProvider.jsx';
import { useFocusTrap } from './Dialog.jsx';
import { gsap, useGSAP } from '../lib/gsap.js';
import { useReducedMotion } from '../lib/motion.js';
import { playPendingWhooshFromGesture } from '../lib/audio.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

const OPTIONS = [
  { lang: 'sq', label: 'gate.sq', sub: 'gate.sqSub' },
  { lang: 'en', label: 'gate.en', sub: 'gate.enSub' }
];

/**
 * Language gate over the background layer. Radiogroup-like roving tabindex:
 * focus starts on Shqip, arrows move, Enter/Space choose. The choice is saved
 * in automk.lang; then the glass layer wipes away with clip-path.
 */
export default function Gate() {
  const { t, setLang } = useI18n();
  const { finishGate, introMounted } = useBoot();
  const reduced = useReducedMotion();
  const rootRef = useRef(null);
  const glassRef = useRef(null);
  const buttonRefs = useRef([]);
  const [focusIndex, setFocusIndex] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const firstRef = useRef(null);

  useFocusTrap(rootRef, !leaving, { initialFocusRef: firstRef });

  const { contextSafe } = useGSAP(() => {
    gsap.from('.gate-in', {
      opacity: 0,
      y: reduced ? 0 : 14,
      duration: reduced ? 0.4 : 0.8,
      ease: 'power2.out',
      stagger: reduced ? 0 : 0.08,
      delay: introMounted ? 0.35 : 0.1
    });
  }, { scope: rootRef });

  const choose = contextSafe(lang => {
    if (leaving) return;
    /* iOS: the whoosh must start synchronously inside this click/key handler */
    playPendingWhooshFromGesture();
    setLang(lang);
    setLeaving(true);
    const done = () => finishGate();
    if (reduced) {
      gsap.to(rootRef.current, { opacity: 0, duration: 0.3, onComplete: done });
    } else {
      gsap.fromTo(
        rootRef.current,
        { clipPath: 'inset(0% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.75, ease: 'power3.inOut', onComplete: done }
      );
    }
  });

  const move = delta => {
    const next = (focusIndex + delta + OPTIONS.length) % OPTIONS.length;
    setFocusIndex(next);
    const el = buttonRefs.current[next];
    if (el) el.focus();
  };

  const onKeyDown = e => {
    if (['ArrowRight', 'ArrowDown'].includes(e.key)) { e.preventDefault(); move(1); }
    else if (['ArrowLeft', 'ArrowUp'].includes(e.key)) { e.preventDefault(); move(-1); }
    else if (e.key === 'Home') { e.preventDefault(); move(-focusIndex); }
    else if (e.key === 'End') { e.preventDefault(); move(OPTIONS.length - 1 - focusIndex); }
  };

  return (
    <div
      ref={rootRef}
      className="gate fixed inset-0 z-gate flex flex-col items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gate-prompt"
    >
      <div ref={glassRef} className="gate-glass absolute inset-0" aria-hidden="true" />

      <div className="gate-in relative mt-[max(56px,10svh)] w-[132px] tablet:w-[168px]">
        <Logo className="block w-full" label="AUTO MK" />
      </div>

      <div className="relative mt-auto mb-[max(40px,calc(env(safe-area-inset-bottom)+28px))] w-full max-w-[560px] px-4 tablet:mb-[8svh]">
        <div className="gate-panel rounded-[28px] border border-white/10 p-5 tablet:p-7">
          <h2 id="gate-prompt" className="gate-in text-center font-display text-[22px] font-semibold leading-tight tracking-display text-text tablet:text-[26px]">
            {t('gate.prompt')}
          </h2>
          <div
            role="radiogroup"
            aria-labelledby="gate-prompt"
            onKeyDown={onKeyDown}
            className="mt-5 grid gap-3 tablet:mt-6 tablet:grid-cols-2"
          >
            {OPTIONS.map((o, i) => (
              <button
                key={o.lang}
                ref={el => {
                  buttonRefs.current[i] = el;
                  if (i === 0) firstRef.current = el;
                }}
                type="button"
                role="radio"
                aria-checked={focusIndex === i}
                tabIndex={focusIndex === i ? 0 : -1}
                lang={o.lang}
                onFocus={() => setFocusIndex(i)}
                onClick={() => choose(o.lang)}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(o.lang); }
                }}
                className="gate-in group flex min-h-[76px] flex-col items-center justify-center rounded-pill border border-white/15 bg-white/[0.06] px-6 py-3 text-center transition-colors duration-200 hover:border-white/40 hover:bg-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text aria-checked:border-white/50 aria-checked:bg-white/[0.14]"
              >
                <span className="font-display text-xl font-semibold tracking-display text-text">{t(o.label)}</span>
                <span className="mt-0.5 text-sm text-text/75">{t(o.sub)}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="gate-in mt-3 flex justify-center">
          <MuteToggle bilingual withLabel />
        </div>
      </div>
    </div>
  );
}
