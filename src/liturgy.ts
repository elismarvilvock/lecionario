import dayjs from 'dayjs';
import { LiturgicalReading, ReadingType } from './types.js';

const FALLBACK_REFERENCES: Record<ReadingType, { title: string; reference: string }[]> = {
  daily: [
    { title: 'Salmo', reference: 'Salmos 23' },
    { title: 'Epístola', reference: 'Romanos 8:31-39' },
    { title: 'Evangelho', reference: 'João 10:11-18' }
  ],
  service: [
    { title: 'Primeira Leitura', reference: 'Isaías 40:1-11' },
    { title: 'Salmo', reference: 'Salmos 95' },
    { title: 'Epístola', reference: '1 Pedro 5:1-4' },
    { title: 'Evangelho', reference: 'João 21:15-19' }
  ]
};

function calculateEasterDate(year: number): dayjs.Dayjs {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return dayjs(`${year}-${month}-${day}`);
}

export function getLiturgicalSeason(dateIso: string): string {
  const date = dayjs(dateIso);
  const easter = calculateEasterDate(date.year());
  const ashWednesday = easter.subtract(46, 'day');
  const pentecost = easter.add(49, 'day');
  const adventStart = dayjs(`${date.year()}-12-25`).subtract(28, 'day').startOf('week');

  if (date.isSame(easter, 'day')) return 'Páscoa';
  if (date.isAfter(easter, 'day') && date.isBefore(pentecost, 'day')) return 'Tempo Pascal';
  if (date.isAfter(ashWednesday, 'day') && date.isBefore(easter, 'day')) return 'Quaresma';
  if (date.isAfter(adventStart, 'day') && date.month() === 11) return 'Advento';
  if (date.month() === 11 || date.month() === 0) return 'Natal';

  return 'Tempo da Igreja';
}

export function getIelbReadings(dateIso: string, type: ReadingType): LiturgicalReading {
  return {
    date: dateIso,
    season: getLiturgicalSeason(dateIso),
    type,
    references: FALLBACK_REFERENCES[type]
  };
}
