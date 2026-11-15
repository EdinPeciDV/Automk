/**
 * Phone validation + normalization (Kosovo or international).
 *   0xx xxx xxx / 0xx-xxx-xxx / xxxxxxxx (8 digits) → +383xxxxxxxx
 *   +383 xx xxx xxx / 00383 xx xxx xxx      → +383xxxxxxxx
 *   +49 151 2345 6789                     → +4915123456789
 * Returns null when the number is not plausible.
 */
export function normalizePhone(input) {
  if (typeof input !== 'string') return null;
  const raw = input.trim();
  if (!raw) return null;
  if (/[^\d\s+().\-/]/.test(raw)) return null;
  let digits = raw.replace(/[^\d+]/g, '');
  if (digits.startsWith('00')) digits = '+' + digits.slice(2);
  if (digits.startsWith('+')) {
    const rest = digits.slice(1).replace(/\+/g, '');
    if (rest.startsWith('383')) {
      const local = rest.slice(3).replace(/^0/, '');
      return /^\d{8}$/.test(local) ? '+383' + local : null;
    }
    return /^[1-9]\d{7,14}$/.test(rest) ? '+' + rest : null;
  }
  digits = digits.replace(/\+/g, '');
  /* Kosovo national format: 0 + 8 digits (mobile 04x / landline 0xx) */
  if (/^0\d{8}$/.test(digits)) return '+383' + digits.slice(1);
  if (/^[1-9]\d{7}$/.test(digits)) return '+383' + digits;
  return null;
}
