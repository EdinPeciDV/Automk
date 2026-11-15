/**
 * The intro "whoosh", synthesized with the Web Audio API:
 * white noise → band-pass swept ~300Hz → 3kHz → 600Hz → gain envelope →
 * stereo panner −1 → +1, ~900ms, plus a soft low thump when the car brakes.
 *
 * Autoplay rules: when muted, no AudioContext is ever created. Otherwise the
 * context is created once (module singleton, safe under StrictMode) and
 * resume() is raced against a 150ms timeout. If it stays suspended, the whoosh
 * is played later, synchronously inside the language-button click handler.
 */
import { KEYS, getItem, setItem } from './storage.js';

let ctx = null;
let noiseBuffer = null;
let pendingWhoosh = false;
const muteListeners = new Set();

export function isMuted() {
  return getItem(KEYS.muted) === '1';
}

export function setMuted(value) {
  setItem(KEYS.muted, value ? '1' : '0');
  if (value && ctx && ctx.state === 'running') {
    ctx.suspend().catch(() => {});
  }
  muteListeners.forEach(l => l());
}

export function subscribeMuted(listener) {
  muteListeners.add(listener);
  return () => muteListeners.delete(listener);
}

function getContext() {
  if (ctx) return ctx;
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try {
    ctx = new AC();
  } catch {
    ctx = null;
  }
  return ctx;
}

/** Create the context (unless muted) and try to resume it; resolves to 'running' | 'suspended' | 'unavailable'. */
export async function prepareAudio(timeoutMs = 150) {
  if (isMuted()) return 'unavailable';
  const c = getContext();
  if (!c) return 'unavailable';
  if (c.state === 'running') return 'running';
  try {
    await Promise.race([
      c.resume().catch(() => {}),
      new Promise(resolve => setTimeout(resolve, timeoutMs))
    ]);
  } catch {
    /* ignore: stays suspended */
  }
  return c.state === 'running' ? 'running' : 'suspended';
}

function getNoise(c) {
  if (noiseBuffer && noiseBuffer.sampleRate === c.sampleRate) return noiseBuffer;
  const length = Math.floor(c.sampleRate * 1.0);
  noiseBuffer = c.createBuffer(1, length, c.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  return noiseBuffer;
}

/** Play the whoosh now (or after `delay` seconds) on a running context. */
export function playWhoosh(delay = 0) {
  if (isMuted() || !ctx || ctx.state !== 'running') return false;
  const c = ctx;
  const t0 = c.currentTime + Math.max(0, delay);
  const dur = 0.9;

  const src = c.createBufferSource();
  src.buffer = getNoise(c);

  const band = c.createBiquadFilter();
  band.type = 'bandpass';
  band.Q.value = 1.4;
  band.frequency.setValueAtTime(300, t0);
  band.frequency.exponentialRampToValueAtTime(3000, t0 + dur * 0.5);
  band.frequency.exponentialRampToValueAtTime(600, t0 + dur);

  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.55, t0 + dur * 0.5);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

  let last = gain;
  src.connect(band);
  band.connect(gain);
  if (typeof c.createStereoPanner === 'function') {
    const pan = c.createStereoPanner();
    pan.pan.setValueAtTime(-1, t0);
    pan.pan.linearRampToValueAtTime(1, t0 + dur);
    gain.connect(pan);
    last = pan;
  }
  last.connect(c.destination);
  src.start(t0);
  src.stop(t0 + dur + 0.05);

  /* soft low thump as the car brakes into position (~1.05s into the intro) */
  const thumpAt = t0 + dur - 0.06;
  const osc = c.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(90, thumpAt);
  osc.frequency.exponentialRampToValueAtTime(42, thumpAt + 0.28);
  const tg = c.createGain();
  tg.gain.setValueAtTime(0.0001, thumpAt);
  tg.gain.exponentialRampToValueAtTime(0.32, thumpAt + 0.02);
  tg.gain.exponentialRampToValueAtTime(0.0001, thumpAt + 0.3);
  osc.connect(tg);
  tg.connect(c.destination);
  osc.start(thumpAt);
  osc.stop(thumpAt + 0.32);
  return true;
}

/** Remember that the whoosh could not play during the intro (audio was blocked). */
export function markWhooshPending(value) {
  pendingWhoosh = value;
}

/**
 * Call synchronously inside the language-button click handler (the user gesture,
 * required by iOS): resume the context and start the pending whoosh right away.
 */
export function playPendingWhooshFromGesture() {
  if (!pendingWhoosh || isMuted() || !ctx) return;
  pendingWhoosh = false;
  try {
    const p = ctx.resume();
    if (ctx.state === 'running') playWhoosh(0);
    else if (p && typeof p.then === 'function') p.then(() => playWhoosh(0)).catch(() => {});
  } catch {
    /* ignore */
  }
}
