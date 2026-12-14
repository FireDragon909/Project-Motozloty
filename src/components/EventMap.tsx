import { useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import type { CarEvent } from '../types';
import { TYPE_COLORS, TYPE_LABELS } from '../types';
import { formatRange } from '../lib/date';
import { entryOf, entryBadgeText } from '../lib/entry';

interface Props {
  events: CarEvent[];
  selected: CarEvent | null;
  onSelect: (event: CarEvent) => void;
}

const POLAND_BOUNDS = L.latLngBounds([49.0, 14.12], [54.84, 24.15]);

function pinIcon(type: CarEvent['type'], active: boolean, reported: boolean) {
  return L.divIcon({
    className: 'pin',
    html: `<span class="pin__dot${active ? ' pin__dot--active' : ''}${
      reported ? ' pin__dot--reported' : ''
    }" style="--pin-color:${TYPE_COLORS[type]}"></span>`,
    iconSize: active ? [30, 30] : [20, 20],
    iconAnchor: active ? [15, 15] : [10, 10],
  });
}

/** Czeka na realny rozmiar kontenera, potem dopasowuje widok do Polski. */
function MapReady() {
  const map = useMap();
  useEffect(() => {
    let done = false;
    let observer: ResizeObserver | null = null;

    const fit = () => {
      if (done) return;
      const size = map.getSize();
      if (size.x < 80 || size.y < 80) return;
      done = true;
      map.invalidateSize();
      map.fitBounds(POLAND_BOUNDS, { padding: [16, 16] });
      observer?.disconnect();
    };

    observer = new ResizeObserver(fit);
    observer.observe(map.getContainer());
    const timer = window.setTimeout(fit, 250);

    return () => {
      observer?.disconnect();
      window.clearTimeout(timer);
    };
  }, [map]);
  return null;
}

function FlyTo({ event }: { event: CarEvent | null }) {
  const map = useMap();
  useEffect(() => {
    if (event) {
      map.flyTo([event.lat, event.lng], event.type === 'rajd' ? 8 : 10, { duration: 1 });
    }
  }, [map, event]);
  return null;
}

/** Dopasowuje widok mapy do listy wydarzeń po zmianie filtra. */
function FitBounds({ events, ids }: { events: CarEvent[]; ids: string }) {
  const map = useMap();
  const firstRun = useRef(true);
  const latest = useRef(events);
  latest.current = events;

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    const list = latest.current;
    if (list.length === 0) return;
    if (list.length === 1) {
      map.flyTo([list[0].lat, list[0].lng], 9, { duration: 0.9 });
      return;
    }
    map.flyToBounds(L.latLngBounds(list.map((event) => [event.lat, event.lng])), {
      padding: [46, 46],
      maxZoom: 8,
      duration: 0.9,
    });
  }, [map, ids]);

  return null;
}

export default function EventMap({ events, selected, onSelect }: Props) {
  const icons = useMemo(() => {
    const map: Record<string, L.DivIcon> = {};
    for (const event of events) {
      map[event.id] = pinIcon(event.type, false, event.status === 'reported');
      map[`${event.id}-active`] = pinIcon(event.type, true, event.status === 'reported');
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events]);

  const ids = events.map((event) => event.id).join(',');

  return (
    <MapContainer
      bounds={POLAND_BOUNDS}
      boundsOptions={{ padding: [18, 18] }}
      minZoom={5}
      scrollWheelZoom
      className="map"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapReady />
      <FlyTo event={selected} />
      <FitBounds events={events} ids={ids} />
      {events.map((event) => {
        const active = selected?.id === event.id;
        return (
          <Marker
            key={event.id}
            position={[event.lat, event.lng]}
            icon={icons[active ? `${event.id}-active` : event.id]}
            eventHandlers={{ click: () => onSelect(event) }}
          >
            <Popup>
              <div className="popup">
                <span className="popup__type" style={{ color: TYPE_COLORS[event.type] }}>
                  {TYPE_LABELS[event.type]}
                </span>
                <strong className="popup__name">{event.name}</strong>
                <span className="popup__meta">{formatRange(event.start, event.end)}</span>
                <span className="popup__meta">
                  {event.city} · {event.venue}
                </span>
                <span className={`entry-badge entry-badge--${entryOf(event).type}`}>
                  {entryBadgeText(entryOf(event))}
                </span>
                {event.link ? (
                  <a className="popup__link" href={event.link} target="_blank" rel="noreferrer">
                    Strona wydarzenia
                  </a>
                ) : null}
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
