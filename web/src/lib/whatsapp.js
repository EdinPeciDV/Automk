/**
 * Contact links. WhatsApp: https://wa.me/{digits}?text=encodeURIComponent(message).
 * Viber: viber://chat?number=encodeURIComponent('+383…') (the + becomes %2B).
 */
import { CONFIG } from '../config.js';

export const digitsOnly = value => String(value || '').replace(/\D/g, '');

export function waLink(message, number = CONFIG.contact.whatsapp) {
  const base = `https://wa.me/${digitsOnly(number)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function viberLink(number = CONFIG.contact.viber) {
  return `viber://chat?number=${encodeURIComponent(number)}`;
}

export function telLink(number) {
  return `tel:${String(number || '').replace(/[^\d+]/g, '')}`;
}

/** Absolute URL of a site path (for share text and WhatsApp messages). */
export function absoluteUrl(path) {
  return CONFIG.siteUrl + (path.startsWith('/') ? path : '/' + path);
}

/** Message about one car; drops the code part cleanly when the car has no code. */
export function carMessage(t, car, kind = 'car') {
  const url = absoluteUrl(`/vetura/${encodeURIComponent(car.id)}`);
  const title = [car.brand, car.model, car.year].filter(Boolean).join(' ');
  if (kind === 'availability') {
    return car.code ? t('wa.availability', { title, code: car.code, url }) : t('wa.availabilityNoCode', { title, url });
  }
  if (kind === 'notify') return t('wa.notify', { title, url });
  return car.code ? t('wa.car', { title, code: car.code, url }) : t('wa.carNoCode', { title, url });
}
