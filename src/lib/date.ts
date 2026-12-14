import type { CarEvent } from '../types';

export const MONTHS_PL = [
  'styczeń',
  'luty',
  'marzec',
  'kwiecień',
  'maj',
  'czerwiec',
  'lipiec',
  'sierpień',
  'wrzesień',
  'październik',
  'listopad',
  'grudzień',
];

export const MONTHS_SHORT_PL = [
  'sty',
  'lut',
  'mar',
  'kwi',
  'maj',
  'cze',
  'lip',
  'sie',
  'wrz',
  'paź',
  'lis',
  'gru',
];

export const WEEKDAYS_PL = ['pn', 'wt', 'śr', 'cz', 'pt', 'so', 'nd'];

export function toDate(value: string) {
  return new Date(`${value}T12:00:00`);
}

export function todayISO() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function formatDate(value: string) {
  return toDate(value).toLocaleDateString('pl-PL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatRange(start: string, end?: string) {
  if (!end || end === start) return formatDate(start);
  const a = toDate(start);
  const b = toDate(end);
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
    return `${a.getDate()}–${b.getDate()} ${MONTHS_PL[b.getMonth()]} ${b.getFullYear()}`;
  }
  return `${formatDate(start)} – ${formatDate(end)}`;
}

/** Wydarzenie jest minione, gdy jego ostatni dzień jest przed dziś. */
export function isPast(event: CarEvent, today = todayISO()) {
  return (event.end ?? event.start) < today;
}

export function isOngoing(event: CarEvent, today = todayISO()) {
  return event.start <= today && (event.end ?? event.start) >= today;
}

export function dayKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Lista dni (YYYY-MM-DD) zajmowanych przez wydarzenie. */
export function eventDays(event: CarEvent) {
  const days: string[] = [];
  const start = toDate(event.start);
  const end = toDate(event.end ?? event.start);
  const cursor = new Date(start);
  let guard = 0;
  while (cursor <= end && guard < 400) {
    days.push(dayKey(cursor));
    cursor.setDate(cursor.getDate() + 1);
    guard += 1;
  }
  return days;
}
