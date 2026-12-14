import type { CarEvent } from '../types';
import { TYPE_COLORS } from '../types';
import {
  MONTHS_PL,
  WEEKDAYS_PL,
  dayKey,
  todayISO,
} from '../lib/date';

interface Props {
  year: number;
  month: number;
  byDay: Record<string, CarEvent[]>;
  selectedDay: string | null;
  onSelectDay: (day: string | null) => void;
  onMonth: (year: number, month: number) => void;
}

function plural(count: number) {
  if (count === 1) return 'wydarzenie';
  const last = count % 10;
  const lastTwo = count % 100;
  if (last >= 2 && last <= 4 && !(lastTwo >= 12 && lastTwo <= 14)) return 'wydarzenia';
  return 'wydarzeń';
}

function daysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function leadingBlanks(year: number, month: number) {
  const weekday = new Date(year, month, 1).getDay(); // 0 = niedziela
  return (weekday + 6) % 7; // tydzień od poniedziałku
}

export default function Calendar({
  year,
  month,
  byDay,
  selectedDay,
  onSelectDay,
  onMonth,
}: Props) {
  const today = todayISO();
  const total = daysInMonth(year, month);
  const blanks = leadingBlanks(year, month);
  const cells: Array<number | null> = [
    ...Array.from({ length: blanks }, () => null),
    ...Array.from({ length: total }, (_, index) => index + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  function shift(delta: number) {
    const next = new Date(year, month + delta, 1);
    onMonth(next.getFullYear(), next.getMonth());
  }

  const monthEvents = new Set(
    Object.values(byDay)
      .flat()
      .filter((event) => {
        const [y, m] = event.start.split('-').map(Number);
        const [ey, em] = (event.end ?? event.start).split('-').map(Number);
        return (y === year && m - 1 === month) || (ey === year && em - 1 === month);
      })
      .map((event) => event.id),
  ).size;

  return (
    <div className="calendar">
      <div className="calendar__head">
        <button type="button" className="calendar__nav" onClick={() => shift(-1)} aria-label="Poprzedni miesiąc">
          ‹
        </button>
        <div className="calendar__title">
          <strong>{MONTHS_PL[month]}</strong>
          <span>{year}</span>
        </div>
        <button type="button" className="calendar__nav" onClick={() => shift(1)} aria-label="Następny miesiąc">
          ›
        </button>
      </div>

      <div className="calendar__weekdays">
        {WEEKDAYS_PL.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>

      <div className="calendar__grid">
        {cells.map((day, index) => {
          if (day === null) return <span key={`blank-${index}`} className="calendar__blank" />;
          const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const list = byDay[key] ?? [];
          const isToday = key === today;
          const isSelected = key === selectedDay;
          return (
            <button
              key={key}
              type="button"
              className={`calendar__day${isToday ? ' calendar__day--today' : ''}${
                isSelected ? ' calendar__day--on' : ''
              }${list.length > 0 ? ' calendar__day--has' : ''}`}
              onClick={() => onSelectDay(isSelected ? null : key)}
              aria-pressed={isSelected}
              aria-label={`${day} ${MONTHS_PL[month]} ${year}${
                list.length ? `, ${list.length} wydarzeń` : ', brak wydarzeń'
              }`}
            >
              <span className="calendar__num">{day}</span>
              <span className="calendar__dots">
                {list.slice(0, 3).map((event) => (
                  <i key={event.id} style={{ background: TYPE_COLORS[event.type] }} />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      <div className="calendar__foot">
        <span>
          {monthEvents === 0
            ? 'Brak wydarzeń w tym miesiącu'
            : `${monthEvents} ${plural(monthEvents)} w tym miesiącu`}
        </span>
        {selectedDay ? (
          <button type="button" className="calendar__clear" onClick={() => onSelectDay(null)}>
            Wyczyść dzień
          </button>
        ) : (
          <span className="calendar__hint">Kliknij dzień, aby filtrować</span>
        )}
      </div>
    </div>
  );
}

export function dayLabel(day: string) {
  return new Date(`${day}T12:00:00`).toLocaleDateString('pl-PL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export { dayKey };
