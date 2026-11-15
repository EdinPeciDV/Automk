import { useEffect, useRef } from 'react';
import { gsap } from '../lib/gsap.js';
import { useReducedMotion } from '../lib/motion.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

/**
 * Number that counts up when it becomes visible. Without IntersectionObserver,
 * or under reduced motion, the final value is set immediately.
 */
export default function Counter({ value, className = '' }) {
  const ref = useRef(null);
  const done = useRef(false);
  const reduced = useReducedMotion();
  const { fmtNumber } = useI18n();

  useEffect(() => {
    const el = ref.current;
    if (!el || value == null) return undefined;
    if (done.current || reduced || typeof IntersectionObserver === 'undefined') {
      el.textContent = fmtNumber(value);
      done.current = true;
      return undefined;
    }
    const obj = { v: 0 };
    let tween = null;
    el.textContent = fmtNumber(0);
    const io = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      io.disconnect();
      tween = gsap.to(obj, {
        v: value,
        duration: 1.6,
        ease: 'power2.out',
        onUpdate: () => { el.textContent = fmtNumber(obj.v); },
        onComplete: () => { done.current = true; el.textContent = fmtNumber(value); }
      });
    }, { threshold: 0.35 });
    io.observe(el);
    return () => {
      io.disconnect();
      if (tween) tween.kill();
      if (!done.current) el.textContent = fmtNumber(value);
    };
  }, [value, reduced, fmtNumber]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {value == null ? '—' : fmtNumber(value)}
    </span>
  );
}
