import type { CSSProperties } from 'react';
import type { CarEvent } from '../types';
import { TYPE_COLORS, TYPE_LABELS } from '../types';
import { formatRange, isOngoing, isPast, toDate } from '../lib/date';
import { entryOf } from '../lib/entry';
import { AudienceBadge, DateStatusBadge, EntryBadge } from './EntryBadge';

interface Props {
  event: CarEvent;
  active: boolean;
  onSelect: (event: CarEvent) => void;
  onDetails: (event: CarEvent) => void;
}

export default function EventCard({ event, active, onSelect, onDetails }: Props) {
  const start = toDate(event.start);
  const past = isPast(event);
  const ongoing = isOngoing(event);
  const entry = entryOf(event);

  return (
    <article
      className={`card${active ? ' card--active' : ''}${past ? ' card--past' : ''}`}
      onClick={() => onSelect(event)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(event);
        }
      }}
      role="button"
      tabIndex={0}
      aria-pressed={active}
    >
      <div className="card__date" style={{ borderColor: TYPE_COLORS[event.type] }}>
        <span className="card__day">{start.getDate()}</span>
        <span className="card__month">
          {start.toLocaleDateString('pl-PL', { month: 'short' }).replace('.', '')}
        </span>
        <span className="card__year">{start.getFullYear()}</span>
        <EntryBadge event={event} size="compact" />
      </div>

      <div className="card__body">
        <div className="card__tags">
          <span
            className="tag"
            style={{ '--tag-color': TYPE_COLORS[event.type] } as CSSProperties}
          >
            {TYPE_LABELS[event.type]}
          </span>
          <EntryBadge event={event} />
          <AudienceBadge event={event} />
          {ongoing ? <span className="tag tag--live">trwa</span> : null}
          {past ? <span className="tag tag--past">zakończone</span> : null}
          <DateStatusBadge event={event} />
          {event.status === 'reported' ? (
            <span className="tag tag--reported" title="Data z kalendarza zbiorczego">
              do sprawdzenia
            </span>
          ) : null}
          {event.auto ? <span className="tag tag--auto">auto</span> : null}
        </div>

        <h3 className="card__name">{event.name}</h3>
        <p className="card__meta">
          {formatRange(event.start, event.end)}
          {event.time ? `, godz. ${event.time}` : ''}
        </p>
        <p className="card__meta">
          {event.city} · {event.venue}
        </p>
        <p className="card__meta card__entry-note">
          {entry.type === 'unknown' ? 'Wstęp: brak danych — sprawdź u organizatora' : entry.note}
        </p>
        <div className="card__bottom">
          {event.price ? (
            <span className="card__price">{event.price}</span>
          ) : entry.type === 'paid' && entry.price ? (
            <span className="card__price">Bilety {entry.price}</span>
          ) : (
            <span />
          )}
          <span className="card__actions">
            {entry.type === 'paid' && entry.ticketUrl ? (
              <a
                className="card__ticket"
                href={entry.ticketUrl}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
              >
                Kup bilet
              </a>
            ) : null}
            <button
              type="button"
              className="card__link card__link--button"
              onClick={(e) => {
                e.stopPropagation();
                onDetails(event);
              }}
            >
              Więcej
            </button>
            {event.link ? (
              <a
                className="card__link"
                href={event.link}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
              >
                Źródło ↗
              </a>
            ) : null}
          </span>
        </div>
      </div>
    </article>
  );
}
