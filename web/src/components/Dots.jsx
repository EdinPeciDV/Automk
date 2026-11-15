import { useRef } from 'react';

const PITCH = 22; // fixed slot width (px)
const VISIBLE = 4;

/**
 * Decorative carousel dots (aria-hidden, not focusable). At most 4 visible.
 * >4 photos: a sliding window — every dot sits in a fixed 22px slot inside one
 * track; the track translates by −windowStart × pitch and dots outside
 * [windowStart, windowStart+3] go to opacity 0 (both 1s ease-in-out, see CSS).
 * The container never clips, so an exiting dot visibly fades as it slides out.
 * Edge hint: when more photos exist beyond the window, the edge dot is scale(0.66).
 */
export default function Dots({ count, active }) {
  const windowStart = useRef(0);
  if (count <= 1) return null;

  let ws = windowStart.current;
  if (active > ws + VISIBLE - 1) ws = active - (VISIBLE - 1);
  if (active < ws) ws = active;
  ws = Math.max(0, Math.min(ws, Math.max(0, count - VISIBLE)));
  windowStart.current = ws;

  const sliding = count > VISIBLE;
  const last = ws + VISIBLE - 1;

  return (
    <div className="dots relative" style={{ width: Math.min(count, VISIBLE) * PITCH }} aria-hidden="true">
      <div className="dots-track" style={{ transform: `translateX(${-ws * PITCH}px)` }}>
        {Array.from({ length: count }, (_, i) => {
          const out = sliding && (i < ws || i > last);
          const edge = sliding && i !== active && ((i === ws && ws > 0) || (i === last && last < count - 1));
          const cls = ['dot', i === active && 'is-active', out && 'is-out', edge && 'is-edge'].filter(Boolean).join(' ');
          return (
            <span key={i} className="dot-slot">
              <span className={cls} />
            </span>
          );
        })}
      </div>
    </div>
  );
}
