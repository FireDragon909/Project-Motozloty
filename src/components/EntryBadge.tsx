import type { CarEvent, UndatedEvent } from '../types';
import { ENTRY_ICONS, ENTRY_LABELS, entryBadgeText, entryOf } from '../lib/entry';

interface Props {
  event: CarEvent | UndatedEvent;
  /** compact = mniejsza wersja, np. przy dacie na karcie */
  size?: 'normal' | 'compact';
}

/** Plakietka wstępu. Zawsze ma tekst — kolor nigdy nie jest jedyną informacją. */
export function EntryBadge({ event, size = 'normal' }: Props) {
  const info = entryOf(event);
  const label =
    size === 'compact' ? (info.type === 'unknown' ? 'sprawdź' : ENTRY_LABELS[info.type]) : entryBadgeText(info);
  return (
    <span
      className={`entry-badge entry-badge--${info.type}${
        size === 'compact' ? ' entry-badge--compact' : ''
      }`}
      title={info.note ? `${entryBadgeText(info)} — ${info.note}` : entryBadgeText(info)}
    >
      <span className="entry-badge__icon" aria-hidden="true">
        {ENTRY_ICONS[info.type]}
      </span>
      {label}
    </span>
  );
}

/** Druga, mniejsza plakietka dla wydarzeń tylko dla zgłoszonych aut. */
export function AudienceBadge({ event }: { event: CarEvent | UndatedEvent }) {
  const info = entryOf(event);
  if (info.audience !== 'participants') return null;
  return <span className="entry-badge entry-badge--audience">Tylko zgłoszone auta</span>;
}

/** Plakietka „termin do potwierdzenia”. */
export function DateStatusBadge({ event }: { event: CarEvent | UndatedEvent }) {
  if (event.date_status !== 'do potwierdzenia') return null;
  return <span className="entry-badge entry-badge--tbc">termin do potwierdzenia</span>;
}
