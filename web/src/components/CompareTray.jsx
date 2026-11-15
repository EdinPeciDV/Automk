import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Dialog from './Dialog.jsx';
import Icon from './Icon.jsx';
import Button from './Button.jsx';
import BrandMark from './BrandMark.jsx';
import { useCars } from '../api/hooks.js';
import { compareStore, useCompareIds } from '../lib/collections.js';
import { carTitle, priceText } from '../lib/carText.js';
import { useI18n } from '../i18n/I18nProvider.jsx';

/**
 * Sticky compare tray (max 3 cars, automk.compare) + side-by-side table.
 * On phone it sits above the bottom nav; both clear the safe area.
 * Ids that no longer resolve (sold or deleted) are skipped.
 */
export default function CompareTray() {
  const i18n = useI18n();
  const { t, plural } = i18n;
  const ids = useCompareIds();
  const { data: cars } = useCars();
  const [open, setOpen] = useState(false);
  const btnRef = useRef(null);

  const selected = useMemo(
    () => (cars ? ids.map(id => cars.find(c => c.id === id)).filter(Boolean) : []),
    [cars, ids]
  );

  if (!selected.length) return null;

  return (
    <>
      <div className="compare-tray fixed inset-x-3 bottom-[calc(84px+env(safe-area-inset-bottom))] z-floating mx-auto max-w-[560px] tablet:bottom-6 tablet:left-1/2 tablet:right-auto tablet:w-[520px] tablet:-translate-x-1/2">
        <div className="flex items-center gap-3 rounded-pill border border-border-strong bg-[#141416]/95 p-2 pl-3 shadow-[0_14px_40px_rgba(0,0,0,.55)] backdrop-blur-xl">
          <ul className="flex -space-x-2" aria-hidden="true">
            {selected.map(c => (
              <li key={c.id} className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-[#141416] bg-surface-2 text-text">
                {c.images[0]
                  ? <img src={c.images[0]} alt="" className="h-full w-full object-cover" loading="lazy" decoding="async" />
                  : <BrandMark slug={c.brandSlug} className="h-4 w-4" />}
              </li>
            ))}
          </ul>
          <p className="min-w-0 flex-1 truncate text-sm text-text/85" aria-live="polite">{plural('compare.tray', selected.length)}</p>
          <button
            type="button"
            onClick={() => compareStore.clear()}
            className="min-h-tap rounded-pill px-3 text-sm text-muted hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text"
          >
            {t('compare.clear')}
          </button>
          <Button ref={btnRef} className="!min-h-[44px] !px-5" onClick={() => setOpen(true)} icon="compare">
            {t('compare.open')}
          </Button>
        </div>
      </div>

      <Dialog open={open} onClose={() => setOpen(false)} title={t('compare.title')} variant="sheet" wide>
        {selected.length < 2 && <p className="mb-4 text-sm text-muted">{t('compare.needTwo')}</p>}
        <CompareTable cars={selected} i18n={i18n} onNavigate={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

function CompareTable({ cars, i18n, onNavigate }) {
  const { t, enumLabel, fmtKm } = i18n;
  const dash = t('common.dash');
  const rows = [
    ['detail.priceLabel', c => priceText(c, i18n)],
    ['detail.year', c => c.year ?? dash],
    ['detail.km', c => (c.km != null ? fmtKm(c.km) : dash)],
    ['detail.engine', c => c.engine || dash],
    ['detail.power', c => (c.hp ? t('common.ps', { hp: c.hp }) : dash)],
    ['detail.fuel', c => (c.fuel ? enumLabel('fuel', c.fuel) : dash)],
    ['detail.transmission', c => (c.transmission ? enumLabel('transmission', c.transmission) : dash)],
    ['detail.body', c => (c.bodyType ? enumLabel('bodyType', c.bodyType) : dash)],
    ['detail.drivetrain', c => (c.drivetrain ? enumLabel('drivetrain', c.drivetrain) : dash)],
    ['detail.colour', c => c.colour || dash],
    ['detail.code', c => c.code || dash]
  ];
  return (
    <div className="-mx-1 overflow-x-auto">
      <table className="w-full min-w-[480px] border-collapse text-sm">
        <caption className="sr-only">{t('compare.title')}</caption>
        <thead>
          <tr>
            <th scope="col" className="w-[28%] p-2 text-left align-bottom font-mono text-[11px] font-normal uppercase tracking-eyebrow text-muted">{t('compare.feature')}</th>
            {cars.map(c => (
              <th key={c.id} scope="col" className="p-2 text-left align-top font-normal">
                <Link to={`/vetura/${encodeURIComponent(c.id)}`} onClick={onNavigate} className="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text">
                  <span className="block aspect-[4/3] overflow-hidden rounded-xl bg-surface-2">
                    {c.images[0]
                      ? <img src={c.images[0]} alt="" className="h-full w-full object-cover" loading="lazy" decoding="async" />
                      : <span className="flex h-full items-center justify-center text-text/70"><BrandMark slug={c.brandSlug} className="h-8 w-8" /></span>}
                  </span>
                  <span className="mt-2 block font-display text-[15px] font-semibold leading-snug tracking-display text-text">{carTitle(c)}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => compareStore.remove(c.id)}
                  className="mt-1 inline-flex min-h-[40px] items-center gap-1 rounded-pill text-xs text-muted hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text"
                >
                  <Icon name="close" size={14} />
                  <span>{t('compare.remove', { title: carTitle(c) })}</span>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, fn]) => (
            <tr key={label} className="border-t border-border">
              <th scope="row" className="p-2 text-left font-normal text-muted">{t(label)}</th>
              {cars.map(c => (
                <td key={c.id} className="p-2 font-mono text-[13px] text-text">{fn(c)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
