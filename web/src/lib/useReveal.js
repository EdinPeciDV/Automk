import { gsap, ScrollTrigger, useGSAP } from './gsap.js';
import { useReducedMotion } from './motion.js';

/**
 * Scroll-triggered section reveals (opacity + translateY, staggered) for every
 * `.reveal` / `.reveal-rail` element inside `scopeRef`. Reduced motion: fades only.
 */
export function useReveal(scopeRef, dependencies = []) {
  const reduced = useReducedMotion();
  useGSAP(() => {
    const targets = gsap.utils.toArray('.reveal, .reveal-rail', scopeRef.current);
    if (!targets.length) return;
    gsap.set(targets, { opacity: 0, y: reduced ? 0 : 28 });
    ScrollTrigger.batch(targets, {
      start: 'top 90%',
      once: true,
      onEnter: batch => gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration: reduced ? 0.5 : 0.8,
        ease: 'power3.out',
        stagger: reduced ? 0 : 0.08,
        overwrite: true
      })
    });
  }, { scope: scopeRef, dependencies: [reduced, ...dependencies], revertOnUpdate: true });
}
