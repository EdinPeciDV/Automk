import { useCallback, useEffect, useRef, useState } from 'react';
import Logo from './Logo.jsx';
import MuteToggle from './MuteToggle.jsx';
import { useBoot } from './BootProvider.jsx';
import { useFocusTrap } from './Dialog.jsx';
import { CONFIG } from '../config.js';
import { gsap, useGSAP } from '../lib/gsap.js';
import { useReducedMotion } from '../lib/motion.js';
import { MQ, matches } from '../lib/media.js';
import { markWhooshPending, playWhoosh, prepareAudio } from '../lib/audio.js';
import { useI18n, savedLang } from '../i18n/I18nProvider.jsx';

const NS = 'http://www.w3.org/2000/svg';
const LOGO_W = 620; // viewBox width of automk-logo.svg

/** Wait for the wordmark face, never longer than 400ms. */
function fontsReady() {
  try {
    if (!document.fonts || typeof document.fonts.load !== 'function') return Promise.resolve();
    return Promise.race([
      document.fonts.load('600 1em "Inter Tight"').catch(() => {}),
      new Promise(r => setTimeout(r, 400))
    ]);
  } catch {
    return Promise.resolve();
  }
}

const debugOn = () =>
  Boolean(import.meta.env.DEV) || (typeof location !== 'undefined' && new URLSearchParams(location.search).get('debug') === '1');

/**
 * "foosh → AUTO MK": the logo's red car line-art streaks in, brakes into place,
 * the wordmark locks in beside it; then a fade into darkness and the reveal.
 * Main timeline: exactly 2.6s. Reduced motion: a 600ms logo fade only.
 */
export default function Intro() {
  const { t } = useI18n();
  const { finishIntro, introGone, markIntroSeen, gateNeeded } = useBoot();
  const reduced = useReducedMotion();
  const bilingual = !savedLang();

  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const logoWrapRef = useRef(null);
  const skipRef = useRef(null);
  const endedRef = useRef(false);
  const mainTlRef = useRef(null);
  const [mode] = useState(() => (CONFIG.intro.video.enabled && !reduced ? 'video' : 'code'));
  const [codeMode, setCodeMode] = useState(mode === 'code');

  useFocusTrap(rootRef, true, { onEscape: () => skip(), initialFocusRef: rootRef });

  useEffect(() => {
    markIntroSeen();
  }, [markIntroSeen]);

  const { contextSafe } = useGSAP({ scope: rootRef });

  /** Fade into darkness (400ms) + black hold, then reveal the background layer (~800ms). */
  const endSequence = contextSafe(() => {
    if (endedRef.current) return;
    endedRef.current = true;
    const darkHold = Math.max(0, CONFIG.intro.darkMs - 400) / 1000;
    const tl = gsap.timeline();
    tl.to(logoWrapRef.current, { opacity: 0, duration: 0.4, ease: 'power2.out' })
      .to('.intro-fx', { opacity: 0, duration: 0.3 }, '<')
      .to({}, { duration: darkHold })
      .add(() => {
        finishIntro();
        if (rootRef.current) rootRef.current.style.pointerEvents = 'none';
      })
      .to(rootRef.current, { opacity: 0, duration: reduced ? 0.4 : 0.8, ease: 'power1.inOut' })
      .add(() => introGone());
  });

  const skip = useCallback(() => {
    if (mainTlRef.current) mainTlRef.current.kill();
    endSequence();
  }, [endSequence]);

  /* ── the code-generated intro ── */
  useGSAP((_ctx, safe) => {
    if (!codeMode) return undefined;
    let cancelled = false;
    const root = rootRef.current;
    const stage = stageRef.current;
    const svg = stage.querySelector('svg');
    if (!svg) return undefined;

    const car = svg.querySelector('[data-id="car"]');
    const carPaths = Array.from(svg.querySelectorAll('[data-id^="car-"]'));
    const word = svg.querySelector('[data-id="wordmark"]');
    const letters = Array.from(svg.querySelectorAll('[data-id^="wm-"]'));

    if (reduced) {
      gsap.set(logoWrapRef.current, { opacity: 0 });
      const tl = gsap.timeline({ paused: true, onComplete: safe(() => endSequence()) });
      tl.to(logoWrapRef.current, { opacity: 1, duration: 0.6, ease: 'power1.out' });
      mainTlRef.current = tl;
      fontsReady().then(safe(() => { if (!cancelled) tl.play(); }));
      return () => { cancelled = true; };
    }

    /* SVG helpers: per-letter blur filters, car glow, light sweep */
    let defs = svg.querySelector('defs');
    if (!defs) { defs = document.createElementNS(NS, 'defs'); svg.insertBefore(defs, svg.firstChild); }
    const created = [];
    const uid = car.id.replace(/-car$/, '');
    const blurs = letters.map((el, i) => {
      const f = document.createElementNS(NS, 'filter');
      f.setAttribute('id', `${uid}-blur-${i}`);
      f.setAttribute('x', '-60%'); f.setAttribute('y', '-60%'); f.setAttribute('width', '220%'); f.setAttribute('height', '220%');
      const g = document.createElementNS(NS, 'feGaussianBlur');
      g.setAttribute('stdDeviation', '0');
      f.appendChild(g);
      defs.appendChild(f);
      created.push(f);
      el.setAttribute('filter', `url(#${f.id})`);
      return g;
    });
    const glowFilter = document.createElementNS(NS, 'filter');
    glowFilter.setAttribute('id', `${uid}-glow`);
    glowFilter.setAttribute('x', '-20%'); glowFilter.setAttribute('y', '-40%'); glowFilter.setAttribute('width', '140%'); glowFilter.setAttribute('height', '180%');
    const glowBlur = document.createElementNS(NS, 'feGaussianBlur');
    glowBlur.setAttribute('stdDeviation', '6');
    glowFilter.appendChild(glowBlur);
    defs.appendChild(glowFilter);
    created.push(glowFilter);
    const glow = document.createElementNS(NS, 'use');
    glow.setAttribute('href', `#${car.id}`);
    glow.setAttribute('filter', `url(#${glowFilter.id})`);
    glow.setAttribute('opacity', '0');
    svg.insertBefore(glow, car);
    created.push(glow);

    const grad = document.createElementNS(NS, 'linearGradient');
    grad.setAttribute('id', `${uid}-sweep`);
    [['0', '0'], ['0.5', '0.95'], ['1', '0']].forEach(([o, a]) => {
      const s = document.createElementNS(NS, 'stop');
      s.setAttribute('offset', o);
      s.setAttribute('stop-color', '#ffffff');
      s.setAttribute('stop-opacity', a);
      grad.appendChild(s);
    });
    defs.appendChild(grad);
    const mask = document.createElementNS(NS, 'mask');
    mask.setAttribute('id', `${uid}-wm-mask`);
    const maskUse = document.createElementNS(NS, 'use');
    maskUse.setAttribute('href', `#${word.id}`);
    mask.appendChild(maskUse);
    defs.appendChild(mask);
    created.push(grad, mask);
    const sweepGroup = document.createElementNS(NS, 'g');
    sweepGroup.setAttribute('mask', `url(#${mask.id})`);
    const sweep = document.createElementNS(NS, 'rect');
    sweep.setAttribute('x', '0'); sweep.setAttribute('y', '40'); sweep.setAttribute('width', '90'); sweep.setAttribute('height', '100');
    sweep.setAttribute('fill', `url(#${grad.id})`);
    sweepGroup.appendChild(sweep);
    svg.appendChild(sweepGroup);
    created.push(sweepGroup);

    /* geometry */
    const stageRect = stage.getBoundingClientRect();
    const unit = stageRect.width / LOGO_W;            // px per SVG unit
    const offUnits = (stageRect.left + stageRect.width * 0.5) / unit + 140; // off-screen left
    const offPx = offUnits * unit;
    const blurUnits = 12 / unit;

    carPaths.forEach(p => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len * 0.62}`;
    });

    gsap.set(car, { x: -offUnits });
    gsap.set(letters, { x: 140, skewX: -24, opacity: 0, transformOrigin: '50% 100%' });
    gsap.set(blurs, { attr: { stdDeviation: blurUnits } });
    gsap.set(sweep, { x: 120 });
    gsap.set('.intro-hairline', { scaleX: 0, opacity: 0, transformOrigin: '100% 50%' });
    gsap.set('.intro-trails', { x: -offPx });
    gsap.set('.intro-trail', { scaleX: 1, opacity: 0, transformOrigin: '100% 50%' });
    gsap.set('.intro-speed', { xPercent: 0, opacity: 0 });

    const tl = gsap.timeline({ paused: true, onComplete: safe(() => endSequence()) });

    /* 1) 0–200ms: black, a thin red hairline left of centre at car height */
    tl.to('.intro-hairline', { scaleX: 1, opacity: 1, duration: 0.2, ease: 'power2.out' }, 0);

    /* 2) 200–1100ms: the foosh — streak in, light trails, speed lines, 2px shake, hard brake */
    tl.to(car, { x: 0, duration: 0.9, ease: 'expo.out' }, 0.2);
    tl.to('.intro-trails', { x: 0, duration: 0.9, ease: 'expo.out' }, 0.2);
    tl.to('.intro-trail', { opacity: 1, duration: 0.08, stagger: 0.02 }, 0.2);
    tl.to('.intro-hairline', { opacity: 0, duration: 0.25 }, 0.25);
    tl.fromTo('.intro-speed', { xPercent: 40, opacity: 0 }, { xPercent: -60, opacity: 0.85, duration: 0.45, ease: 'power1.in', stagger: 0.025 }, 0.22);
    tl.to('.intro-speed', { opacity: 0, duration: 0.25, stagger: 0.015 }, 0.62);
    tl.to('.intro-shake', { keyframes: [{ x: 2, y: -1 }, { x: -2, y: 1 }, { x: 1.5, y: 2 }, { x: -1, y: -2 }, { x: 0, y: 0 }], duration: 0.22, ease: 'none' }, 0.3);
    tl.to(carPaths, { strokeDashoffset: 0, duration: 0.55, ease: 'power2.out' }, 0.55);
    tl.to('.intro-trail', { scaleX: 0, opacity: 0, duration: 0.3, ease: 'power3.in', stagger: 0.02 }, 0.8);

    /* 3) 1100–1800ms: the wordmark slides in from the right (40ms stagger, blur 12→0), then a light sweep */
    tl.to(letters, { x: 0, skewX: 0, opacity: 1, duration: 0.5, ease: 'power3.out', stagger: 0.04 }, 1.1);
    tl.to(blurs, { attr: { stdDeviation: 0 }, duration: 0.5, ease: 'power2.out', stagger: 0.04 }, 1.1);
    tl.to(sweep, { x: 560, duration: 0.55, ease: 'power1.inOut' }, 1.62);

    /* 4) 1800–2600ms: the complete logo holds, soft red glow pulse on the car lines */
    tl.to(glow, { attr: { opacity: 0.9 }, duration: 0.4, ease: 'sine.out' }, 1.8);
    tl.to(glow, { attr: { opacity: 0.25 }, duration: 0.4, ease: 'sine.in' }, 2.2);

    mainTlRef.current = tl;
    if (debugOn()) console.info('[intro] timeline duration:', tl.duration());

    Promise.all([fontsReady(), prepareAudio(150)]).then(safe(([, audio]) => {
      if (cancelled) return;
      if (audio === 'running') {
        tl.call(() => playWhoosh(0), null, 0.2);
      } else if (audio === 'suspended' && gateNeeded) {
        markWhooshPending(true);
      }
      tl.play(0);
    }));

    return () => {
      cancelled = true;
      letters.forEach(el => el.removeAttribute('filter'));
      created.forEach(n => n.parentNode && n.parentNode.removeChild(n));
    };
  }, { scope: rootRef, dependencies: [codeMode, reduced] });

  /* ── optional intro video slot (off by default; never requested when disabled) ── */
  const videoRef = useRef(null);
  useEffect(() => {
    if (mode !== 'video' || codeMode) return undefined;
    const v = videoRef.current;
    if (!v) return undefined;
    v.muted = true;
    v.playsInline = true;
    let started = false;
    const fallback = () => { if (!endedRef.current) setCodeMode(true); };
    const startTimer = setTimeout(() => { if (!started) fallback(); }, 400);
    const capTimer = setTimeout(() => endSequence(), 6000);
    const onCanPlay = () => {
      started = true;
      const p = v.play();
      if (p && typeof p.catch === 'function') p.catch(fallback);
    };
    const onEnded = () => endSequence();
    v.addEventListener('canplay', onCanPlay, { once: true });
    v.addEventListener('error', fallback);
    v.addEventListener('ended', onEnded);
    return () => {
      clearTimeout(startTimer);
      clearTimeout(capTimer);
      v.removeEventListener('canplay', onCanPlay);
      v.removeEventListener('error', fallback);
      v.removeEventListener('ended', onEnded);
    };
  }, [mode, codeMode, endSequence]);

  const videoSrc = matches(MQ.phone) || matches('(orientation: portrait)') ? CONFIG.intro.video.phone : CONFIG.intro.video.desktop;

  return (
    <div
      ref={rootRef}
      className="intro fixed inset-0 z-intro overflow-hidden bg-black"
      role="dialog"
      aria-modal="true"
      aria-label={t('intro.label')}
      tabIndex={-1}
    >
      {mode === 'video' && !codeMode ? (
        <video ref={videoRef} className="absolute inset-0 h-full w-full object-cover" src={videoSrc} muted playsInline autoPlay preload="auto" aria-hidden="true" />
      ) : (
        <div className="intro-shake absolute inset-0 flex items-center justify-center">
          <div className="intro-fx pointer-events-none absolute inset-0" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <span
                key={i}
                className="intro-speed absolute left-0 h-px w-[46vw]"
                style={{
                  top: `${34 + ((i * 37) % 32)}%`,
                  left: `${(i * 23) % 70}%`,
                  background: i % 3 === 0
                    ? 'linear-gradient(90deg, rgba(240,48,28,0), rgba(240,48,28,.85))'
                    : 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.55))',
                  opacity: 0
                }}
              />
            ))}
          </div>
          <div ref={stageRef} className="intro-stage relative w-[60vw] max-w-[720px] tablet:w-[38vw]">
            <div className="intro-fx pointer-events-none absolute right-[64%] top-[42%] h-px w-[42vw]" aria-hidden="true">
              <span className="intro-hairline absolute inset-0 bg-gradient-to-r from-transparent via-accent to-[#ff7a5c]" />
            </div>
            <div className="intro-fx intro-trails pointer-events-none absolute left-0 top-[18%] h-[56%] w-[4%]" aria-hidden="true">
              {[
                ['14%', 'rgba(240,48,28,.95)', 3],
                ['32%', 'rgba(255,255,255,.85)', 2],
                ['50%', 'rgba(240,48,28,.8)', 4],
                ['68%', 'rgba(255,255,255,.6)', 1.5],
                ['86%', 'rgba(240,48,28,.7)', 2]
              ].map(([top, col, h], i) => (
                <span
                  key={i}
                  className="intro-trail absolute right-0 w-[120vw]"
                  style={{ top, height: h, background: `linear-gradient(90deg, rgba(0,0,0,0), ${col})`, opacity: 0, filter: 'blur(0.6px)' }}
                />
              ))}
            </div>
            <div ref={logoWrapRef}>
              <Logo className="relative block w-full" decorative />
            </div>
          </div>
        </div>
      )}

      <div className="absolute right-[max(12px,env(safe-area-inset-right))] top-[max(12px,env(safe-area-inset-top))] flex items-center gap-1">
        <MuteToggle bilingual={bilingual} />
        <button
          ref={skipRef}
          type="button"
          onClick={skip}
          className="min-h-tap rounded-pill border border-white/20 px-5 text-sm text-text/85 transition-colors hover:border-white/50 hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text"
        >
          {bilingual ? t('intro.skipBoth') : t('intro.skip')}
        </button>
      </div>
    </div>
  );
}
