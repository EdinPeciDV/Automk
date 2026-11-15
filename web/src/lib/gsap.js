/**
 * GSAP + ScrollTrigger + useGSAP, registered once.
 * Component animations run inside useGSAP(() => …, { scope, dependencies });
 * its context reverts timelines, tweens and ScrollTriggers on unmount.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);
gsap.config({ nullTargetWarn: false });

/* QA only: ?realtime=1 keeps timelines on wall-clock time on throttled/remote browsers */
if (typeof location !== 'undefined' && new URLSearchParams(location.search).get('realtime') === '1') {
  gsap.ticker.lagSmoothing(0);
}

let refreshTimer = 0;

/** Debounced ScrollTrigger.refresh() after layout-changing events (images, language, data). */
export function refreshScrollTriggers(delay = 150) {
  if (typeof window === 'undefined') return;
  clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), delay);
}

export { gsap, ScrollTrigger, useGSAP };
