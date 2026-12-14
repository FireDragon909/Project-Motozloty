import type { UndatedEvent } from '../types';

/**
 * Wydarzenia, których terminu nie da się jeszcze potwierdzić.
 * Lista jest odświeżana w każdy weekend — nowe terminy przenosimy do
 * zwykłego kalendarza, a wpisy bez daty zostają tutaj.
 */
export const undatedSeed: UndatedEvent[] = [
  {
    id: 'dmp-2027',
    name: 'Driftingowe Mistrzostwa Polski 2027',
    type: 'drift',
    venue: 'Rundy w całej Polsce',
    note: 'Terminarz 2027 nieopublikowany. Sprawdź u organizatora.',
    status: 'reported',
  },
  {
    id: 'wsmp-2027',
    name: 'Wyścigowe Samochodowe Mistrzostwa Polski 2027',
    type: 'wyscig',
    venue: 'Tory w całej Polsce',
    note: 'Terminarz 2027 nieopublikowany. Sprawdź u organizatora.',
    status: 'reported',
    link: 'https://www.pzm.pl/',
  },
  {
    id: 'motocross-mp-2027',
    name: 'Mistrzostwa Polski w motocrossie 2027',
    type: 'motocykle',
    venue: 'Rundy w całej Polsce',
    note: 'Terminarz 2027 nieopublikowany. Sprawdź u organizatora.',
    status: 'reported',
    link: 'https://www.pzm.pl/',
  },
  {
    id: 'enduro-mp-2027',
    name: 'Mistrzostwa Polski w enduro 2027',
    type: 'motocykle',
    venue: 'Rundy w całej Polsce',
    note: 'Terminarz 2027 nieopublikowany. Sprawdź u organizatora.',
    status: 'reported',
    link: 'https://www.pzm.pl/',
  },
  {
    id: 'rallycross-mp-2027',
    name: 'Mistrzostwa Polski w rallycrossie 2027',
    type: 'wyscig',
    venue: 'Tory w całej Polsce',
    note: 'Terminarz 2027 nieopublikowany. Sprawdź u organizatora.',
    status: 'reported',
    link: 'https://www.pzm.pl/',
  },
];
