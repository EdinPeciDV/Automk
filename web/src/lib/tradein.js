/**
 * Indicative trade-in range (PART 15), computed client-side:
 *   base  = baseValues[segment]
 *   age   = currentYear − year
 *   value = age === 0 ? base : base × 0.85 × 0.90^(age − 1)
 *   value −= 0.05 × max(0, km − 15000 × max(age, 1))
 *   value ×= condition (1.0 / 0.9 / 0.78)
 *   value  = max(value, minValue)
 *   min = round(value × 0.92 / 100) × 100, max = round(value × 1.08 / 100) × 100
 */
export const CONDITION_FACTORS = { excellent: 1, good: 0.9, fair: 0.78 };

export function segmentFor(brand, segments) {
  return (segments && segments[brand]) || 'economy';
}

export function tradeInEstimate({ segment, year, km, condition }, cfg, currentYear = new Date().getFullYear()) {
  const base = cfg.baseValues[segment] ?? cfg.baseValues.economy;
  const age = Math.max(0, currentYear - Number(year));
  let value = age === 0 ? base : base * 0.85 * Math.pow(0.9, age - 1);
  value -= 0.05 * Math.max(0, Number(km) - 15000 * Math.max(age, 1));
  value *= CONDITION_FACTORS[condition] ?? 1;
  value = Math.max(value, cfg.minValue);
  return {
    value,
    min: Math.round((value * 0.92) / 100) * 100,
    max: Math.round((value * 1.08) / 100) * 100
  };
}
