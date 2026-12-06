// Źródło: Dworek Sierakowskich (Towarzystwo Przyjaciół Sopotu) – tps-dworek.pl
// Strona nie ma kalendarza; wydarzenia to wpisy WordPressa (/wp-json/wp/v2/posts) z datą
// i godziną w tytule lub treści, np. "Czwartkowy Wieczór Muzyczny – 19.11.2026 | 18.00".
import { fetchText, stripTags, pad, normTime, mapCategory, MONTHS_GEN, todayWarsaw, addDays, daysBetween } from '../util.js';

const API = 'https://tps-dworek.pl/wp-json/wp/v2/posts';
// Koncerty, Czwartkowe Wieczory Muzyczne, Dobry Wieczór Piano, Spotkania i wykłady, Wystawy, Inne wydarzenia
const CAT_CONCERTS = [8, 9, 10];
const CAT_MEETINGS = 12;
const CAT_EXHIBITIONS = 11;
const CATEGORIES = [1, ...CAT_CONCERTS, CAT_EXHIBITIONS, CAT_MEETINGS];
export const meta = { id: 'dworekSierakowskich', name: 'Dworek Sierakowskich Sopot', url: 'https://tps-dworek.pl/', cities: ['sopot'] };

// wystawa trwająca tygodniami: jedna pozycja na dzień, od dziś, najwyżej tyle dni naprzód
const WINDOW_DAYS = 60;

function spanDays(start, end, today) {
  const from = start > today ? start : today;
  const last = addDays(today, WINDOW_DAYS);
  const to = end < last ? end : last;
  return from <= to ? daysBetween(from, to) : [];
}

const MONTH_NAMES = Object.keys(MONTHS_GEN).join('|');
const DATE_RE = new RegExp(`(?<![\\d.])(\\d{1,2})(?:\\.(\\d{1,2})\\.?|\\s+(${MONTH_NAMES}))(?:\\s*(\\d{4}|\\d{2}(?!\\d)))?`, 'gi');

/** Pierwsza data z rokiem w tekście ("19.11.2026", "21.11.26", "6.11. 2026") jako YYYY-MM-DD. */
function firstDate(s) {
  for (const m of s.matchAll(DATE_RE)) {
    const month = m[2] ? +m[2] : MONTHS_GEN[m[3].toLowerCase()];
    if (!m[4] || !month || month > 12 || +m[1] < 1 || +m[1] > 31) continue;
    const y = m[4].length === 2 ? 2000 + +m[4] : +m[4];
    return { iso: `${y}-${pad(month)}-${pad(m[1])}`, end: m.index + m[0].length };
  }
  return null;
}

// "5.01.202 7" – rok rozbity spacją w treści wpisu
const fixYear = (s) => s.replace(/\b(\d{3}) (\d)\b/g, '$1$2');

const timeIn = (s) =>
  normTime((/godz\w*\.?\s*(\d{1,2}[.:]\d{2})/i.exec(s) || /(?<![\d.])(\d{1,2}[.:]\d{2})(?![\d.])/.exec(s) || [])[1]);

export function parse(text, today = todayWarsaw()) {
  let posts;
  try {
    posts = JSON.parse(text);
  } catch {
    return [];
  }
  if (!Array.isArray(posts)) return [];
  const out = [];
  for (const p of posts) {
    const rawTitle = fixYear(stripTags(p.title?.rendered || ''));
    const body = fixYear(stripTags(p.content?.rendered || ''));
    if (!rawTitle || !p.link) continue;
    const cats = p.categories || [];
    const title = rawTitle.replace(/\s*[–|-]\s*\d{1,2}\.\s?\d{1,2}\.\s?\d{2,4}.*$/, '');
    const base = {
      source: 'dworekSierakowskich',
      title,
      venue: 'Dworek Sierakowskich',
      stage: '',
      note: '',
      address: 'ul. Czyżewskiego 12',
      city: 'Sopot',
      kids: /dzieci|rodzin/i.test(rawTitle),
      url: p.link,
      ticketUrl: null,
    };
    const start = firstDate(rawTitle) || firstDate(body);
    if (!start) continue;
    if (cats.includes(CAT_EXHIBITIONS) || /wystaw/i.test(title)) {
      const at = body.search(/czynna do/i);
      const endDate = (at >= 0 && firstDate(body.slice(at, at + 40))?.iso) || start.iso;
      for (const date of spanDays(start.iso, endDate, today)) {
        out.push({ ...base, date, time: null, startDate: start.iso, endDate, multiDay: endDate !== start.iso, category: 'wystawa' });
      }
      continue;
    }
    const time = timeIn(rawTitle + ' ' + body);
    const category = cats.some((c) => CAT_CONCERTS.includes(c))
      ? 'koncert'
      : cats.includes(CAT_MEETINGS)
        ? 'spotkanie'
        : mapCategory('', title);
    out.push({ ...base, date: start.iso, time, category });
  }
  return out;
}

export async function fetchAll() {
  return parse(await fetchText(`${API}?categories=${CATEGORIES.join(',')}&per_page=20&_fields=link,title,content,categories`));
}
