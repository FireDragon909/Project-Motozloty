export type EventType =
  | 'zlot'
  | 'wyscig'
  | 'wystawa'
  | 'drift'
  | 'rajd'
  | 'jdm'
  | 'motocykle'
  | 'klasyk'
  | 'trackday';

export interface CarEvent {
  id: string;
  name: string;
  type: EventType;
  city: string;
  venue: string;
  lat: number;
  lng: number;
  /** Data rozpoczęcia, YYYY-MM-DD */
  start: string;
  /** Data zakończenia, YYYY-MM-DD (jeśli wydarzenie trwa kilka dni) */
  end?: string;
  time?: string;
  price?: string;
  /** confirmed = data od organizatora, reported = data z kalendarza zbiorczego */
  status: 'confirmed' | 'reported';
  link?: string;
  /** Wpis pobrany automatycznie z kanału danych */
  auto?: boolean;
}

/** Wydarzenie, którego terminu organizator jeszcze nie ogłosił. */
export interface UndatedEvent {
  id: string;
  name: string;
  type: EventType;
  city?: string;
  venue?: string;
  note?: string;
  status: 'confirmed' | 'reported';
  link?: string;
  /** Wpis pobrany automatycznie z kanału danych */
  auto?: boolean;
}

export const TYPE_LABELS: Record<EventType, string> = {
  zlot: 'Zlot',
  wyscig: 'Wyścig',
  wystawa: 'Wystawa',
  drift: 'Drift',
  rajd: 'Rajd',
  jdm: 'JDM',
  motocykle: 'Motocykle',
  klasyk: 'Klasyk',
  trackday: 'Track day',
};

/** Kolory pinezek — mocne, dobrze widoczne na granatowej mapie. */
export const TYPE_COLORS: Record<EventType, string> = {
  zlot: '#d4ff4f',
  wyscig: '#ff5c5c',
  wystawa: '#4fd0ff',
  drift: '#ffb03a',
  rajd: '#c58bff',
  jdm: '#ff4fa3',
  motocykle: '#4fffc4',
  klasyk: '#ffe94f',
  trackday: '#8a9bff',
};
