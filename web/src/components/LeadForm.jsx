import { useId, useState } from 'react';
import Button from './Button.jsx';
import Dialog from './Dialog.jsx';
import Icon from './Icon.jsx';
import { useCreateLead } from '../api/hooks.js';
import { normalizePhone } from '../lib/phone.js';
import { waLink } from '../lib/whatsapp.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

const todayIso = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

/**
 * Short lead form: name + phone (+ optional wish / date / car / notes / WhatsApp opt-in).
 * Validates with aria-live errors, posts through useCreateLead (never retried),
 * then shows an inline success state.
 *
 * @param {'card'|'detail'|'search'|'notify'|'contact'} source
 */
export function LeadForm({
  source, car = null, cars = null, withWish = false, withDate = false, withNotes = false,
  withWhatsapp = false, submitLabel, extra = {}, waMessage, onDone
}) {
  const { t, lang } = useI18n();
  const uid = useId();
  const mutation = useCreateLead();
  const [values, setValues] = useState({ name: '', phone: '', wish: '', date: '', notes: '', carId: car ? car.id : '', whatsapp: true });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);

  const set = (k, v) => setValues(prev => ({ ...prev, [k]: v }));

  const submit = e => {
    e.preventDefault();
    if (mutation.isPending) return;
    const errs = {};
    if (!values.name.trim()) errs.name = t('lead.errName');
    const phone = normalizePhone(values.phone);
    if (!phone) errs.phone = t('lead.errPhone');
    if (withWish && !values.wish.trim()) errs.wish = t('lead.errWish');
    if (withDate && values.date && values.date < todayIso()) errs.date = t('lead.errDate');
    setErrors(errs);
    if (Object.keys(errs).length) {
      const firstKey = ['name', 'phone', 'wish', 'date'].find(k => errs[k]);
      const el = document.getElementById(`${uid}-${firstKey}`);
      if (el) el.focus();
      return;
    }
    const chosen = car || (cars && values.carId ? cars.find(c => c.id === values.carId) : null);
    const lead = {
      source,
      lang,
      name: values.name.trim(),
      phone,
      carId: chosen ? chosen.id : undefined,
      preferredCar: chosen ? `${chosen.brand} ${chosen.model} ${chosen.year || ''}`.trim() : undefined,
      date: withDate && values.date ? values.date : undefined,
      notes: [withWish ? values.wish.trim() : '', withNotes ? values.notes.trim() : ''].filter(Boolean).join('\n\n') || undefined,
      whatsapp: withWhatsapp ? values.whatsapp : undefined,
      ...extra
    };
    mutation.mutate(lead, {
      onSuccess: () => {
        setDone(true);
        if (onDone) onDone();
      }
    });
  };

  if (done) {
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-card border border-border bg-surface-2 p-5">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-text text-bg"><Icon name="check" size={20} /></span>
        <p className="text-text">{t('lead.success')}</p>
        {waMessage && (
          <Button href={waLink(typeof waMessage === 'function' ? waMessage(values) : waMessage)} target="_blank" rel="noopener noreferrer" variant="whatsapp" icon="whatsapp">
            {t('tradeIn.whatsappFollow')}
          </Button>
        )}
      </div>
    );
  }

  const field = (key, label, input) => (
    <div>
      <label htmlFor={`${uid}-${key}`} className="field-label">{label}</label>
      {input}
      <p id={`${uid}-${key}-err`} className="field-error" aria-live="polite">{errors[key] || ''}</p>
    </div>
  );
  const aria = key => ({
    id: `${uid}-${key}`,
    'aria-invalid': errors[key] ? 'true' : undefined,
    'aria-describedby': `${uid}-${key}-err`
  });

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3">
      {withWish && field('wish', t('lead.wish'),
        <textarea {...aria('wish')} className="field" rows={3} placeholder={t('lead.wishPlaceholder')} value={values.wish} onChange={e => set('wish', e.target.value)} />)}
      {field('name', t('lead.name'),
        <input {...aria('name')} className="field" autoComplete="name" value={values.name} onChange={e => set('name', e.target.value)} />)}
      {field('phone', t('lead.phone'),
        <input {...aria('phone')} className="field" type="tel" inputMode="tel" autoComplete="tel" placeholder={t('lead.phoneHint')} value={values.phone} onChange={e => set('phone', e.target.value)} />)}
      {cars && cars.length > 0 && field('carId', t('lead.car'),
        <select {...aria('carId')} className="field" value={values.carId} onChange={e => set('carId', e.target.value)}>
          <option value="">{t('lead.anyCar')}</option>
          {cars.map(c => <option key={c.id} value={c.id}>{`${c.brand} ${c.model}${c.year ? ' · ' + c.year : ''}`}</option>)}
        </select>)}
      {withDate && field('date', t('lead.date'),
        <input {...aria('date')} className="field" type="date" min={todayIso()} value={values.date} onChange={e => set('date', e.target.value)} />)}
      {withNotes && field('notes', t('lead.notes'),
        <textarea {...aria('notes')} className="field" rows={3} value={values.notes} onChange={e => set('notes', e.target.value)} />)}
      {withWhatsapp && (
        <label className="flex min-h-tap cursor-pointer items-center gap-3 text-sm text-text/85">
          <input type="checkbox" className="h-5 w-5 accent-white" checked={values.whatsapp} onChange={e => set('whatsapp', e.target.checked)} />
          {t('lead.whatsappOptIn')}
        </label>
      )}
      <p className="field-error" role="alert" aria-live="assertive">{mutation.isError ? t('lead.error') : ''}</p>
      <Button type="submit" disabled={mutation.isPending} arrow={!mutation.isPending} className="w-full tablet:w-auto tablet:self-start">
        {mutation.isPending ? t('lead.sending') : (submitLabel || t('lead.submit'))}
      </Button>
    </form>
  );
}

/** A LeadForm inside a dialog/sheet. */
export function LeadDialog({ open, onClose, title, intro, ...formProps }) {
  return (
    <Dialog open={open} onClose={onClose} title={title} variant="sheet">
      {intro && <p className="mb-4 text-sm text-muted">{intro}</p>}
      <LeadForm {...formProps} />
    </Dialog>
  );
}
