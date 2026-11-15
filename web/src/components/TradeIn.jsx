import { useEffect, useId, useMemo, useRef, useState } from 'react';
import Dialog from './Dialog.jsx';
import Button from './Button.jsx';
import Icon from './Icon.jsx';
import { CONFIG } from '../config.js';
import { useBrands, useCars, useCreateLead } from '../api/hooks.js';
import { getModelSuggestions } from '../api/client.js';
import { segmentFor, tradeInEstimate } from '../lib/tradein.js';
import { normalizePhone } from '../lib/phone.js';
import { FUELS } from '../lib/normalize.js';
import { waLink } from '../lib/whatsapp.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

const STEPS = ['brand', 'model', 'year', 'km', 'fuel', 'condition', 'phone'];
const STEP_LABEL = {
  brand: 'tradeIn.stepBrand', model: 'tradeIn.stepModel', year: 'tradeIn.stepYear', km: 'tradeIn.stepKm',
  fuel: 'tradeIn.stepFuel', condition: 'tradeIn.stepCondition', phone: 'tradeIn.stepPhone'
};
const OTHER = '__other__';

/**
 * Trade-in estimator (PART 15): brand → model → year → km → fuel → condition → phone,
 * step progress, Back/Next, per-step validation with aria-live errors,
 * an indicative range, then a lead (source 'trade-in') and a WhatsApp follow-up.
 */
export function TradeIn() {
  const i18n = useI18n();
  const { t, lang, enumLabel, fmtPrice, fmtKm } = i18n;
  const uid = useId();
  const mutation = useCreateLead();
  const { data: brands } = useBrands();
  const { data: cars } = useCars();
  const [step, setStep] = useState(0);
  const [v, setV] = useState({ brand: '', otherBrand: '', model: '', year: '', km: '', fuel: '', condition: '', phone: '' });
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [remote, setRemote] = useState([]);
  const inputRef = useRef(null);
  const currentYear = new Date().getFullYear();

  const brandOptions = useMemo(() => Object.keys(CONFIG.tradeIn.segments).sort((a, b) => a.localeCompare(b)), []);
  const brandName = v.brand === OTHER ? v.otherBrand.trim() : v.brand;
  const segment = v.brand === OTHER ? 'economy' : segmentFor(v.brand, CONFIG.tradeIn.segments);
  const stockBrand = brands ? brands.find(b => b.name.toLowerCase() === brandName.toLowerCase()) : null;

  /* model suggestions: Brand.models, cached cars, /api/models/suggestions (debounced) */
  useEffect(() => {
    if (STEPS[step] !== 'model' || !stockBrand || v.model.trim().length < 1) return undefined;
    const ctrl = new AbortController();
    const timer = setTimeout(() => {
      getModelSuggestions(v.model.trim(), stockBrand.slug, { signal: ctrl.signal })
        .then(list => setRemote(list.map(s => s.model)))
        .catch(() => {});
    }, 250);
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, [step, v.model, stockBrand]);

  const modelSuggestions = useMemo(() => {
    const set = new Set();
    if (stockBrand) stockBrand.models.forEach(m => set.add(m));
    if (cars && stockBrand) cars.filter(c => c.brandSlug === stockBrand.slug).forEach(c => set.add(c.model));
    remote.forEach(m => set.add(m));
    return [...set].slice(0, 20);
  }, [stockBrand, cars, remote]);

  const estimate = useMemo(() => {
    const year = Number(v.year);
    const km = Number(String(v.km).replace(/[^\d]/g, ''));
    if (!year || !Number.isFinite(km) || !v.condition) return null;
    return tradeInEstimate({ segment, year, km, condition: v.condition }, CONFIG.tradeIn, currentYear);
  }, [segment, v.year, v.km, v.condition, currentYear]);

  useEffect(() => {
    setError('');
    const id = requestAnimationFrame(() => {
      const el = document.getElementById(`${uid}-step-input`);
      if (el) el.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, [step, uid]);

  const set = (k, val) => setV(prev => ({ ...prev, [k]: val }));

  const validate = () => {
    const key = STEPS[step];
    if (key === 'brand' && (!v.brand || (v.brand === OTHER && !v.otherBrand.trim()))) return t('tradeIn.errBrand');
    if (key === 'model' && !v.model.trim()) return t('tradeIn.errModel');
    if (key === 'year') {
      const y = Number(v.year);
      if (!Number.isInteger(y) || y < 1990 || y > currentYear) return t('tradeIn.errYear', { max: currentYear });
    }
    if (key === 'km') {
      const km = Number(String(v.km).replace(/[^\d]/g, ''));
      if (String(v.km).trim() === '' || !Number.isFinite(km) || km < 0 || km > 999999) return t('tradeIn.errKm');
    }
    if (key === 'fuel' && !v.fuel) return t('tradeIn.errFuel');
    if (key === 'condition' && !v.condition) return t('tradeIn.errCondition');
    if (key === 'phone' && !normalizePhone(v.phone)) return t('tradeIn.errPhone');
    return '';
  };

  const next = e => {
    if (e) e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    if (step < STEPS.length - 1) { setStep(step + 1); return; }
    if (mutation.isPending || !estimate) return;
    const km = Number(String(v.km).replace(/[^\d]/g, ''));
    mutation.mutate({
      source: 'trade-in',
      lang,
      phone: normalizePhone(v.phone),
      tradeIn: {
        brand: brandName, model: v.model.trim(), year: Number(v.year), km,
        fuel: v.fuel, condition: v.condition, estimateMin: estimate.min, estimateMax: estimate.max
      }
    }, { onSuccess: () => setDone(true) });
  };

  const back = () => step > 0 && setStep(step - 1);
  const key = STEPS[step];

  if (done && estimate) {
    const km = Number(String(v.km).replace(/[^\d]/g, ''));
    const msg = t('wa.tradeIn', {
      brand: brandName, model: v.model.trim(), year: v.year, km: fmtKm(km), fuel: enumLabel('fuel', v.fuel),
      condition: enumLabel('condition', v.condition), min: fmtPrice(estimate.min), max: fmtPrice(estimate.max)
    });
    return (
      <div role="status" className="flex flex-col items-start gap-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-text text-bg"><Icon name="check" size={20} /></span>
        <p className="text-text">{t('tradeIn.success')}</p>
        <EstimateBox estimate={estimate} i18n={i18n} />
        <Button href={waLink(msg)} target="_blank" rel="noopener noreferrer" variant="whatsapp" icon="whatsapp">{t('tradeIn.whatsappFollow')}</Button>
      </div>
    );
  }

  const radioCls = 'flex min-h-tap cursor-pointer items-center gap-3 rounded-2xl border border-border bg-surface-2 px-4 py-3 text-text transition-colors hover:border-border-strong has-[:checked]:border-text has-[:checked]:bg-white/10 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-text';

  return (
    <form onSubmit={next} noValidate className="flex flex-col gap-5">
      <div>
        <div className="flex items-center justify-between font-mono text-xs uppercase tracking-eyebrow text-muted">
          <span>{t('tradeIn.progress', { i: step + 1, n: STEPS.length })}</span>
          <span>{t(STEP_LABEL[key])}</span>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
          <div className="h-full origin-left rounded-full bg-text transition-transform duration-500 ease-out" style={{ transform: `scaleX(${(step + 1) / STEPS.length})` }} />
        </div>
      </div>

      <fieldset className="min-w-0">
        {key === 'brand' && (
          <>
            <legend className="mb-3 font-display text-xl font-semibold tracking-display">{t('tradeIn.brandQ')}</legend>
            <label htmlFor={`${uid}-step-input`} className="sr-only">{t('tradeIn.brandQ')}</label>
            <select id={`${uid}-step-input`} className="field" value={v.brand} onChange={e => set('brand', e.target.value)} aria-describedby={`${uid}-err`}>
              <option value="">{t('tradeIn.brandPlaceholder')}</option>
              {brandOptions.map(b => <option key={b} value={b}>{b}</option>)}
              <option value={OTHER}>{t('tradeIn.other')}</option>
            </select>
            {v.brand === OTHER && (
              <input className="field mt-3" aria-label={t('tradeIn.other')} value={v.otherBrand} onChange={e => set('otherBrand', e.target.value)} />
            )}
          </>
        )}
        {key === 'model' && (
          <>
            <legend className="mb-3 font-display text-xl font-semibold tracking-display">{t('tradeIn.modelQ')}</legend>
            <label htmlFor={`${uid}-step-input`} className="sr-only">{t('tradeIn.modelQ')}</label>
            <input id={`${uid}-step-input`} className="field" list={`${uid}-models`} placeholder={t('tradeIn.modelPlaceholder')}
              value={v.model} onChange={e => set('model', e.target.value)} autoComplete="off" aria-describedby={`${uid}-err`} />
            <datalist id={`${uid}-models`}>{modelSuggestions.map(m => <option key={m} value={m} />)}</datalist>
          </>
        )}
        {key === 'year' && (
          <>
            <legend className="mb-3 font-display text-xl font-semibold tracking-display">{t('tradeIn.yearQ')}</legend>
            <label htmlFor={`${uid}-step-input`} className="sr-only">{t('tradeIn.yearQ')}</label>
            <input id={`${uid}-step-input`} className="field" type="number" inputMode="numeric" min={1990} max={currentYear}
              value={v.year} onChange={e => set('year', e.target.value)} aria-describedby={`${uid}-err`} />
          </>
        )}
        {key === 'km' && (
          <>
            <legend className="mb-3 font-display text-xl font-semibold tracking-display">{t('tradeIn.kmQ')}</legend>
            <label htmlFor={`${uid}-step-input`} className="sr-only">{t('tradeIn.kmQ')}</label>
            <input id={`${uid}-step-input`} className="field" type="number" inputMode="numeric" min={0} max={999999} step={1000}
              value={v.km} onChange={e => set('km', e.target.value)} aria-describedby={`${uid}-err`} />
          </>
        )}
        {key === 'fuel' && (
          <>
            <legend className="mb-3 font-display text-xl font-semibold tracking-display">{t('tradeIn.fuelQ')}</legend>
            <div className="grid grid-cols-2 gap-2 tablet:grid-cols-3">
              {FUELS.map((f, i) => (
                <label key={f} className={radioCls}>
                  <input id={i === 0 ? `${uid}-step-input` : undefined} type="radio" name={`${uid}-fuel`} value={f} checked={v.fuel === f} onChange={() => set('fuel', f)} className="sr-only" />
                  <span>{enumLabel('fuel', f)}</span>
                </label>
              ))}
            </div>
          </>
        )}
        {key === 'condition' && (
          <>
            <legend className="mb-3 font-display text-xl font-semibold tracking-display">{t('tradeIn.conditionQ')}</legend>
            <div className="flex flex-col gap-2">
              {['excellent', 'good', 'fair'].map((c, i) => (
                <label key={c} className={radioCls}>
                  <input id={i === 0 ? `${uid}-step-input` : undefined} type="radio" name={`${uid}-cond`} value={c} checked={v.condition === c} onChange={() => set('condition', c)} className="sr-only" />
                  <span className="flex flex-col">
                    <span className="font-medium">{enumLabel('condition', c)}</span>
                    <span className="text-sm text-muted">{t(`tradeIn.${c}Hint`)}</span>
                  </span>
                </label>
              ))}
            </div>
          </>
        )}
        {key === 'phone' && (
          <>
            {estimate && <EstimateBox estimate={estimate} i18n={i18n} />}
            <legend className="mb-3 mt-5 font-display text-xl font-semibold tracking-display">{t('tradeIn.phoneQ')}</legend>
            <label htmlFor={`${uid}-step-input`} className="sr-only">{t('lead.phone')}</label>
            <input id={`${uid}-step-input`} className="field" type="tel" inputMode="tel" autoComplete="tel" placeholder={t('lead.phoneHint')}
              value={v.phone} onChange={e => set('phone', e.target.value)} aria-describedby={`${uid}-err`} />
          </>
        )}
      </fieldset>

      <p id={`${uid}-err`} className="field-error -mt-2" role="alert" aria-live="assertive">{error || (mutation.isError ? t('lead.error') : '')}</p>

      <div className="flex items-center justify-between gap-3">
        <Button variant="secondary" onClick={back} disabled={step === 0} className={step === 0 ? 'invisible' : ''}>{t('common.back')}</Button>
        <Button type="submit" arrow disabled={mutation.isPending}>
          {key === 'phone' ? (mutation.isPending ? t('lead.sending') : t('tradeIn.submit')) : t('common.next')}
        </Button>
      </div>
    </form>
  );
}

function EstimateBox({ estimate, i18n }) {
  const { t, fmtPrice } = i18n;
  return (
    <div className="w-full rounded-card border border-border bg-bg p-5">
      <p className="font-mono text-xs uppercase tracking-eyebrow text-muted">{t('tradeIn.estimateTitle')}</p>
      <p className="mt-1 font-display text-3xl font-semibold tracking-display">{fmtPrice(estimate.min)} – {fmtPrice(estimate.max)}</p>
      <p className="mt-2 text-sm text-muted">{t('tradeIn.estimateLabel')}</p>
    </div>
  );
}

export function TradeInDialog({ open, onClose }) {
  const { t } = useI18n();
  return (
    <Dialog open={open} onClose={onClose} title={t('tradeIn.title')} variant="sheet">
      <p className="mb-5 text-sm text-muted">{t('tradeIn.intro')}</p>
      <TradeIn />
    </Dialog>
  );
}
