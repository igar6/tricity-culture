// Źródło: Muzeum Miasta Gdyni – muzeumgdynia.pl
// Wydarzenia: wewnętrzne API wp-json/custom/v1/events (JSON); wystawy: strona muzeumgdynia.pl/wystawa/ (HTML).
import { fetchText, stripTags, decodeEntities, pad, todayWarsaw, addDays, mapCategory } from '../util.js';

const BASE = 'https://muzeumgdynia.pl';
const EVENTS_API = `${BASE}/wp-json/custom/v1/events`;
export const meta = { id: 'muzeumGdyni', name: 'Muzeum Miasta Gdyni', url: `${BASE}/wystawa/`, cities: ['gdynia'] };

// trwająca wystawa trafia na każdy dzień od dziś, ale najwyżej tyle dni naprzód (filtr dat działa na polu `date`)
const HORIZON_DAYS = 62;

const PLACE = { venue: 'Muzeum Miasta Gdyni', address: 'ul. Zawiszy Czarnego 1', city: 'Gdynia' };

/** Dni wystawy od max(początek, dziś) do min(koniec, dziś + HORIZON_DAYS). */
function exhibitionDays(start, end, today) {
  const out = [];
  const last = end < addDays(today, HORIZON_DAYS) ? end : addDays(today, HORIZON_DAYS);
  for (let d = start > today ? start : today; d <= last; d = addDays(d, 1)) out.push(d);
  return out;
}

/** "4.07.2026 – 28.02.2027" albo "18.02 – 31.12.2026" (rok początku jak końca) -> { start, end } */
function parseRange(text) {
  const m = /(\d{1,2})\.(\d{1,2})(?:\.(\d{4}))?\s*[–-]\s*(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(text);
  if (!m) return null;
  const end = `${m[6]}-${pad(m[5])}-${pad(m[4])}`;
  let start = `${m[3] || m[6]}-${pad(m[2])}-${pad(m[1])}`;
  if (!m[3] && start > end) start = `${+m[6] - 1}-${pad(m[2])}-${pad(m[1])}`;
  return { start, end };
}

function parseExhibitions(html, today) {
  const out = [];
  for (const col of html.split('singleWystawaCol').slice(1)) {
    const link = /<a href="([^"]+)"/.exec(col);
    const range = parseRange(stripTags(/<h2 class="date">([\s\S]*?)<\/h2>/.exec(col)?.[1] || ''));
    const title = stripTags(/class="wtitle">([\s\S]*?)<\/h1>/.exec(col)?.[1] || '');
    if (!link || !range || !title) continue;
    for (const date of exhibitionDays(range.start, range.end, today)) {
      out.push({
        source: 'muzeumGdyni',
        title,
        date,
        time: null,
        startDate: range.start,
        endDate: range.end,
        multiDay: true,
        ...PLACE,
        category: 'wystawa',
        kids: false,
        url: decodeEntities(link[1]),
        ticketUrl: null,
      });
    }
  }
  return out;
}

function parseEvents(json) {
  let list;
  try {
    list = JSON.parse(json);
  } catch {
    return [];
  }
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const ev of list) {
    // API podaje czas lokalny z błędnym sufiksem "+00:00" ("18:00+00:00" to wydarzenie o 18:00) – bierzemy samą godzinę
    const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(ev?.date || '');
    const title = stripTags(ev?.title || '');
    if (!m || !title || !ev.url) continue;
    out.push({
      source: 'muzeumGdyni',
      title,
      date: m[1],
      time: m[2] === '00:00' ? null : m[2],
      ...PLACE,
      category: mapCategory('', title),
      kids: /dzieci|rodzin/i.test(title),
      url: ev.url,
      ticketUrl: null,
      image: ev.image || null,
      cancelled: /cancel|odwoł/i.test(ev.status || ''),
    });
  }
  return out;
}

/** Wystawy ze strony HTML i wydarzenia z JSON-u API. */
export function parse(exhibitionsHtml, eventsJson = '[]', today = todayWarsaw()) {
  return [...parseEvents(eventsJson), ...parseExhibitions(exhibitionsHtml, today)];
}

export async function fetchAll() {
  const [html, json] = await Promise.all([fetchText(meta.url), fetchText(EVENTS_API)]);
  return parse(html, json);
}
