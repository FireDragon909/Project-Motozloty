import type { CSSProperties } from 'react';
import type { CarEvent } from '../types';
import { TYPE_COLORS, TYPE_LABELS } from '../types';
import { formatRange, isOngoing, isPast, toDate } from '../lib/date';

interface Props {
  event: CarEvent;
  active: boolean;
  onSelect: (event: CarEvent) => void;
}

export default function EventCard({ event, active, onSelect }: Props) {
  const start = toDate(event.start);
  const past = isPast(event);
  const ongoing = isOngoing(event);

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
      </div>

      <div className="card__body">
        <div className="card__tags">
          <span
            className="tag"
            style={{ '--tag-color': TYPE_COLORS[event.type] } as CSSProperties}
          >
            {TYPE_LABELS[event.type]}
          </span>
          {ongoing ? <span className="tag tag--live">trwa</span> : null}
          {past ? <span className="tag tag--past">minione</span> : null}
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
        <div className="card__bottom">
          {event.price ? <span className="card__price">{event.price}</span> : <span />}
          {event.link ? (
            <a
              className="card__link"
              href={event.link}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
            >
              Szczegóły ↗
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
