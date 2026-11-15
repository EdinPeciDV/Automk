import DualRange from './DualRange.jsx';
import { BODY_TYPES, FUELS, TRANSMISSIONS } from '../../lib/normalize.js';
import { numParam, flag } from '../../lib/filters.js';
import { useI18n } from '../../i18n/I18nProvider.jsx';

const roundDown = (v, s) => Math.floor(v / s) * s;
const roundUp = (v, s) => Math.ceil(v / s) * s;

function ChipGroup({ legend, keys, counts, selected, onToggle, label }) {
  const { fmtNumber } = useI18n();
  return (
    <fieldset>
      <legend className="text-sm text-text/85">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {keys.map(k => {
          const count = counts[k] || 0;
          const active = selected.includes(k);
          if (!count && !active) {
            return (
              <button key={k} type="button" aria-pressed="false" disabled className="chip chip-dim cursor-not-allowed">
                <span>{label(k)}</span>
                <span className="font-mono text-xs text-muted">0</span>
              </button>
            );
          }
          return (
            <button key={k} type="button" aria-pressed={active} onClick={() => onToggle(k)} className={`chip ${!count ? 'chip-dim' : ''}`}>
              <span>{label(k)}</span>
              <span className={`font-mono text-xs ${active ? 'text-bg/70' : 'text-muted'}`}>{fmtNumber(count)}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** The filter controls, shared by the desktop sidebar, the tablet drawer and the phone sheet. */
export default function FiltersPanel({ filters, facets, update, updateLive, toggleInList, listOf }) {
  const { t, enumLabel, fmtPrice, fmtKm } = useI18n();
  const r = facets.ranges;

  const priceBounds = r.price ? [roundDown(r.price[0], 1000), roundUp(r.price[1], 1000)] : null;
  const yearBounds = r.year ? [r.year[0], r.year[1]] : null;
  const kmBounds = r.km ? [roundDown(r.km[0], 1000), roundUp(r.km[1], 1000)] : null;

  const toggle = (key, checked) => update({ [key]: checked ? '1' : '' });

  return (
    <div className="flex flex-col gap-7">
      {priceBounds && priceBounds[1] > priceBounds[0] && (
        <div>
          <DualRange
            label={t('vehicles.price')}
            minLabel={t('vehicles.priceMin')}
            maxLabel={t('vehicles.priceMax')}
            bounds={priceBounds}
            step={1000}
            value={[numParam(filters.minPrice), numParam(filters.maxPrice)]}
            format={fmtPrice}
            onChange={([a, b]) => updateLive({ minPrice: a ?? '', maxPrice: b ?? '' })}
          />
          <div className="mt-2 flex flex-col">
            <label className="flex min-h-tap cursor-pointer items-center justify-between gap-3 text-sm text-text/85">
              <span>{t('vehicles.onlyWithPrice')} <span className="font-mono text-xs text-muted">({facets.withPrice})</span></span>
              <input type="checkbox" role="switch" className="h-5 w-5 accent-white" checked={flag(filters.withPrice)} onChange={e => toggle('withPrice', e.target.checked)} />
            </label>
            <label className="flex min-h-tap cursor-pointer items-center justify-between gap-3 text-sm text-text/85">
              <span>{t('vehicles.onlyOffers')} <span className="font-mono text-xs text-muted">({facets.offer})</span></span>
              <input type="checkbox" role="switch" className="h-5 w-5 accent-white" checked={flag(filters.offer)} onChange={e => toggle('offer', e.target.checked)} />
            </label>
          </div>
        </div>
      )}

      {yearBounds && yearBounds[1] > yearBounds[0] && (
        <DualRange
          label={t('vehicles.year')}
          minLabel={t('vehicles.yearFrom')}
          maxLabel={t('vehicles.yearTo')}
          bounds={yearBounds}
          step={1}
          value={[numParam(filters.yearFrom), numParam(filters.yearTo)]}
          format={v => String(v)}
          onChange={([a, b]) => updateLive({ yearFrom: a ?? '', yearTo: b ?? '' })}
        />
      )}

      {kmBounds && kmBounds[1] > kmBounds[0] && (
        <DualRange
          label={t('vehicles.mileage')}
          minLabel={t('vehicles.kmMin')}
          maxLabel={t('vehicles.kmMax')}
          bounds={kmBounds}
          step={1000}
          value={[numParam(filters.minKm), numParam(filters.maxKm)]}
          format={fmtKm}
          onChange={([a, b]) => updateLive({ minKm: a ?? '', maxKm: b ?? '' })}
        />
      )}

      <ChipGroup legend={t('vehicles.fuel')} keys={FUELS} counts={facets.fuel} selected={listOf('fuel')}
        onToggle={k => toggleInList('fuel', k)} label={k => enumLabel('fuel', k)} />
      <ChipGroup legend={t('vehicles.body')} keys={BODY_TYPES} counts={facets.bodyType} selected={listOf('bodyType')}
        onToggle={k => toggleInList('bodyType', k)} label={k => enumLabel('bodyType', k)} />
      <ChipGroup legend={t('vehicles.transmission')} keys={TRANSMISSIONS} counts={facets.transmission} selected={listOf('transmission')}
        onToggle={k => toggleInList('transmission', k)} label={k => enumLabel('transmission', k)} />
    </div>
  );
}
