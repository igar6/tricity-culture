// Source: Miejska Biblioteka Publiczna w Tychach – its public Google Calendar (promocja@mbp.tychy.pl), read as ICS.
// The site itself has only a PDF; the calendar page embeds this calendar.
// The feed holds every event since 2018: one-off events, weekly/daily series (RRULE with UNTIL/COUNT/INTERVAL/BYDAY,
// EXDATE) and moved occurrences (RECURRENCE-ID). Other frequencies list their first date only.
import { fetchText, stripTags, pad, libraryCategory, todayWarsaw, addDays } from '../util.js';

const ICS = 'https://calendar.google.com/calendar/ical/promocja%40mbp.tychy.pl/public/basic.ics';
const PAGE = 'https://mbp.tychy.pl/p,178,kalendarz';
export const meta = { id: 'bibliotekaTychy', name: 'MBP Tychy', url: PAGE, cities: ['tychy'] };

const WINDOW_DAYS = 60;
const KIDS_RE = /dziec|dzieci|malu|rodzin|bajk|przedszkol|\b\d+\+/i;
const WEEKDAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];

const unescape = (s = '') => s.replace(/\\n/gi, '\n').replace(/\\([,;\\])/g, '$1');

const WARSAW = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

/** ICS date value -> { date: 'YYYY-MM-DD', time: 'HH:MM' | null } in Warsaw time */
export function localTime(value, params = '') {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})\d{2}(Z)?)?$/.exec(value || '');
  if (!m) return null;
  const date = `${m[1]}-${m[2]}-${m[3]}`;
  if (!m[4] || /VALUE=DATE(?!-)/.test(params)) return { date, time: null };
  if (!m[6]) return { date, time: `${m[4]}:${m[5]}` }; // TZID=Europe/Warsaw or floating
  const [d, t] = WARSAW.format(new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]))).split(' ');
  return { date: d, time: t };
}

function events(text) {
  const out = [];
  for (const block of String(text).replace(/\r?\n[ \t]/g, '').split('BEGIN:VEVENT').slice(1)) {
    const props = {};
    for (const line of block.split(/\r?\n/)) {
      const m = /^([A-Z-]+)((?:;[^:]*)?):(.*)$/.exec(line);
      if (m) (props[m[1]] ??= []).push({ params: m[2], value: m[3] });
    }
    out.push(props);
  }
  return out;
}

const weekday = (iso) => new Date(iso + 'T12:00:00Z').getUTCDay();

/** dates of a weekly or daily series from start, up to the last day, at most count of them */
function seriesDates(start, rule, last) {
  const r = Object.fromEntries(rule.split(';').map((p) => p.split('=')));
  const interval = +r.INTERVAL || 1;
  const until = r.UNTIL ? `${r.UNTIL.slice(0, 4)}-${r.UNTIL.slice(4, 6)}-${r.UNTIL.slice(6, 8)}` : null;
  const end = until && until < last ? until : last;
  let left = r.COUNT ? +r.COUNT : Infinity;
  const out = [];
  if (r.FREQ === 'DAILY') {
    for (let d = start; d <= end && left > 0; d = addDays(d, interval), left--) out.push(d);
    return out;
  }
  if (r.FREQ !== 'WEEKLY') return [start];
  const days = (r.BYDAY ? r.BYDAY.split(',') : [WEEKDAYS[weekday(start)]]).map((d) => WEEKDAYS.indexOf(d.slice(-2)));
  // weeks start on Monday
  let monday = addDays(start, -((weekday(start) + 6) % 7));
  while (monday <= end && left > 0) {
    for (let i = 0; i < 7 && left > 0; i++) {
      const d = addDays(monday, i);
      if (d < start || d > end || !days.includes(weekday(d))) continue;
      out.push(d);
      left--;
    }
    monday = addDays(monday, 7 * interval);
  }
  return out;
}

export function parse(text, today = todayWarsaw()) {
  const last = addDays(today, WINDOW_DAYS);
  const all = events(text);
  // moved or changed occurrences replace the series date they name
  const moved = new Set(
    all.filter((e) => e['RECURRENCE-ID']).map((e) => `${e.UID?.[0].value}|${localTime(e['RECURRENCE-ID'][0].value, e['RECURRENCE-ID'][0].params)?.date}`),
  );
  const out = [];
  for (const e of all) {
    const start = e.DTSTART && localTime(e.DTSTART[0].value, e.DTSTART[0].params);
    const title = unescape(e.SUMMARY?.[0].value).trim();
    if (!start || !title || e.STATUS?.[0].value === 'CANCELLED') continue;
    const uid = e.UID?.[0].value;
    const exdates = new Set((e.EXDATE || []).flatMap((x) => x.value.split(',').map((v) => localTime(v, x.params)?.date)));
    const rule = !e['RECURRENCE-ID'] && e.RRULE?.[0].value;
    const dates = (rule ? seriesDates(start.date, rule, last) : [start.date])
      .filter((d) => d >= today && d <= last && !exdates.has(d) && !(rule && moved.has(`${uid}|${d}`)));
    if (!dates.length) continue;
    // "Filia nr 18 Miejska Biblioteka Publiczna w Tychach, Konfederatów Barskich 17, 43-100 Tychy, Polska"
    const [place = '', street = ''] = unescape(e.LOCATION?.[0].value).split(',').map((s) => s.trim());
    const about = stripTags(unescape(e.DESCRIPTION?.[0].value)).slice(0, 200);
    const base = {
      source: 'bibliotekaTychy',
      title,
      time: start.time,
      venue: 'MBP Tychy',
      stage: place.replace(/\s*Miejska Biblioteka Publiczna w Tychach$/i, ''),
      note: '',
      address: street,
      city: 'Tychy',
      // the description names actors, art etc. too often to tell the category; it only tells kids' events
      category: libraryCategory(title),
      kids: KIDS_RE.test(`${title} ${about}`),
      // a school class booked in (no place given, "SP 36 kl. VI …") is closed to the public
      closed: !place || /\bkl\.\s|^SP\s?\d/i.test(title),
      url: PAGE,
      ticketUrl: null,
    };
    for (const date of dates) out.push({ ...base, date });
  }
  return out;
}

export async function fetchAll() {
  return parse(await fetchText(ICS));
}
