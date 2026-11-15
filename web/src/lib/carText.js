/**
 * Display helpers for cars (need the i18n object from useI18n()).
 */

export const carTitle = car => `${car.brand} ${car.model}`.trim();
export const carTitleYear = car => [car.brand, car.model, car.year].filter(Boolean).join(' ');

/** "{year} · {km} · {fuel} · {hp} PS" (missing parts dropped) */
export function specParts(car, i18n) {
  const parts = [];
  if (car.year) parts.push(String(car.year));
  if (car.km != null) parts.push(i18n.fmtKm(car.km));
  if (car.fuel) parts.push(i18n.enumLabel('fuel', car.fuel));
  if (car.hp) parts.push(i18n.t('common.ps', { hp: car.hp }));
  return parts;
}

/** Short price text: the effective price, or "Ask for price". */
export function priceText(car, i18n, { upper = false } = {}) {
  if (car.effectivePrice == null) return upper ? i18n.t('common.askForPriceUpper') : i18n.t('common.askForPrice');
  return i18n.fmtPrice(car.effectivePrice);
}

/** Badges over the photo, at most 2, by priority: RESERVED / Arriving → OFFER → NEW. */
export function carBadges(car, i18n, { newLabel = 'card.badgeNew' } = {}) {
  const out = [];
  if (car.status === 'sold') out.push({ key: 'sold', text: i18n.t('card.badgeSold'), tone: 'light' });
  else if (car.status === 'reserved') out.push({ key: 'reserved', text: i18n.t('card.badgeReserved'), tone: 'light' });
  else if (car.status === 'arriving') {
    const month = i18n.fmtMonth(car.arrivalDate);
    out.push({ key: 'arriving', text: month ? i18n.t('card.badgeArriving', { month }) : i18n.t('card.badgeArrivingSoon'), tone: 'light' });
  }
  if (car.status !== 'sold') {
    if (car.hasActiveOffer) out.push({ key: 'offer', text: i18n.t('card.badgeOffer'), tone: 'accent' });
    if (car.isNew) out.push({ key: 'new', text: i18n.t(newLabel), tone: 'accent' });
  }
  return out.slice(0, 2);
}

/** Brand logo URL: /brands/{slug}.svg, unless the brand logo is an absolute http(s) URL. */
export function brandLogoUrl(slug, logo) {
  if (typeof logo === 'string' && /^https?:\/\//i.test(logo)) return logo;
  return `/brands/${slug}.svg`;
}
