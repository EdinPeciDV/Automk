import { useEffect, useRef, useState } from 'react';
import { CONFIG } from '../config.js';
import { Atmosphere, sampleEdgeColors } from '../lib/sceneEngine.js';
import { getPointer, subscribe } from '../lib/raf.js';
import { MQ, useMediaQuery } from '../lib/media.js';
import { useReducedMotion } from '../lib/motion.js';

/**
 * The ONE background scene (PART 6A), rendered once inside <BackgroundLayer>.
 * Phone (<744px): full-screen showroom photo, slow push-in, floor smoke, gradients.
 * ≥744px: the car layer keeps a fixed size (never upscaled past its native
 * pixels) and the animated atmosphere fills the rest of the viewport.
 * `active` pauses all work (offscreen, hidden tab, covered by the hero video).
 */
export default function Scene({ active }) {
  const phone = useMediaQuery(MQ.phone);
  const reduced = useReducedMotion();
  return phone ? <PhoneScene active={active} reduced={reduced} /> : <WideScene active={active} reduced={reduced} />;
}

function useAtmosphere({ backRef, frontRef, carLayerRef, imgRef, mode, active, reduced, ready }) {
  const atmoRef = useRef(null);

  /* create / destroy the engine */
  useEffect(() => {
    if (!ready || !frontRef.current) return undefined;
    const img = imgRef.current;
    const atmo = new Atmosphere({
      back: backRef ? backRef.current : null,
      front: frontRef.current,
      mode,
      colors: img && img.naturalWidth ? sampleEdgeColors(img) : undefined,
      poi: { headlights: CONFIG.scene.car.headlights || [], sign: CONFIG.scene.car.sign || null },
      getCarRect: () => (carLayerRef && carLayerRef.current ? carLayerRef.current.getBoundingClientRect() : null)
    });
    atmoRef.current = atmo;
    atmo.frame(performance.now(), true);

    let resizeTimer = 0;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        atmo.resize();
        atmo.seed();
        atmo.frame(performance.now(), true);
      }, 120);
    };
    window.addEventListener('resize', onResize);
    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      atmo.destroy();
      atmoRef.current = null;
    };
  }, [ready, mode, backRef, frontRef, carLayerRef, imgRef]);

  /* drive it from the shared rAF loop while active (never under reduced motion) */
  useEffect(() => {
    const atmo = atmoRef.current;
    if (!atmo) return undefined;
    if (reduced) {
      atmo.parallax = { x: 0, y: 0 };
      atmo.scroll = 0;
      atmo.frame(performance.now(), true);
      if (carLayerRef && carLayerRef.current) carLayerRef.current.style.transform = 'translate3d(-50%, -50%, 0)';
      return undefined;
    }
    if (!active) return undefined;
    atmo.last = 0;
    let sx = 0, sy = 0;
    return subscribe(now => {
      const p = getPointer();
      sx += (p.x - sx) * 0.05;
      sy += (p.y - sy) * 0.05;
      atmo.parallax = { x: sx, y: sy };
      atmo.scroll = window.scrollY || 0;
      if (carLayerRef && carLayerRef.current) {
        carLayerRef.current.style.transform =
          `translate3d(calc(-50% + ${(sx * 2).toFixed(2)}px), calc(-50% + ${(sy * 2 + atmo.scroll * 0.18).toFixed(2)}px), 0)`;
      }
      atmo.frame(now, false);
    });
  }, [active, reduced, ready, carLayerRef]);
}

function WideScene({ active, reduced }) {
  const backRef = useRef(null);
  const frontRef = useRef(null);
  const carLayerRef = useRef(null);
  const imgRef = useRef(null);
  const [native, setNative] = useState(null);
  const wide = useMediaQuery(MQ.wide);
  const showWideStill = CONFIG.scene.wide.enabled && wide;

  const onLoad = () => {
    const img = imgRef.current;
    if (img && img.naturalWidth) setNative({ w: img.naturalWidth, h: img.naturalHeight });
  };

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth) onLoad();
  }, []);

  useAtmosphere({ backRef, frontRef, carLayerRef, imgRef, mode: 'wide', active, reduced, ready: Boolean(native) });

  const carStyle = native
    ? {
        height: `min(78vh, ${native.h}px)`,
        aspectRatio: `${native.w} / ${native.h}`,
        maxWidth: `${native.w}px`
      }
    : { height: 'min(78vh, 840px)', aspectRatio: '946 / 848' };

  return (
    <div className="scene absolute inset-0 overflow-hidden bg-[#060607]" aria-hidden="true">
      {showWideStill && (
        <img src={CONFIG.scene.wide.src} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" decoding="async" />
      )}
      <canvas ref={backRef} className="absolute inset-0 h-full w-full" />
      <div ref={carLayerRef} className="scene-car absolute left-1/2 top-[47%]" style={{ ...carStyle, transform: 'translate3d(-50%, -50%, 0)' }}>
        <img
          ref={imgRef}
          src={CONFIG.scene.car.src}
          alt=""
          onLoad={onLoad}
          decoding="async"
          fetchpriority="high"
          className="block h-full w-full select-none object-contain"
          draggable="false"
        />
      </div>
      <canvas ref={frontRef} className="pointer-events-none absolute inset-0 h-full w-full" />
      <div className="scene-vignette pointer-events-none absolute inset-0" />
    </div>
  );
}

function PhoneScene({ active, reduced }) {
  const frontRef = useRef(null);
  const imgRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth) setLoaded(true);
  }, []);

  useAtmosphere({ backRef: null, frontRef, carLayerRef: null, imgRef, mode: 'phone', active, reduced, ready: loaded });

  return (
    <div className="scene absolute inset-0 overflow-hidden bg-[#060607]" aria-hidden="true">
      <img
        ref={imgRef}
        src={CONFIG.scene.phone.src}
        alt=""
        onLoad={() => setLoaded(true)}
        decoding="async"
        fetchpriority="high"
        className={`scene-phone-photo absolute inset-0 h-full w-full object-cover ${reduced ? '' : 'scene-pushin'} ${active ? '' : 'is-paused'}`}
        style={{ objectPosition: CONFIG.scene.phone.position }}
        draggable="false"
      />
      <canvas ref={frontRef} className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] w-full" />
      <div className="scene-phone-gradient pointer-events-none absolute inset-0" />
    </div>
  );
}
