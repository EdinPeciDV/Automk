/**
 * Opening hours evaluated in the showroom's timezone (Europe/Belgrade),
 * independent of the visitor's own timezone.
 */
const WEEKDAY = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

const toMinutes = hhmm => {
  const [h, m] = String(hhmm).split(':').map(Number);
  return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
};

/** { day: 0-6, minutes: 0-1439 } in the given IANA timezone. */
export function zonedNow(timeZone, date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(date);
  const get = type => (parts.find(p => p.type === type) || {}).value;
  const hour = Number(get('hour')) % 24;
  return { day: WEEKDAY[get('weekday')] ?? 0, minutes: hour * 60 + Number(get('minute')) };
}

/**
 * @returns {{ open: boolean, next: null | { offset: number, day: number, time: string } }}
 *   offset 0 = later today, 1 = tomorrow, >1 = on `day`
 */
export function openStatus(hours, date = new Date()) {
  const { day, minutes } = zonedNow(hours.timezone, date);
  const today = hours.days[day] || [];
  for (const [start, end] of today) {
    if (minutes >= toMinutes(start) && minutes < toMinutes(end)) return { open: true, next: null };
  }
  for (const [start] of today) {
    if (toMinutes(start) > minutes) return { open: false, next: { offset: 0, day, time: start } };
  }
  for (let offset = 1; offset <= 7; offset++) {
    const d = (day + offset) % 7;
    const slots = hours.days[d] || [];
    if (slots.length) return { open: false, next: { offset, day: d, time: slots[0][0] } };
  }
  return { open: false, next: null };
}

/** Localized badge text: Open now · Closed, opens at 09:00 · …tomorrow at 09:00 · …Monday at 09:00 */
export function statusLabel(status, t, list) {
  if (status.open) return t('contactPage.openNow');
  if (!status.next) return t('contactPage.closed');
  const { offset, day, time } = status.next;
  if (offset === 0) return t('contactPage.closedOpensAt', { time });
  if (offset === 1) return t('contactPage.closedOpensTomorrow', { time });
  return t('contactPage.closedOpensOn', { day: list('date.weekdaysOn')[day], time });
}

/** Rows for display, Monday first: [{ day, label, slots: ['09:00–19:00'] }] */
export function hoursRows(hours, list) {
  const names = list('date.weekdays');
  return [1, 2, 3, 4, 5, 6, 0].map(d => ({
    day: d,
    label: names[d],
    slots: (hours.days[d] || []).map(([s, e]) => `${s}–${e}`)
  }));
}
