/**
 * ONE shared requestAnimationFrame loop for every custom pointer/scroll effect
 * (header state, bottom-nav hide/show, hover parallax, the background scene).
 * subscribe(fn) returns an unsubscribe; the loop runs only while it has subscribers.
 * Scroll and pointer listeners only mark a frame as needed; the work runs in the loop.
 */
import { useEffect, useRef } from 'react';

const subscribers = new Set();
let frameId = 0;

function loop(time) {
  frameId = 0;
  for (const fn of Array.from(subscribers)) {
    try {
      fn(time);
    } catch {
      subscribers.delete(fn);
    }
  }
  if (subscribers.size) frameId = requestAnimationFrame(loop);
}

export function subscribe(fn) {
  subscribers.add(fn);
  if (!frameId && typeof requestAnimationFrame === 'function') frameId = requestAnimationFrame(loop);
  return () => {
    subscribers.delete(fn);
    if (!subscribers.size && frameId) {
      cancelAnimationFrame(frameId);
      frameId = 0;
    }
  };
}

/** Run fn on the next frame of the shared loop, once. */
export function nextFrame(fn) {
  const off = subscribe(t => {
    off();
    fn(t);
  });
  return off;
}

/* ── scroll: one passive listener, work batched into the shared loop ── */
const scrollSubs = new Set();
let scrollPending = false;
let scrollListening = false;

function flushScroll() {
  scrollPending = false;
  const y = window.scrollY || window.pageYOffset || 0;
  for (const fn of Array.from(scrollSubs)) fn(y);
}

function onScroll() {
  if (scrollPending) return;
  scrollPending = true;
  nextFrame(flushScroll);
}

export function onScrollFrame(fn) {
  scrollSubs.add(fn);
  if (!scrollListening) {
    window.addEventListener('scroll', onScroll, { passive: true });
    scrollListening = true;
  }
  nextFrame(() => fn(window.scrollY || 0));
  return () => {
    scrollSubs.delete(fn);
    if (!scrollSubs.size && scrollListening) {
      window.removeEventListener('scroll', onScroll);
      scrollListening = false;
    }
  };
}

/* ── pointer: normalized position (-1..1), batched into the shared loop ── */
const pointerSubs = new Set();
let pointer = { x: 0, y: 0 };
let pointerPending = false;
let pointerListening = false;

function onPointer(e) {
  pointer = {
    x: (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1,
    y: (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1
  };
  if (pointerPending) return;
  pointerPending = true;
  nextFrame(() => {
    pointerPending = false;
    for (const fn of Array.from(pointerSubs)) fn(pointer);
  });
}

export function onPointerFrame(fn) {
  pointerSubs.add(fn);
  if (!pointerListening) {
    window.addEventListener('pointermove', onPointer, { passive: true });
    pointerListening = true;
  }
  return () => {
    pointerSubs.delete(fn);
    if (!pointerSubs.size && pointerListening) {
      window.removeEventListener('pointermove', onPointer);
      pointerListening = false;
    }
  };
}

export function getPointer() {
  return pointer;
}

/** Hook: subscribe a frame callback while `active`. */
export function useRaf(fn, active = true) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    if (!active) return undefined;
    return subscribe(t => ref.current(t));
  }, [active]);
}

/** Hook: scroll position callback, batched into the shared loop. */
export function useScrollFrame(fn, active = true) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    if (!active) return undefined;
    return onScrollFrame(y => ref.current(y));
  }, [active]);
}
