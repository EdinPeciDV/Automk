import { useEffect, useId, useState } from 'react';

/**
 * Dual-handle range (two native range inputs on one track): keyboard and
 * screen-reader friendly, each handle has a real label and aria-valuetext.
 * A value equal to its bound means "no limit" (reported as null).
 */
export default function DualRange({ label, minLabel, maxLabel, bounds, step, value, onChange, format }) {
  const uid = useId();
  const [lo, hi] = bounds;
  const [local, setLocal] = useState([value[0] ?? lo, value[1] ?? hi]);

  useEffect(() => {
    setLocal([value[0] ?? lo, value[1] ?? hi]);
  }, [value[0], value[1], lo, hi]); // eslint-disable-line react-hooks/exhaustive-deps

  const emit = (a, b) => onChange([a <= lo ? null : a, b >= hi ? null : b]);

  const setMin = v => {
    const a = Math.min(Number(v), local[1]);
    setLocal([a, local[1]]);
    emit(a, local[1]);
  };
  const setMax = v => {
    const b = Math.max(Number(v), local[0]);
    setLocal([local[0], b]);
    emit(local[0], b);
  };

  const span = Math.max(1, hi - lo);
  const left = ((local[0] - lo) / span) * 100;
  const right = ((local[1] - lo) / span) * 100;

  return (
    <fieldset className="min-w-0">
      <legend className="flex w-full items-baseline justify-between gap-3 text-sm text-text/85">
        <span>{label}</span>
      </legend>
      <p className="mt-1 font-mono text-[13px] text-text" aria-hidden="true">
        {format(local[0])} – {format(local[1])}
      </p>
      <div className="relative mt-1 h-12">
        <div className="absolute inset-x-[13px] top-1/2 h-1 -translate-y-1/2 rounded-full bg-white/15" aria-hidden="true">
          <div className="absolute h-full rounded-full bg-text" style={{ left: `${left}%`, right: `${100 - right}%` }} />
        </div>
        <label htmlFor={`${uid}-min`} className="sr-only">{minLabel}</label>
        <input
          id={`${uid}-min`}
          type="range"
          className="range-input"
          min={lo}
          max={hi}
          step={step}
          value={local[0]}
          aria-valuetext={format(local[0])}
          onChange={e => setMin(e.target.value)}
          style={{ zIndex: local[0] > hi - (hi - lo) * 0.1 ? 4 : 3 }}
        />
        <label htmlFor={`${uid}-max`} className="sr-only">{maxLabel}</label>
        <input
          id={`${uid}-max`}
          type="range"
          className="range-input"
          min={lo}
          max={hi}
          step={step}
          value={local[1]}
          aria-valuetext={format(local[1])}
          onChange={e => setMax(e.target.value)}
          style={{ zIndex: 3 }}
        />
      </div>
    </fieldset>
  );
}
