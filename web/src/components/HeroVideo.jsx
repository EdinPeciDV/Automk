import { forwardRef, useEffect, useRef, useState } from 'react';
import { CONFIG } from '../config.js';
import { MQ, useMediaQuery } from '../lib/media.js';
import { prefersSaveData, useReducedMotion } from '../lib/motion.js';

/**
 * Home hero background video (PART 9.1): muted, looping, decorative.
 * Renders nothing at all while CONFIG.heroVideo.enabled is false.
 * Portrait sources under (max-width: 743px), (max-aspect-ratio: 3/4); WebM before MP4.
 * Reduced motion / saveData: poster only (the scene shows if the poster is missing).
 */
const HeroVideo = forwardRef(function HeroVideo(props, ref) {
  if (!CONFIG.heroVideo.enabled) return <div ref={ref} className="absolute inset-0" aria-hidden="true" />;
  return <HeroVideoInner ref={ref} {...props} />;
});

export default HeroVideo;

const HeroVideoInner = forwardRef(function HeroVideoInner({ wanted, play, startFromZero, onCoverChange }, ref) {
  const reduced = useReducedMotion();
  const portrait = useMediaQuery(MQ.portraitVideo);
  const variantKey = portrait ? 'mobile' : 'desktop';
  const variant = CONFIG.heroVideo[variantKey];
  const allowVideo = !reduced && !prefersSaveData();

  const videoRef = useRef(null);
  const [requested, setRequested] = useState(false);
  const [posterOk, setPosterOk] = useState(true);
  const [posterLoaded, setPosterLoaded] = useState(false);
  const [videoOk, setVideoOk] = useState(true);
  const [videoReady, setVideoReady] = useState(false);
  /* right after the intro's dark beat the video starts at 0 and IS the reveal: no poster */
  const [posterHidden, setPosterHidden] = useState(Boolean(startFromZero) && allowVideo);

  useEffect(() => {
    if (wanted) setRequested(true);
  }, [wanted]);

  /* a new variant (rotation / resize across the query) reloads the sources */
  useEffect(() => {
    setVideoReady(false);
    setVideoOk(true);
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    v.playsInline = true;
    v.load();
  }, [variantKey, requested]);

  /* play / pause */
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !videoOk) return;
    v.muted = true;
    v.playsInline = true;
    if (play) {
      const p = v.play();
      if (p && typeof p.catch === 'function') p.catch(() => setVideoOk(false));
    } else {
      v.pause();
    }
  }, [play, videoOk, variantKey, requested]);

  const covering = (posterLoaded && posterOk && !posterHidden) || (videoReady && videoOk && play);
  useEffect(() => {
    if (onCoverChange) onCoverChange(covering);
  }, [covering, onCoverChange]);

  const onTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    if (!videoReady && !v.paused && v.currentTime >= 0.5) {
      setVideoReady(true);
      setPosterHidden(true);
    }
  };

  if (!requested) return <div ref={ref} className="absolute inset-0" aria-hidden="true" />;

  const showVideo = allowVideo && videoOk;

  return (
    <div ref={ref} className="absolute inset-0" aria-hidden="true">
      {showVideo && (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: 'center' }}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          tabIndex={-1}
          disablePictureInPicture
          onTimeUpdate={onTimeUpdate}
          onPlaying={onTimeUpdate}
          onError={() => setVideoOk(false)}
        >
          <source key={variant.webm} src={variant.webm} type="video/webm" />
          <source key={variant.mp4} src={variant.mp4} type="video/mp4" onError={() => setVideoOk(false)} />
        </video>
      )}
      {posterOk && (
        <img
          key={variant.poster}
          src={variant.poster}
          alt=""
          decoding="async"
          onLoad={() => setPosterLoaded(true)}
          onError={() => setPosterOk(false)}
          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-[400ms]"
          style={{ opacity: posterLoaded && (!posterHidden || !showVideo) ? 1 : 0 }}
        />
      )}
    </div>
  );
});
