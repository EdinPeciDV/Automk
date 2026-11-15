import { useEffect, useId, useMemo, useRef, useState } from 'react';
import Dialog from './Dialog.jsx';
import Button from './Button.jsx';
import { LeadForm } from './LeadForm.jsx';
import { CONFIG } from '../config.js';
import { loan } from '../lib/finance.js';
import { gsap, useGSAP } from '../lib/gsap.js';
import { useReducedMotion } from '../lib/motion.js';
import { carTitleYear } from '../lib/carText.js';
import { waLink } from '../lib/whatsapp.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

function Slider({ id, label, value, min, max, step, onChange, valueText, display }) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm text-text/85">{label}</label>
        <span className="font-mono text-sm text-text" aria-hidden="true">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        className="range-single"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={valueText}
        onChange={e => onChange(Number(e.target.value))}
        style={{ '--fill': `${fill}%` }}
      />
    </div>
  );
}

/**
 * Loan calculator (PART 14): live sliders, monthly payment tween (instant under
 * reduced motion), totals, WhatsApp application and a "request a call" lead
 * (source 'finance', unrounded values).
 */
export function LoanCalculator({ car = null }) {
  const i18n = useI18n();
  const { t, plural, fmtPrice, lang } = i18n;
  const uid = useId();
  const reduced = useReducedMotion();
  const fixedPrice = car && car.effectivePrice != null ? car.effectivePrice : null;
  const [price, setPrice] = useState(fixedPrice ?? CONFIG.finance.defaultPrice);
  const [downPct, setDownPct] = useState(CONFIG.finance.defaultDownPct);
  const [months, setMonths] = useState(CONFIG.finance.defaultMonths);
  const [apr, setApr] = useState(CONFIG.finance.defaultApr);
  const [callOpen, setCallOpen] = useState(false);
  const monthlyRef = useRef(null);
  const shown = useRef({ v: 0 });
  const rootRef = useRef(null);

  const result = useMemo(() => loan(price, downPct, months, apr), [price, downPct, months, apr]);
  const { contextSafe } = useGSAP({ scope: rootRef });

  const tween = contextSafe(target => {
    const el = monthlyRef.current;
    if (!el) return;
    if (reduced) {
      shown.current.v = target;
      el.textContent = fmtPrice(target);
      return;
    }
    gsap.to(shown.current, {
      v: target,
      duration: 0.5,
      ease: 'power2.out',
      overwrite: true,
      onUpdate: () => { el.textContent = fmtPrice(shown.current.v); }
    });
  });

  useEffect(() => {
    tween(result.monthly);
  }, [result.monthly, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const { minPrice, maxPrice } = CONFIG.finance;
  const title = car ? carTitleYear(car) : '';
  const msgVars = {
    title,
    price: fmtPrice(result.price),
    down: fmtPrice(result.downPayment),
    months: plural('common.months', result.months),
    apr: i18n.lang === 'sq' ? String(result.apr).replace('.', ',') : String(result.apr),
    monthly: fmtPrice(result.monthly)
  };
  const waMessage = car ? t('wa.finance', msgVars) : t('wa.financeNoCar', msgVars);

  return (
    <div ref={rootRef} className="flex flex-col gap-5">
      {car && <p className="font-mono text-xs uppercase tracking-eyebrow text-muted">{t('finance.forCar', { title })}</p>}

      {fixedPrice != null ? (
        <div className="flex items-baseline justify-between rounded-2xl border border-border bg-surface-2 px-4 py-3">
          <span className="text-sm text-text/85">{t('finance.price')}</span>
          <span className="font-display text-lg font-semibold tracking-display">{fmtPrice(price)}</span>
        </div>
      ) : (
        <div>
          <label htmlFor={`${uid}-price-input`} className="field-label">{t('finance.price')}</label>
          <input
            id={`${uid}-price-input`}
            type="number"
            inputMode="numeric"
            className="field"
            min={minPrice}
            max={maxPrice}
            step={500}
            value={price}
            onChange={e => {
              const v = Number(e.target.value);
              if (Number.isFinite(v)) setPrice(Math.max(0, Math.min(maxPrice, v)));
            }}
          />
          <Slider
            id={`${uid}-price`}
            label={t('finance.price')}
            value={Math.max(minPrice, Math.min(maxPrice, price))}
            min={minPrice}
            max={maxPrice}
            step={500}
            onChange={setPrice}
            valueText={fmtPrice(price)}
            display={fmtPrice(price)}
          />
        </div>
      )}

      <Slider id={`${uid}-down`} label={t('finance.down')} value={downPct} min={0} max={50} step={1} onChange={setDownPct}
        valueText={`${downPct}% · ${fmtPrice(result.downPayment)}`} display={`${downPct}% · ${fmtPrice(result.downPayment)}`} />
      <Slider id={`${uid}-term`} label={t('finance.term')} value={months} min={12} max={84} step={12} onChange={setMonths}
        valueText={plural('common.months', months)} display={plural('common.months', months)} />
      <Slider id={`${uid}-apr`} label={t('finance.apr')} value={apr} min={0} max={20} step={0.1} onChange={v => setApr(Math.round(v * 10) / 10)}
        valueText={`${apr.toFixed(1)}%`} display={`${lang === 'sq' ? apr.toFixed(1).replace('.', ',') : apr.toFixed(1)}%`} />

      <div className="rounded-card border border-border bg-bg p-5" aria-live="polite">
        <p className="font-mono text-xs uppercase tracking-eyebrow text-muted">{t('finance.monthly')}</p>
        <p className="mt-1 font-display text-[44px] font-semibold leading-none tracking-display text-text">
          <span ref={monthlyRef}>{fmtPrice(result.monthly)}</span>
          <span className="ml-2 align-middle text-base font-normal text-muted">{t('finance.perMonth')}</span>
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div><dt className="text-muted">{t('finance.loanAmount')}</dt><dd className="font-mono text-text">{fmtPrice(result.principal)}</dd></div>
          <div><dt className="text-muted">{t('finance.totalInterest')}</dt><dd className="font-mono text-text">{fmtPrice(result.totalInterest)}</dd></div>
          <div className="col-span-2"><dt className="text-muted">{t('finance.totalCost')}</dt><dd className="font-mono text-text">{fmtPrice(result.totalCost)}</dd></div>
        </dl>
      </div>
      <p className="text-xs leading-relaxed text-muted">{t('finance.disclaimer')}</p>

      <div className="flex flex-wrap gap-3">
        <Button href={waLink(waMessage)} target="_blank" rel="noopener noreferrer" variant="whatsapp" icon="whatsapp">{t('finance.applyWhatsApp')}</Button>
        <Button variant="secondary" icon="phone" onClick={() => setCallOpen(v => !v)} aria-expanded={callOpen}>{t('finance.requestCall')}</Button>
      </div>

      {callOpen && (
        <div className="rounded-card border border-border bg-surface-2/60 p-4">
          <p className="mb-3 font-display text-lg font-semibold tracking-display">{t('finance.callTitle')}</p>
          <LeadForm
            source="finance"
            car={car}
            extra={{ finance: { price: result.price, downPayment: result.downPayment, months: result.months, apr: result.apr, monthly: result.monthly } }}
          />
        </div>
      )}
    </div>
  );
}

export function FinanceDialog({ open, onClose, car }) {
  const { t } = useI18n();
  return (
    <Dialog open={open} onClose={onClose} title={t('finance.title')} variant="sheet">
      <p className="mb-5 text-sm text-muted">{t('finance.intro')}</p>
      <LoanCalculator car={car} />
    </Dialog>
  );
}
