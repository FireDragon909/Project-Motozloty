#!/usr/bin/env node
/**
 * Pobiera terminy wydarzeń motoryzacyjnych z publicznych kalendarzy (iCal)
 * i zapisuje je do src/data/auto-events.json.
 *
 * Uruchamiane automatycznie przez GitHub Actions
 * (.github/workflows/update-events.yml):
 *  - 15. dnia miesiąca — pełna aktualizacja wydarzeń z datą,
 *  - w każdy weekend — odświeżenie listy wydarzeń bez terminu.
 * Ręcznie: npm run update:events albo npm run update:undated
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outFile = join(root, 'src', 'data', 'auto-events.json');

/** Publiczne kanały iCal. Każdy błąd jest pomijany, reszta źródeł działa dalej. */
const FEEDS = [
  {
    name: 'carfreak-jdm',
    url: 'https://carfreak.pl/zloty-samochodowe/ics/jdm.ics',
    type: 'jdm',
  },
  {
    name: 'carfreak-drift',
    url: 'https://carfreak.pl/zloty-samochodowe/ics/drift.ics',
    type: 'drift',
  },
  {
    name: 'carfreak-klasyki',
    url: 'https://carfreak.pl/zloty-samochodowe/ics/klasyki.ics',
    type: 'klasyk',
  },
  {
    name: 'carfreak-amerykanskie',
    url: 'https://carfreak.pl/zloty-samochodowe/ics/amerykanskie.ics',
    type: 'klasyk',
  },
  {
    name: 'carfreak',
    url: 'https://carfreak.pl/zloty-samochodowe/ics/wszystkie.ics',
    type: 'zlot',
  },
  {
    name: 'track-days.pl',
    url: 'https://track-days.pl/kalendarz.ics',
    type: 'trackday',
  },
];

/** Współrzędne obiektów, których używają kanały. */
const PLACES = {
  'tor poznan': { city: 'Przeźmierowo', venue: 'Tor Poznań', lat: 52.2583, lng: 16.6667 },
  'tor lodz': { city: 'Łódź', venue: 'Tor Łódź', lat: 51.7592, lng: 19.456 },
  'tor krzywa': { city: 'Krzywa', venue: 'Tor Krzywa', lat: 51.3, lng: 15.7 },
  'silesia ring': { city: 'Kamień Śląski', venue: 'Silesia Ring', lat: 50.59, lng: 18.05 },
  'moto park krakow': { city: 'Kraków', venue: 'Moto Park Kraków', lat: 50.0647, lng: 19.945 },
  'autodrom jastrzab': { city: 'Jastrząb', venue: 'Autodrom Jastrząb', lat: 51.2436, lng: 20.9435 },
  'autodrom pomorze': { city: 'Pszczółki', venue: 'Autodrom Pomorze', lat: 54.17, lng: 18.7 },
  'tor modlin': { city: 'Nowy Dwór Mazowiecki', venue: 'Tor Modlin', lat: 52.44, lng: 20.7 },
  'tor bialystok': { city: 'Białystok', venue: 'Tor Białystok', lat: 53.1325, lng: 23.1688 },
  'tor kielce': { city: 'Miedziana Góra', venue: 'Tor Kielce', lat: 50.93, lng: 20.55 },
};

/** Miasta z kalendarzy — dopasowywane po nazwie miejscowości. */
const TOWNS = {
  warszawa: ['Warszawa', 52.2297, 21.0122],
  wroclaw: ['Wrocław', 51.1079, 17.0385],
  poznan: ['Poznań', 52.4064, 16.9252],
  przezmierowo: ['Przeźmierowo', 52.2583, 16.6667],
  krakow: ['Kraków', 50.0647, 19.945],
  katowice: ['Katowice', 50.2649, 19.0238],
  chorzow: ['Chorzów', 50.297, 18.9545],
  gdansk: ['Gdańsk', 54.352, 18.6466],
  lublin: ['Lublin', 51.2465, 22.5684],
  kielce: ['Kielce', 50.8661, 20.6286],
  rzeszow: ['Rzeszów', 50.0412, 21.9991],
  szczecin: ['Szczecin', 53.4285, 14.5528],
  bydgoszcz: ['Bydgoszcz', 53.1235, 18.0084],
  torun: ['Toruń', 53.0138, 18.5981],
  lodz: ['Łódź', 51.7592, 19.456],
  nadarzyn: ['Nadarzyn', 52.0956, 20.7989],
  minsk_mazowiecki: ['Mińsk Mazowiecki', 52.18, 21.56],
  tarczyn: ['Tarczyn', 51.98, 20.83],
  marki: ['Marki', 52.32, 21.1],
  grodzisk_mazowiecki: ['Grodzisk Mazowiecki', 52.11, 20.63],
  jeruzal: ['Jeruzal', 51.85, 20.5],
  ilza: ['Iłża', 51.16, 21.24],
  sandomierz: ['Sandomierz', 50.68, 21.75],
  tomaszowo: ['Tomaszowo', 51.617, 15.317],
  czestochowa: ['Częstochowa', 50.81, 19.12],
  olawa: ['Oława', 50.946, 17.29],
  sleza: ['Ślęza', 51.0075, 17.034],
  dalkow: ['Dalków', 51.55, 16.3],
  mierzecin: ['Mierzęcin', 52.98, 15.99],
  debrzno: ['Debrzno', 53.53, 17.23],
  gniewino: ['Gniewino', 54.72, 18.0],
  stepnica: ['Stepnica', 53.65, 14.63],
  chalupy: ['Chałupy', 54.76, 18.51],
  jurkow: ['Jurków', 49.86, 20.68],
  dynow: ['Dynów', 49.81, 22.23],
  bochnia: ['Bochnia', 49.97, 20.43],
  jedlinsk: ['Jedlińsk', 51.51, 21.12],
  zamosc: ['Zamość', 50.72, 23.25],
  nowy_sacz: ['Nowy Sącz', 49.62, 20.69],
  domaslawice: ['Domasławice', 51.35, 17.55],
  gniezno: ['Gniezno', 52.53, 17.6],
  grudziadz: ['Grudziądz', 53.4837, 18.7536],
  gorzow_wielkopolski: ['Gorzów Wielkopolski', 52.7368, 15.2288],
  tuchom: ['Tuchom', 54.42, 18.32],
  izdebki: ['Izdebki', 49.73, 22.1],
  orzechowo: ['Orzechowo', 54.55, 16.85],
  czarna: ['Czarna', 50.06, 21.25],
  chotowa: ['Chotowa', 50.06, 21.25],
  stegna: ['Stegna', 54.33, 19.11],
  maslow: ['Masłów', 50.9, 20.72],
  tychy: ['Tychy', 50.12, 18.98],
  opole: ['Opole', 50.6751, 17.9213],
  wladyslawowo: ['Władysławowo', 54.7894, 18.4],
  koszalin: ['Koszalin', 54.1943, 16.1722],
  zielona_gora: ['Zielona Góra', 51.9356, 15.5062],
  kalisz: ['Kalisz', 51.7611, 18.091],
  pila: ['Piła', 53.151, 16.738],
  slupsk: ['Słupsk', 54.4641, 17.0287],
};

function normalize(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l')
    .replace(/[^a-z0-9, ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Zwraca obiekt lub null, gdy miejsca nie da się rozpoznać jako polskiego. */
function placeFor(location) {
  const haystack = normalize(location);
  for (const [key, place] of Object.entries(PLACES)) {
    if (haystack.includes(key)) return place;
  }
  const parts = haystack
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .reverse();
  for (const part of parts) {
    for (const [key, [city, lat, lng]] of Object.entries(TOWNS)) {
      if (part === key.replace(/_/g, ' ') || part.startsWith(`${key.replace(/_/g, ' ')} `)) {
        return { city, venue: location.trim(), lat, lng };
      }
    }
  }
  return null;
}

/** Składa zawinięte linie iCal w jedną listę. */
function unfold(text) {
  return text.replace(/\r\n/g, '\n').replace(/\n[ \t]/g, '');
}

/** W iCal DTEND dnia całodniowego jest datą wyłączną — cofamy o jeden dzień. */
function dayBefore(iso) {
  const date = new Date(`${iso}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

const TYPE_RULES = [
  [/drift|drifting/, 'drift'],
  [/japfest|jdm|subienation|subaru|japonly|osaka|banzai|aka shiro|e36|honda|toyota|nissan|mazda|mitsubishi/, 'jdm'],
  [/motocykl|motorcycle|kustomhead|stunt|fmx|motocross|enduro/, 'motocykle'],
  [/klasyk|zabytk|oldtimer|youngtimer|retro|weteran|maluch|fiat 126|fso|motoclassic|amerykan/, 'klasyk'],
  [/track ?day|open track|trackday|szkolenie/, 'trackday'],
  [/rajd|rally/, 'rajd'],
  [/wystaw|targi|expo|show/, 'wystawa'],
  [/zlot|spot|meet/, 'zlot'],
];

function typeFor(summary, fallback) {
  const text = normalize(summary);
  for (const [pattern, type] of TYPE_RULES) {
    if (pattern.test(text)) return type;
  }
  return fallback;
}

function parseDate(value) {
  const raw = value.split(':').pop() ?? '';
  const digits = raw.replace(/[^0-9]/g, '');
  if (digits.length < 8) return null;
  return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`;
}

function parseIcs(text, feed) {
  const events = [];
  const undated = [];
  const blocks = unfold(text).split('BEGIN:VEVENT').slice(1);

  for (const block of blocks) {
    const body = block.split('END:VEVENT')[0] ?? '';
    const field = (name) => {
      const line = body
        .split('\n')
        .find((row) => row.startsWith(`${name}`) || row.startsWith(`${name};`));
      if (!line) return '';
      return line.slice(line.indexOf(':') + 1).trim();
    };

    const summary = field('SUMMARY').replace(/\\,/g, ',').replace(/\\;/g, ';');
    if (!summary) continue;

    const location = field('LOCATION');
    const place = placeFor(location || summary);
    // Tylko polskie obiekty — zagraniczne tory pomijamy.
    if (!place) continue;
    const url = field('URL');
    const slug = normalize(summary).replace(/[^a-z0-9]+/g, '-').slice(0, 48);
    const start = parseDate(field('DTSTART'));

    // Brak daty w kanale — wpis trafia na listę bez terminu.
    if (!start) {
      undated.push({
        id: `auto-${feed.name}-undated-${slug}`,
        name: summary,
        type: typeFor(summary, feed.type),
        city: place.city,
        venue: place.venue || location || 'Miejsce do potwierdzenia',
        note: 'Termin nieznany. Sprawdź u organizatora.',
        status: 'reported',
        auto: true,
        ...(url ? { link: url } : {}),
      });
      continue;
    }

    const endRaw = parseDate(field('DTEND'));
    const end = endRaw && endRaw > start ? dayBefore(endRaw) : null;

    events.push({
      id: `auto-${feed.name}-${start}-${slug}`,
      name: summary,
      type: typeFor(summary, feed.type),
      city: place.city,
      venue: place.venue || location || 'Miejsce do potwierdzenia',
      lat: place.lat,
      lng: place.lng,
      start,
      ...(end && end !== start ? { end } : {}),
      status: 'reported',
      auto: true,
      ...(url ? { link: url } : {}),
    });
  }

  return { events, undated };
}

async function fetchFeed(feed) {
  const response = await fetch(feed.url, {
    headers: { 'user-agent': 'MotoKalendarz/1.0 (+event sync)' },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return parseIcs(await response.text(), feed);
}

async function readExisting() {
  try {
    return JSON.parse(await readFile(outFile, 'utf8'));
  } catch {
    return { generatedAt: null, source: 'brak dostępnych źródeł', events: [], undated: [] };
  }
}

async function main() {
  const undatedOnly = process.argv.includes('--undated');
  const existing = await readExisting();
  const collected = [];
  const collectedUndated = [];
  const sources = [];

  for (const feed of FEEDS) {
    try {
      const list = await fetchFeed(feed);
      collected.push(...list.events);
      collectedUndated.push(...list.undated);
      sources.push(feed.name);
      console.log(`${feed.name}: ${list.events.length} z datą, ${list.undated.length} bez daty`);
    } catch (error) {
      console.warn(`${feed.name}: pominięte (${error.message})`);
    }
  }

  const dated = undatedOnly ? existing.events ?? [] : collected;
  const seen = new Set();
  const events = dated
    .filter((event) => {
      const key = `${event.start}|${normalize(event.name)}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => a.start.localeCompare(b.start));

  // Stare wpisy bez daty zostają, gdy kanał jest chwilowo niedostępny.
  const seenUndated = new Set();
  const undated = [...(existing.undated ?? []), ...collectedUndated]
    .filter((item) => {
      const key = normalize(item.name);
      if (seenUndated.has(key)) return false;
      seenUndated.add(key);
      return !events.some((event) => normalize(event.name) === key);
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'pl'));

  const now = new Date().toISOString();
  const payload = {
    generatedAt: undatedOnly ? existing.generatedAt ?? null : now,
    undatedGeneratedAt: now,
    source: sources.length ? sources.join(', ') : existing.source ?? 'brak dostępnych źródeł',
    undated,
    events,
  };

  await writeFile(outFile, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(
    `Zapisano ${events.length} wydarzeń z datą i ${undated.length} bez terminu do src/data/auto-events.json`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
