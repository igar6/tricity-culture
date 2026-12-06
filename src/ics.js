// Plik kalendarza (.ics, RFC 5545) dla jednego wydarzenia – bez bibliotek.
import { createHash } from 'node:crypto';

const TZ = 'Europe/Warsaw';
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
const HOUR = 3600 * 1000;
const MAX_LEN = 1000; // przycinamy pola z adresu, żeby plik nie rósł bez końca

const fmt = new Intl.DateTimeFormat('en-US', {
  timeZone: TZ,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

/** czy "YYYY-MM-DD" to istniejąca data */
export function isValidDate(s) {
  const m = DATE_RE.exec(s || '');
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}

export const isValidTime = (s) => TIME_RE.test(s || '');

/** przesunięcie strefy Europe/Warsaw względem UTC (ms) w danej chwili */
function warsawOffset(ms) {
  const p = Object.fromEntries(fmt.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000;
}

/** czas lokalny w Warszawie ("2026-07-15", "19:00") -> Date w UTC, z uwzględnieniem czasu letniego */
export function warsawToUtc(date, time) {
  const [y, mo, d] = date.split('-').map(Number);
  const [h, mi] = time.split(':').map(Number);
  const local = Date.UTC(y, mo - 1, d, h, mi);
  let utc = local - warsawOffset(local);
  // drugie przybliżenie – gdy zgadywana chwila wypadła po drugiej stronie zmiany czasu
  utc = local - warsawOffset(utc);
  return new Date(utc);
}

const addDaysUtc = (date, n) => {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};
const icsDate = (date) => date.replaceAll('-', '');
const icsUtc = (dt) => dt.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

/** RFC 5545 3.3.11: \ ; , i nowe wiersze */
export function escapeText(s) {
  return String(s ?? '')
    .slice(0, MAX_LEN)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n');
}

/** RFC 5545 3.1: wiersze do 75 bajtów, kontynuacja CRLF + spacja, bez rozcinania znaków UTF-8 */
export function foldLine(line) {
  const out = [];
  let cur = '';
  let bytes = 0;
  for (const ch of line) {
    const b = Buffer.byteLength(ch);
    if (bytes + b > 75) {
      out.push(cur);
      cur = ' ';
      bytes = 1;
    }
    cur += ch;
    bytes += b;
  }
  out.push(cur);
  return out.join('\r\n');
}

/** nazwa pliku w samym ASCII, np. "lodz-koncert-nocny" */
export function icsFileName(title) {
  const slug = String(title || '')
    .replace(/ł/g, 'l')
    .replace(/Ł/g, 'L')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/, '');
  return `${slug || 'wydarzenie'}.ics`;
}

/** komunikat błędu dla niepoprawnych pól albo null */
export function icsInputError({ title, date, time, endTime, endDate } = {}) {
  if (!String(title || '').trim()) return 'Brak tytułu';
  if (!isValidDate(date)) return 'Niepoprawna data';
  if (time && !isValidTime(time)) return 'Niepoprawna godzina';
  if (endTime && !isValidTime(endTime)) return 'Niepoprawna godzina końca';
  if (endDate && !isValidDate(endDate)) return 'Niepoprawna data końca';
  return null;
}

/**
 * Jeden VEVENT w VCALENDAR.
 * event: { title, date, time?, endTime?, endDate?, venue?, address?, city?, url?, now? }
 */
export function toIcs(event) {
  const err = icsInputError(event);
  if (err) throw new RangeError(err);
  const { title, date, time, endTime, venue, address, city, url } = event;
  const endDate = event.endDate && event.endDate >= date ? event.endDate : null;
  const now = event.now instanceof Date ? event.now : new Date();

  const uid = createHash('sha1').update(`${url || ''}|${date}|${time || ''}|${url ? '' : title}`).digest('hex');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Kultura Trojmiasto//PL',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}@kultura-trojmiasto`,
    `DTSTAMP:${icsUtc(now)}`,
  ];

  if (time) {
    const start = warsawToUtc(date, time);
    let end;
    if (endTime) {
      end = warsawToUtc(endDate || date, endTime);
      if (end <= start) end = warsawToUtc(addDaysUtc(endDate || date, 1), endTime); // koniec po północy
    } else {
      end = new Date(start.getTime() + 2 * HOUR);
    }
    lines.push(`DTSTART:${icsUtc(start)}`, `DTEND:${icsUtc(end)}`);
  } else {
    // całodniowe: DTEND jest wyłączne, więc dzień po ostatnim
    lines.push(`DTSTART;VALUE=DATE:${icsDate(date)}`, `DTEND;VALUE=DATE:${icsDate(addDaysUtc(endDate || date, 1))}`);
  }

  lines.push(`SUMMARY:${escapeText(title)}`);
  const location = [venue, address, city].map((s) => String(s || '').trim()).filter(Boolean).join(', ');
  if (location) lines.push(`LOCATION:${escapeText(location)}`);
  // URL to typ URI (bez ucieczek tekstu), więc przyjmujemy tylko http(s) bez spacji i znaków sterujących
  const link = /^https?:\/\/[^\s"<>\\]+$/.test(url || '') ? url.slice(0, MAX_LEN) : '';
  if (link) lines.push(`URL:${link}`, `DESCRIPTION:${escapeText(`Szczegóły i bilety: ${link}`)}`);
  lines.push('END:VEVENT', 'END:VCALENDAR');
  return lines.map(foldLine).join('\r\n') + '\r\n';
}
