// Źródło: Muzeum Sopotu – muzeumsopotu.pl/kalendarium-wydarzen (bieżący miesiąc)
import { fetchText, stripTags, decodeEntities, pad, normTime, mapCategory, todayWarsaw, addDays, daysBetween } from '../util.js';

export const meta = { id: 'muzeumSopotu', name: 'Muzeum Sopotu', url: 'https://muzeumsopotu.pl/kalendarium-wydarzen/', cities: ['sopot'] };

// wystawa trwająca miesiącami: jedna pozycja na dzień, od dziś, najwyżej tyle dni naprzód
const WINDOW_DAYS = 60;

function spanDays(start, end, today) {
  const from = start > today ? start : today;
  const last = addDays(today, WINDOW_DAYS);
  const to = end < last ? end : last;
  return from <= to ? daysBetween(from, to) : [];
}

/** "07.12.26" -> "2026-12-07" */
function isoDate(s) {
  const m = /(\d{1,2})\.(\d{1,2})\.(\d{2,4})/.exec(s || '');
  if (!m) return null;
  const y = m[3].length === 2 ? `20${m[3]}` : m[3];
  return `${y}-${pad(m[2])}-${pad(m[1])}`;
}

export function parse(html, today = todayWarsaw()) {
  const out = [];
  const items = html.split(/<div class="l-event(?: full)?">/).slice(1);
  for (const item of items) {
    const h = /l-event__title">\s*<h3><a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/.exec(item);
    const dates = [...item.matchAll(/<time(?: class="([^"]*)")?>([\s\S]*?)<\/time>/g)];
    const days = dates.filter((t) => t[1] !== 'hour').map((t) => isoDate(stripTags(t[2]))).filter(Boolean);
    if (!h || !days.length) continue;
    const tag = stripTags(/class="c-tag">([\s\S]*?)<\/span>/.exec(item)?.[1] || '');
    const title = stripTags(h[2]);
    const base = {
      source: 'muzeumSopotu',
      title,
      venue: 'Muzeum Sopotu',
      stage: '',
      note: tag,
      address: 'ul. Poniatowskiego 8',
      city: 'Sopot',
      kids: /dzieci|rodzin/i.test(tag + ' ' + title),
      url: decodeEntities(h[1]),
      ticketUrl: null,
    };
    const [start, end = start] = days;
    if (/wystaw/i.test(tag) || end !== start) {
      for (const date of spanDays(start, end, today)) {
        out.push({ ...base, date, time: null, startDate: start, endDate: end, multiDay: end !== start, category: 'wystawa' });
      }
      continue;
    }
    const hour = dates.find((t) => t[1] === 'hour');
    out.push({ ...base, date: start, time: hour ? normTime(stripTags(hour[2])) : null, category: mapCategory(tag, title) });
  }
  return out;
}

export async function fetchAll() {
  return parse(await fetchText(meta.url));
}
