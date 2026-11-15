import { useEffect, useRef } from 'react';
import Button, { Eyebrow } from '../Button.jsx';
import Counter from '../Counter.jsx';
import { useBoot } from '../BootProvider.jsx';
import { useBackground } from '../BackgroundLayer.jsx';
import { useStats } from '../../api/hooks.js';
import { CONFIG } from '../../config.js';
import { gsap, useGSAP } from '../../lib/gsap.js';
import { useReducedMotion } from '../../lib/motion.js';
import { useI18n } from '../../i18n/I18nProvider.jsx';

/**
 * Home hero (PART 9.1): full viewport over the fixed background layer
 * (HeroVideo over Scene). Not pinned, not scrubbed. Entrance after the
 * gate/intro; on scroll the content rises/fades and the media dims to 0.6.
 */
export default function HomeHero() {
  const { t } = useI18n();
  const { locked, entrance } = useBoot();
  const { videoRef, sceneRef, setHeroInView } = useBackground();
  const reduced = useReducedMotion();
  const { data: stats } = useStats();
  const heroRef = useRef(null);

  /* the background layer pauses while the hero is out of view */
  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(([e]) => setHeroInView(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => {
      io.disconnect();
      setHeroInView(true);
    };
  }, [setHeroInView]);

  useGSAP(() => {
    const targets = ['.hero-eyebrow', '.hero-line', '.hero-sub', '.hero-cta', '.hero-cue', '.hero-stats'];
    if (locked) {
      gsap.set(targets, { opacity: 0 });
      return;
    }
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    if (reduced) {
      tl.from(targets, { opacity: 0, duration: 0.5, stagger: 0.06 });
      return;
    }
    tl.from('.hero-eyebrow', { opacity: 0, duration: 0.6 })
      .from('.hero-line', { yPercent: 105, duration: 0.9, stagger: 0.06 }, '-=0.35')
      .from(['.hero-sub', '.hero-cta', '.hero-cue', '.hero-stats'], { opacity: 0, y: 14, duration: 0.6, stagger: 0.06 }, '-=0.55');

    /* scroll: content rises + fades slightly, the media dims to 0.6 (no pin) */
    const media = CONFIG.heroVideo.enabled ? videoRef.current : sceneRef.current;
    const st = { trigger: heroRef.current, start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.hero-content', { yPercent: -10, opacity: 0.35, ease: 'none', scrollTrigger: st });
    if (media) gsap.to(media, { opacity: 0.6, ease: 'none', scrollTrigger: { ...st } });
  }, { scope: heroRef, dependencies: [locked, entrance, reduced], revertOnUpdate: true });

  return (
    <section ref={heroRef} className="relative h-screen min-h-[560px] overflow-hidden" style={{ height: '100svh' }} aria-labelledby="hero-title">
      <div className="hero-overlay pointer-events-none absolute inset-0" aria-hidden="true" />

      <div className="hero-content relative z-10 mx-auto flex h-full max-w-site flex-col justify-end px-4 pb-[calc(150px+env(safe-area-inset-bottom))] tablet:px-6 tablet:pb-28 lg:pb-32">
        <div className="mx-auto max-w-[760px] text-center tablet:mx-0 tablet:text-left">
          <div className="hero-eyebrow flex justify-center tablet:justify-start">
            <Eyebrow accent className="text-text/85">{t('hero.eyebrow')}</Eyebrow>
          </div>
          <h1 id="hero-title" className="mt-5 font-display text-[42px] font-semibold leading-[0.98] tracking-display text-text tablet:text-[64px] lg:text-[84px]">
            <span className="block overflow-hidden pb-[0.06em]"><span className="hero-line block">{t('hero.line1')}</span></span>
            <span className="block overflow-hidden pb-[0.06em]"><span className="hero-line block">{t('hero.line2')}</span></span>
          </h1>
          <p className="hero-sub mx-auto mt-5 max-w-[34rem] text-[17px] leading-relaxed text-text/90 tablet:mx-0 tablet:text-lg">{t('hero.sub')}</p>
          <div className="hero-cta mt-8 flex flex-wrap justify-center gap-3 tablet:justify-start">
            <Button to="/vetura" arrow>{t('hero.ctaInventory')}</Button>
            <Button to="/kontakt" variant="outline">{t('hero.ctaContact')}</Button>
          </div>
        </div>
      </div>

      <dl className="hero-stats absolute bottom-32 right-6 z-10 hidden gap-10 lg:flex" aria-label={t('hero.statsLabel')}>
        {[
          ['hero.statBrands', stats && stats.brands],
          ['hero.statCars', stats && stats.cars],
          ['hero.statSold', stats && stats.sold]
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse text-right">
            <dt className="mt-1 font-mono text-[11px] uppercase tracking-eyebrow text-text/75">{t(label)}</dt>
            <dd className="font-display text-4xl font-semibold tracking-display text-text">
              <Counter value={value ?? null} />
            </dd>
          </div>
        ))}
      </dl>

      <div className="hero-cue absolute bottom-[calc(92px+env(safe-area-inset-bottom))] left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 tablet:bottom-8" aria-hidden="true">
        <span className="relative block h-10 w-px overflow-hidden bg-white/25">
          <span className="scroll-dot absolute -left-[1.5px] top-0 h-1 w-1 rounded-full bg-white" />
        </span>
        <span className="font-mono text-[10px] uppercase tracking-eyebrow text-text/75">{t('hero.scroll')}</span>
      </div>
    </section>
  );
}
