export type EventType =
  | 'zlot'
  | 'wyscig'
  | 'wystawa'
  | 'drift'
  | 'rajd'
  | 'jdm'
  | 'motocykle'
  | 'klasyk'
  | 'trackday'
  | 'vag'
  | 'bmw'
  | 'amerykan'
  | 'tuning'
  | 'stance'
  | 'targi'
  | 'kluby';

/** Czy wstęp jest darmowy, płatny, czy brak danych. */
export type EntryType = 'free' | 'paid' | 'unknown';

/** Otwarte dla publiczności, tylko zgłoszone auta / uczestnicy, brak danych. */
export type Audience = 'open' | 'participants' | 'unknown';

/** Pewność terminu. */
export type DateStatus = 'potwierdzony' | 'zapowiedź' | 'do potwierdzenia';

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
  /** Pewność terminu — pokazywane jako plakietka. */
  date_status?: DateStatus;
  link?: string;
  /** Adres, z którego wzięto dane wydarzenia. */
  source_url?: string;
  /** Wpis pobrany automatycznie z kanału danych */
  auto?: boolean;

  // ---------- wstęp ----------
  /** free = potwierdzony wolny wstęp, paid = bilety, unknown = brak danych. */
  entry_type?: EntryType;
  /** Np. „ulgowy 65–95 zł · normalny 75–95 zł”, „tylko zgłoszone auta”. */
  entry_note?: string;
  /** Najtańszy znany bilet, np. „od 75 zł”. */
  entry_price?: string;
  /** Rok edycji, z której pochodzą ceny (np. „2026”). */
  price_edition?: string;
  audience?: Audience;
  /** Link, z którego wzięto informację o wstępie. */
  entry_source?: string;
  /** Link do biletów — tylko gdy wydarzenie jest płatne. */
  ticket_url?: string;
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
  date_status?: DateStatus;
  link?: string;
  source_url?: string;
  auto?: boolean;
  entry_type?: EntryType;
  entry_note?: string;
  entry_price?: string;
  price_edition?: string;
  audience?: Audience;
  entry_source?: string;
  ticket_url?: string;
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
  vag: 'VAG',
  bmw: 'BMW',
  amerykan: 'Auta amerykańskie',
  tuning: 'Tuning',
  stance: 'Stance',
  targi: 'Targi',
  kluby: 'Kluby marek',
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
  vag: '#2ee6a8',
  bmw: '#e6ecff',
  amerykan: '#ff8b00',
  tuning: '#a35cff',
  stance: '#00d5b8',
  targi: '#5c9dff',
  kluby: '#ffd166',
};
