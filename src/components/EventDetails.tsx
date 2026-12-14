import { useEffect } from 'react';
import type { CSSProperties } from 'react';
import type { CarEvent } from '../types';
import { TYPE_COLORS, TYPE_LABELS } from '../types';
import { formatRange } from '../lib/date';
import { entryOf, entryPriceRows } from '../lib/entry';
import { AudienceBadge, DateStatusBadge, EntryBadge } from './EntryBadge';

interface Props {
  event: CarEvent;
  onClose: () => void;
}

/** Strona szczegółów wydarzenia z osobną sekcją „Wstęp”. */
export default function EventDetails({ event, onClose }: Props) {
  const info = entryOf(event);
  const rows = entryPriceRows(info);
  const source = event.source_url ?? event.link;

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="details" role="dialog" aria-modal="true" aria-label={event.name}>
      <button type="button" className="details__backdrop" onClick={onClose} aria-label="Zamknij" />
      <div className="details__panel">
        <div className="details__head">
          <div>
            <span className="tag" style={{ '--tag-color': TYPE_COLORS[event.type] } as CSSProperties}>
              {TYPE_LABELS[event.type]}
            </span>
            <h2>{event.name}</h2>
          </div>
          <button type="button" className="details__close" onClick={onClose} aria-label="Zamknij">
            ×
          </button>
        </div>

        <div className="details__badges">
          <EntryBadge event={event} />
          <AudienceBadge event={event} />
          <DateStatusBadge event={event} />
          {event.status === 'reported' ? <span className="tag tag--reported">do sprawdzenia</span> : null}
        </div>

        <dl className="details__meta">
          <div>
            <dt>Termin</dt>
            <dd>
              {formatRange(event.start, event.end)}
              {event.time ? `, godz. ${event.time}` : ''}
            </dd>
          </div>
          <div>
            <dt>Miejsce</dt>
            <dd>
              {event.venue}, {event.city}
            </dd>
          </div>
        </dl>

        <section className="details__entry" aria-label="Wstęp">
          <h3>Wstęp</h3>
          <div className="details__entry-head">
            <EntryBadge event={event} />
            <span className="details__entry-type">
              {info.audience === 'open'
                ? 'otwarte dla publiczności'
                : info.audience === 'participants'
                  ? 'tylko zgłoszone auta'
                  : ''}
            </span>
          </div>

          {rows.length > 0 ? (
            <ul className="details__prices">
              {rows.map((row) => (
                <li key={row}>{row}</li>
              ))}
            </ul>
          ) : null}

          {info.type === 'unknown' ? (
            <p className="details__note">
              Brak potwierdzonej informacji o wstępie. Sprawdź u organizatora — nie zgadujemy ceny.
            </p>
          ) : null}

          {info.priceEdition ? (
            <p className="details__note">Ceny na podstawie edycji {info.priceEdition}.</p>
          ) : null}

          {info.type === 'paid' && info.ticketUrl ? (
            <a className="details__ticket" href={info.ticketUrl} target="_blank" rel="noreferrer">
              Kup bilet ↗
            </a>
          ) : null}

          {info.source ? (
            <p className="details__source">
              Informacja o wstępie:{' '}
              <a href={info.source} target="_blank" rel="noreferrer">
                źródło ↗
              </a>
            </p>
          ) : null}
        </section>

        {source ? (
          <a className="details__link" href={source} target="_blank" rel="noreferrer">
            Strona wydarzenia ↗
          </a>
        ) : null}
      </div>
    </div>
  );
}
