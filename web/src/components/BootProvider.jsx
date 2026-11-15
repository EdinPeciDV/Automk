import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { KEYS, setItem } from '../lib/storage.js';

/**
 * Boot sequence state: intro → (gate) → site.
 * The pre-paint guard in index.html decided `has-intro` / `has-gate` before
 * first paint; React reads the same classes and takes over.
 */
const BootContext = createContext(null);

function readInitial() {
  const cl = typeof document !== 'undefined' ? document.documentElement.classList : null;
  const intro = cl ? cl.contains('has-intro') : false;
  const gate = cl ? cl.contains('has-gate') : false;
  return { intro, gate };
}

export function BootProvider({ children }) {
  const [initial] = useState(readInitial);
  const [phase, setPhase] = useState(initial.intro ? 'intro' : initial.gate ? 'gate' : 'site');
  const [introMounted, setIntroMounted] = useState(initial.intro);
  /* true when the background layer is revealed straight out of the intro's dark beat */
  const [revealFromIntro, setRevealFromIntro] = useState(false);
  /* increments each time the site is entered (hero / page entrance trigger) */
  const [entrance, setEntrance] = useState(initial.intro || initial.gate ? 0 : 1);

  const markIntroSeen = useCallback(() => setItem(KEYS.introSeen, '1', 'session'), []);

  /** End of the intro's dark beat: reveal the background, then gate or site. */
  const finishIntro = useCallback(() => {
    document.documentElement.classList.remove('has-intro');
    setRevealFromIntro(true);
    if (initial.gate) {
      setPhase('gate');
    } else {
      setPhase('site');
      setEntrance(e => e + 1);
    }
  }, [initial.gate]);

  const introGone = useCallback(() => setIntroMounted(false), []);

  /** The gate's wipe has finished. */
  const finishGate = useCallback(() => {
    document.documentElement.classList.remove('has-gate');
    setPhase('site');
    setEntrance(e => e + 1);
  }, []);

  const value = useMemo(() => ({
    phase,
    introMounted,
    gateNeeded: initial.gate,
    revealFromIntro,
    entrance,
    locked: phase !== 'site',
    markIntroSeen,
    finishIntro,
    introGone,
    finishGate
  }), [phase, introMounted, initial.gate, revealFromIntro, entrance, markIntroSeen, finishIntro, introGone, finishGate]);

  return <BootContext.Provider value={value}>{children}</BootContext.Provider>;
}

export function useBoot() {
  const ctx = useContext(BootContext);
  if (!ctx) throw new Error('useBoot must be used inside <BootProvider>');
  return ctx;
}
