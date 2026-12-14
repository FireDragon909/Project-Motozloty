import type { Audience, CarEvent, EntryType, UndatedEvent } from '../types';

export type EntryLike = Partial<
  Pick<
    CarEvent,
    | 'entry_type'
    | 'entry_note'
    | 'entry_price'
    | 'price_edition'
    | 'audience'
    | 'entry_source'
    | 'ticket_url'
  >
>;

export interface EntryInfo {
  type: EntryType;
  note?: string;
  price?: string;
  priceEdition?: string;
  audience: Audience;
  source?: string;
  ticketUrl?: string;
}

/** Brak danych to zawsze „unknown” — nigdy nie zgadujemy wstępu. */
export function entryOf(event: EntryLike | CarEvent | UndatedEvent): EntryInfo {
  return {
    type: event.entry_type ?? 'unknown',
    note: event.entry_note,
    price: event.entry_price,
    priceEdition: event.price_edition,
    audience: event.audience ?? 'unknown',
    source: event.entry_source,
    ticketUrl: event.ticket_url,
  };
}

export const ENTRY_LABELS: Record<EntryType, string> = {
  free: 'Wstęp wolny',
  paid: 'Płatne',
  unknown: 'Wstęp: sprawdź',
};

export const ENTRY_ICONS: Record<EntryType, string> = {
  free: '✓',
  paid: 'zł',
  unknown: '?',
};

/** Tekst plakietki: przy płatnych dopisujemy najtańszy znany bilet. */
export function entryBadgeText(info: EntryInfo) {
  if (info.type === 'paid' && info.price) return `Płatne · ${info.price}`;
  return ENTRY_LABELS[info.type];
}

/** Ceny rozbite na progi (ulgowy / normalny / VIP / dzieci). */
export function entryPriceRows(info: EntryInfo) {
  if (!info.note) return [];
  return info.note
    .split('·')
    .map((row) => row.trim())
    .filter(Boolean);
}
