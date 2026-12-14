import { useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import Calendar, { dayLabel } from './components/Calendar';
import EventCard from './components/EventCard';
import EventDetails from './components/EventDetails';
import EventMap from './components/EventMap';
import { EntryBadge, AudienceBadge, DateStatusBadge } from './components/EntryBadge';
import { events, lastSync, syncSource, undatedEvents, undatedSync, useEventsByDay } from './data';
import { eventDays, formatRange, isPast, todayISO } from './lib/date';
import { entryOf, ENTRY_ICONS, ENTRY_LABELS } from './lib/entry';
import type { CarEvent, EntryType, EventType } from './types';
import { TYPE_COLORS, TYPE_LABELS } from './types';

const typeOrder: EventType[] = [
  'zlot',
  'jdm',
  'klasyk',
  'vag',
  'bmw',
  'amerykan',
  'tuning',
  'stance',
  'drift',
  'wyscig',
  'trackday',
  'rajd',
  'motocykle',
  'targi',
  'kluby',
  'wystawa',
];

type Period = 'upcoming' | 'all' | 'past';

const periodLabels: Record<Period, string> = {
  upcoming: 'Nadchodzące',
  all: 'Wszystkie',
  past: 'Archiwum',
};

type EntryFilter = EntryType | 'all';

const entryLabels: Record<EntryFilter, string> = {
  all: 'Wszystkie',
  free: 'Darmowe',
  paid: 'Płatne',
  unknown: 'Sprawdź',
};

function plural(count: number, one: string, few: string, many: string) {
  if (count === 1) return one;
  const last = count % 10;
  const lastTwo = count % 100;
  if (last >= 2 && last <= 4 && !(lastTwo >= 12 && lastTwo <= 14)) return few;
  return many;
}

function syncLabel(value: string | null) {
  if (!value) return 'pierwsze pobranie w toku';
  return new Date(value).toLocaleDateString('pl-PL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function App() {
  const now = new Date();
  const today = todayISO();

  const [query, setQuery] = useState('');
  const [type, setType] = useState<EventType | 'all'>('all');
  const [period, setPeriod] = useState<Period>('upcoming');
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [selected, setSelected] = useState<CarEvent | null>(null);
  const [entryFilter, setEntryFilter] = useState<EntryFilter>('all');
  const [details, setDetails] = useState<CarEvent | null>(null);

  const base = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return events
      .filter((event) => type === 'all' || event.type === type)
      .filter((event) => entryFilter === 'all' || entryOf(event).type === entryFilter)
      .filter((event) => {
        if (period === 'upcoming') return !isPast(event, today);
        if (period === 'past') return isPast(event, today);
        return true;
      })
      .filter((event) =>
        needle === ''
          ? true
          : `${event.name} ${event.city} ${event.venue} ${TYPE_LABELS[event.type]}`
              .toLowerCase()
              .includes(needle),
      );
  }, [query, type, period, entryFilter, today]);

  const byDay = useEventsByDay(base);

  const shown = useMemo(
    () => (selectedDay ? base.filter((event) => eventDays(event).includes(selectedDay)) : base),
    [base, selectedDay],
  );

  // Wydarzenia bez terminu pokazujemy tylko dla zakresu „nadchodzące” i „wszystkie”.
  const undated = useMemo(() => {
    if (period === 'past' || selectedDay) return [];
    const needle = query.trim().toLowerCase();
    return undatedEvents
      .filter((event) => type === 'all' || event.type === type)
      .filter((event) => entryFilter === 'all' || entryOf(event).type === entryFilter)
      .filter((event) =>
        needle === ''
          ? true
          : `${event.name} ${event.city ?? ''} ${event.venue ?? ''} ${TYPE_LABELS[event.type]}`
              .toLowerCase()
              .includes(needle),
      );
  }, [query, type, period, entryFilter, selectedDay]);

  const upcoming = useMemo(
    () =>
      events
        .filter((event) => !isPast(event, today))
        .sort((a, b) => a.start.localeCompare(b.start)),
    [today],
  );
  const next = upcoming[0] ?? null;
  const cities = new Set(events.map((event) => event.city)).size;

  function changeType(nextType: EventType | 'all') {
    setType(nextType);
    setSelected(null);
  }

  function changeQuery(value: string) {
    setQuery(value);
    setSelected(null);
  }

  function changePeriod(nextPeriod: Period) {
    setPeriod(nextPeriod);
    setSelected(null);
  }

  function changeEntry(nextEntry: EntryFilter) {
    setEntryFilter(nextEntry);
    setSelected(null);
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand__mark">MK</span>
          <div>
            <span className="brand__name">Moto Kalendarz</span>
            <span className="brand__sub">Polska · zloty, JDM, klasyki, drift, motocykle</span>
          </div>
        </div>

        <label className="search">
          <span className="search__icon" aria-hidden="true">
            ⌕
          </span>
          <span className="visually-hidden">Szukaj wydarzenia</span>
          <input
            type="search"
            placeholder="Szukaj: miasto, zlot, drift, tor…"
            value={query}
            onChange={(e) => changeQuery(e.target.value)}
          />
        </label>

        <div className="sync" title="Dane odświeżane automatycznie 15. dnia każdego miesiąca">
          <span className="sync__dot" />
          <div>
            <span className="sync__label">Aktualizacja 15. dnia miesiąca</span>
            <span className="sync__value">Ostatnia: {syncLabel(lastSync)}</span>
          </div>
        </div>
      </header>

      <section className="hero">
        <div className="hero__text">
          <span className="eyebrow">Kalendarz motoryzacyjny · Polska</span>
          <h1>
            Wszystkie zloty, wyścigi i wystawy
            <br />
            <em>na jednej mapie.</em>
          </h1>
          <p>
            Spotkania JDM, klasyki, motocykle, drift, track daye, rajdy i targi z całej Polski.
            Filtruj po typie, mieście i dniu, a potem kliknij pinezkę, żeby zobaczyć szczegóły.
          </p>
          {next ? (
            <button
              type="button"
              className="next"
              onClick={() => {
                setSelected(next);
                setSelectedDay(null);
                setPeriod('upcoming');
              }}
            >
              <span className="next__label">Najbliżej</span>
              <span className="next__name">{next.name}</span>
              <span className="next__date">{formatRange(next.start, next.end)}</span>
            </button>
          ) : null}
        </div>

        <div className="stats">
          <div className="stat">
            <strong>{events.length}</strong>
            <span>{plural(events.length, 'wydarzenie', 'wydarzenia', 'wydarzeń')}</span>
          </div>
          <div className="stat">
            <strong>{cities}</strong>
            <span>{plural(cities, 'miasto', 'miasta', 'miast')}</span>
          </div>
          <div className="stat">
            <strong>{upcoming.length}</strong>
            <span>nadchodzących</span>
          </div>
        </div>
      </section>

      <section className="controls" aria-label="Filtry">
        <div className="chips">
          <button
            type="button"
            className={`chip${type === 'all' ? ' chip--on' : ''}`}
            onClick={() => changeType('all')}
          >
            Wszystkie typy
          </button>
          {typeOrder.map((item) => (
            <button
              key={item}
              type="button"
              className={`chip${type === item ? ' chip--on' : ''}`}
              onClick={() => changeType(item)}
            >
              {TYPE_LABELS[item]}
            </button>
          ))}
        </div>

        <div className="tabs" role="group" aria-label="Zakres czasu">
          {(Object.keys(periodLabels) as Period[]).map((item) => (
            <button
              key={item}
              type="button"
              className={`tab${period === item ? ' tab--on' : ''}`}
              onClick={() => changePeriod(item)}
            >
              {periodLabels[item]}
            </button>
          ))}
        </div>

        <div className="entry-filter" role="group" aria-label="Wstęp">
          <span className="entry-filter__label">Wstęp</span>
          {(Object.keys(entryLabels) as EntryFilter[]).map((item) => (
            <button
              key={item}
              type="button"
              className={`tab${entryFilter === item ? ' tab--on' : ''}`}
              onClick={() => changeEntry(item)}
              aria-pressed={entryFilter === item}
            >
              {entryLabels[item]}
            </button>
          ))}
        </div>
      </section>

      <section className="legend" aria-label="Legenda wstępu">
        {(['free', 'paid', 'unknown'] as EntryType[]).map((item) => (
          <span key={item} className="legend__item">
            <span className={`entry-badge entry-badge--${item}`}>
              <span className="entry-badge__icon" aria-hidden="true">
                {ENTRY_ICONS[item]}
              </span>
              {ENTRY_LABELS[item]}
            </span>
            <span className="legend__text">
              {item === 'free'
                ? 'potwierdzony wolny wstęp'
                : item === 'paid'
                  ? 'bilety, cena gdy znana'
                  : 'brak danych, sprawdź u organizatora'}
            </span>
          </span>
        ))}
      </section>

      <main className="layout">
        <section className="panel panel--map">
          <div className="panel__head">
            <h2>Mapa Polski</h2>
            <span className="panel__hint">
              {shown.length} {plural(shown.length, 'pinezka', 'pinezki', 'pinezek')}
            </span>
          </div>
          <EventMap events={shown} selected={selected} onSelect={setSelected} />
        </section>

        <aside className="panel panel--calendar">
          <Calendar
            year={cursor.year}
            month={cursor.month}
            byDay={byDay}
            selectedDay={selectedDay}
            onSelectDay={setSelectedDay}
            onMonth={(year, month) => setCursor({ year, month })}
          />
        </aside>
      </main>

      <section className="results" aria-label="Lista wydarzeń">
        <div className="results__head">
          <div>
            <h2>{selectedDay ? dayLabel(selectedDay) : 'Wydarzenia'}</h2>
            <span className="results__count">
              {shown.length} {plural(shown.length, 'wynik', 'wyniki', 'wyników')}
              {query.trim() ? ` dla „${query.trim()}”` : ''}
            </span>
          </div>
          {selectedDay ? (
            <button type="button" className="ghost" onClick={() => setSelectedDay(null)}>
              Wyczyść dzień
            </button>
          ) : null}
        </div>

        {shown.length === 0 ? (
          <p className="empty">
            Brak wydarzeń dla tych filtrów. Zmień typ, zakres czasu albo wyczyść wyszukiwanie.
          </p>
        ) : (
          <div className="cards">
            {shown.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                active={selected?.id === event.id}
                onSelect={setSelected}
                onDetails={setDetails}
              />
            ))}
          </div>
        )}
      </section>

      <section className="undated" aria-label="Wydarzenia bez terminu">
        <div className="results__head">
          <div>
            <h2>Bez terminu</h2>
            <span className="results__count">
              {undated.length} {plural(undated.length, 'wydarzenie', 'wydarzenia', 'wydarzeń')} ·
              terminarz jeszcze nieogłoszony
            </span>
          </div>
          <span className="undated__sync">
            Lista odświeżana co weekend · ostatnia: {syncLabel(undatedSync)}
          </span>
        </div>

        {undated.length === 0 ? (
          <p className="empty">
            Brak wydarzeń bez terminu dla tych filtrów. Wpisz inną nazwę albo wybierz inny typ.
          </p>
        ) : (
          <div className="undated__list">
            {undated.map((event) => (
              <article
                key={event.id}
                className="undated__item"
                style={{ borderLeftColor: TYPE_COLORS[event.type] }}
              >
                <span
                  className="tag"
                  style={{ '--tag-color': TYPE_COLORS[event.type] } as CSSProperties}
                >
                  {TYPE_LABELS[event.type]}
                </span>
                <div className="undated__main">
                  <h3>{event.name}</h3>
                  <div className="undated__badges">
                    <EntryBadge event={event} size="compact" />
                    <AudienceBadge event={event} />
                    <DateStatusBadge event={event} />
                  </div>
                  {event.city || event.venue ? (
                    <p>{[event.city, event.venue].filter(Boolean).join(' · ')}</p>
                  ) : null}
                  {event.note ? <p className="undated__note">{event.note}</p> : null}
                </div>
                {event.link ? (
                  <a className="undated__link" href={event.link} target="_blank" rel="noreferrer">
                    Szczegóły ↗
                  </a>
                ) : (
                  <span className="undated__tba">data TBA</span>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {details ? <EventDetails event={details} onClose={() => setDetails(null)} /> : null}

      <footer className="footer">
        <span>
          Dane: strony organizatorów i kalendarze zbiorcze. Wpisy z etykietą „do sprawdzenia”
          wymagają potwierdzenia u organizatora.
        </span>
        <span>
          Wydarzenia z datą: 15. dzień miesiąca · lista bez terminu: co weekend · źródło:
          {' '}{syncSource} · mapa: OpenStreetMap
        </span>
      </footer>
    </div>
  );
}
