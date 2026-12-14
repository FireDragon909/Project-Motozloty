import { useMemo } from 'react';
import { curatedEvents } from './curated';
import { undatedSeed } from './undated';
import auto from './auto-events.json';
import type { CarEvent, UndatedEvent } from '../types';

interface AutoPayload {
  generatedAt: string | null;
  undatedGeneratedAt?: string | null;
  source: string;
  events: CarEvent[];
  undated?: UndatedEvent[];
}

const automatic = auto as AutoPayload;

/** Nazwa bez roku, cyfr, polskich znaków i krótkich słów — do wykrywania duplikatów. */
function simplify(name: string) {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l')
    .replace(/[^a-z ]+/g, ' ')
    .split(' ')
    .filter((word) => word.length > 2)
    .join(' ')
    .trim();
}

function tokens(name: string) {
  return new Set(simplify(name).split(' ').filter(Boolean));
}

/** Ta sama data i nakładające się nazwy (np. „JAPFEST — Tomaszowo” i
 *  „JapFest 2027 – ODTJ Tomaszowo”) to jedna impreza. */
function isSameEvent(a: CarEvent, b: CarEvent) {
  if (a.start !== b.start) return false;
  const left = tokens(a.name);
  const right = tokens(b.name);
  if (left.size === 0 || right.size === 0) return false;
  let shared = 0;
  for (const word of left) if (right.has(word)) shared += 1;
  const smaller = Math.min(left.size, right.size);
  return shared >= 2 && shared / smaller >= 0.6;
}

/** Ta sama nazwa bez daty — używane, gdy termin nie jest jeszcze znany. */
function sameName(a: string, b: string) {
  const left = tokens(a);
  const right = tokens(b);
  if (left.size === 0 || right.size === 0) return false;
  let shared = 0;
  for (const word of left) if (right.has(word)) shared += 1;
  const smaller = Math.min(left.size, right.size);
  return shared >= 2 && shared / smaller >= 0.6;
}

/** Każdy wpis ma jawne pole wstępu. Brak danych = „unknown”, nigdy zgadywanie. */
function withEntry(event: CarEvent): CarEvent {
  return {
    ...event,
    entry_type: event.entry_type ?? 'unknown',
    audience: event.audience ?? 'unknown',
    source_url: event.source_url ?? event.link,
  };
}

function merge(manual: CarEvent[], generated: CarEvent[]) {
  const kept = [...manual.map(withEntry)];
  for (const event of generated) {
    if (kept.some((known) => isSameEvent(known, event))) continue;
    kept.push(withEntry(event));
  }
  return kept.sort((a, b) => a.start.localeCompare(b.start));
}

export const events: CarEvent[] = merge(curatedEvents, automatic.events ?? []);

export const undatedEvents: UndatedEvent[] = (() => {
  const all: UndatedEvent[] = undatedSeed.map((item) => ({
    ...item,
    entry_type: item.entry_type ?? 'unknown',
    audience: item.audience ?? 'unknown',
    source_url: item.source_url ?? item.link,
  }));
  for (const item of automatic.undated ?? []) {
    if (all.some((known) => sameName(known.name, item.name))) continue;
    all.push(item);
  }
  // Gdy termin już znamy, wpis znika z listy bez terminu.
  return all
    .filter(
      (item) =>
        !events.some((event) => event.type === item.type && sameName(event.name, item.name)),
    )
    .sort((a, b) => a.name.localeCompare(b.name, 'pl'));
})();

export const lastSync: string | null = automatic.generatedAt;
export const undatedSync: string | null = automatic.undatedGeneratedAt ?? null;
export const syncSource = automatic.source;

/** Pusta tablica zdarzeń w danym dniu — używane przez kalendarz. */
export function useEventsByDay(list: CarEvent[]) {
  return useMemo(() => {
    const map: Record<string, CarEvent[]> = {};
    for (const event of list) {
      const start = new Date(`${event.start}T12:00:00`);
      const end = new Date(`${event.end ?? event.start}T12:00:00`);
      const cursor = new Date(start);
      let guard = 0;
      while (cursor <= end && guard < 400) {
        const month = String(cursor.getMonth() + 1).padStart(2, '0');
        const day = String(cursor.getDate()).padStart(2, '0');
        const k = `${cursor.getFullYear()}-${month}-${day}`;
        (map[k] ??= []).push(event);
        cursor.setDate(cursor.getDate() + 1);
        guard += 1;
      }
    }
    return map;
  }, [list]);
}
