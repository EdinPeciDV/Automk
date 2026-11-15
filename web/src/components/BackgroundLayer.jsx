import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Scene from './Scene.jsx';
import HeroVideo from './HeroVideo.jsx';
import { useBoot } from './BootProvider.jsx';
import { CONFIG } from '../config.js';

/**
 * The fixed background layer of the root layout: <Scene> with <HeroVideo> above it.
 * It fades up out of the intro's dark beat, sits behind the language gate and
 * becomes the Home hero — one continuous shot. Off Home it fades out and pauses.
 */
const BackgroundContext = createContext(null);

export function BackgroundProvider({ children }) {
  const videoRef = useRef(null);
  const sceneRef = useRef(null);
  const [heroInView, setHeroInView] = useState(true);
  const value = useMemo(() => ({ videoRef, sceneRef, heroInView, setHeroInView }), [heroInView]);
  return <BackgroundContext.Provider value={value}>{children}</BackgroundContext.Provider>;
}

export function useBackground() {
  const ctx = useContext(BackgroundContext);
  if (!ctx) throw new Error('useBackground must be used inside <BackgroundProvider>');
  return ctx;
}

function usePageHidden() {
  const [hidden, setHidden] = useState(() => (typeof document !== 'undefined' ? document.hidden : false));
  useEffect(() => {
    const on = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  return hidden;
}

export default function BackgroundLayer() {
  const { phase, revealFromIntro } = useBoot();
  const { pathname } = useLocation();
  const { videoRef, sceneRef, heroInView } = useBackground();
  const hidden = usePageHidden();
  const isHome = pathname === '/';

  const visible = phase === 'gate' || (phase === 'site' && isHome);
  const [everVisible, setEverVisible] = useState(visible);
  useEffect(() => {
    if (visible) setEverVisible(true);
  }, [visible]);

  const [covered, setCovered] = useState(false);
  const onCoverChange = useCallback(v => setCovered(v), []);

  const inView = phase === 'gate' || heroInView;
  const running = visible && inView && !hidden;
  const sceneActive = running && !(CONFIG.heroVideo.enabled && covered);

  return (
    <div
      className="fixed inset-0 z-background"
      aria-hidden="true"
      style={{
        opacity: visible ? 1 : 0,
        visibility: visible ? 'visible' : 'hidden',
        transition: visible
          ? 'opacity 800ms cubic-bezier(0.22,1,0.36,1), visibility 0s'
          : 'opacity 600ms ease, visibility 0s linear 600ms'
      }}
    >
      {everVisible && (
        <>
          <div ref={sceneRef} className="absolute inset-0">
            <Scene active={sceneActive} />
          </div>
          <HeroVideo
            ref={videoRef}
            wanted={visible}
            play={running}
            startFromZero={revealFromIntro}
            onCoverChange={onCoverChange}
          />
        </>
      )}
    </div>
  );
}
