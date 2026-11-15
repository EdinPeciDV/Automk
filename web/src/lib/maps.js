import { CONFIG } from '../config.js';

/** "Get directions": CONFIG.contact.mapsUrl, else a Google Maps URL from the coordinates; '' when neither is set. */
export function mapsUrl() {
  const c = CONFIG.contact;
  if (c.mapsUrl) return c.mapsUrl;
  if (c.coordinates && c.coordinates.lat != null && c.coordinates.lng != null) {
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${c.coordinates.lat},${c.coordinates.lng}`)}`;
  }
  return '';
}
