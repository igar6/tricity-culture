// Źródło: Państwowa Galeria Sztuki w Sopocie – pgs.pl (WordPress REST: /wp-json/wp/v2/posts)
// Lista wystaw na stronie nie ma dat, więc czytamy wpisy z API: kategoria „Wystawy aktualne”
// (zakres z „Czas trwania wystawy”) i „Wydarzenia” (termin z „Kiedy” / „Termin”).
import { fetchText, stripTags, pad, normTime, mapCategory, MONTHS_GEN, inferYear, todayWarsaw, addDays, daysBetween } from '../util.js';

const API = 'https://pgs.pl/wp-json/wp/v2/posts';
const FIELDS = '_fields=link,title,content,categories';
const CAT_CURRENT_EXHIBITIONS = 87;
const CAT_EVENTS = 73;
const CAT_EXHIBITIONS = 4;
export const meta = { id: 'pgs', name: 'Państwowa Galeria Sztuki Sopot', url: 'https://pgs.pl/wydarzenia/', cities: ['sopot'] };

// wystawa trwająca miesiącami: jedna pozycja na dzień, od dziś, najwyżej tyle dni naprzód
const WINDOW_DAYS = 60;

function spanDays(start, end, today) {
  const from = start > today ? start : today;
  const last = addDays(today, WINDOW_DAYS);
  const to = end < last ? end : last;
  return from <= to ? daysBetween(from, to) : [];
}

const MONTH_NAMES = Object.keys(MONTHS_GEN).join('|');
const DATE_RE = new RegExp(`(?<![\\d.])(\\d{1,2})(?:\\.(\\d{1,2})\\.?|\\s+(${MONTH_NAMES}))(?:\\s*(\\d{4}|\\d{2}(?!\\d)))?`, 'gi');

/** Daty w tekście: "4.12.2026", "22 października 2026", "22 października" (bez roku). */
function dateTokens(s) {
  const out = [];
  for (const m of s.matchAll(DATE_RE)) {
    const month = m[2] ? +m[2] : MONTHS_GEN[m[3].toLowerCase()];
    if (!month || month > 12 || +m[1] < 1 || +m[1] > 31) continue;
    const y = m[4] ? (m[4].length === 2 ? 2000 + +m[4] : +m[4]) : null;
    out.push({ d: +m[1], m: month, y, end: m.index + m[0].length });
  }
  return out;
}

const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;

function parseRange(s) {
  const [a, b] = dateTokens(s);
  if (!a || !b || !b.y) return null;
  let ay = a.y ?? b.y;
  if (!a.y && a.m > b.m) ay -= 1;
  return { start: iso(ay, a.m, a.d), end: iso(b.y, b.m, b.d) };
}

function parseWhen(text, title, today) {
  const at = text.search(/Kiedy|Termin\s*[:|]/);
  const region = at >= 0 ? text.slice(at, at + 140) : '';
  let tok = dateTokens(region)[0];
  // bez „Kiedy”: data z końca tytułu, godzina z „o godzinie 18:00” w treści
  const rest = tok ? region.slice(tok.end, tok.end + 80) : (/o godzinie\s*\d{1,2}[:.]\d{2}/.exec(text)?.[0] || '');
  if (!tok) tok = dateTokens(title).at(-1);
  if (!tok) return null;
  const date = tok.y && tok.y > 2000 ? iso(tok.y, tok.m, tok.d) : inferYear(tok.m, tok.d, today);
  const t = /(?:Godzina|godz\w*\.?)\s*[:|]?\s*(\d{1,2}[:.]\d{2})/i.exec(rest) || /(?<![\d.])(\d{1,2}:\d{2})(?![\d.])/.exec(rest);
  return { date, time: t ? normTime(t[1]) : null };
}

function category(title) {
  const c = mapCategory('', title);
  if (/warsztat/i.test(title)) return 'warsztaty';
  if (/spotkanie|debata|wykład|kultura na receptę/i.test(title)) return 'spotkanie';
  if (/spacer|oprowadzanie|wernisaż|finisaż/i.test(title)) return 'wystawa';
  return c === 'inne' ? 'wystawa' : c;
}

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
    const title = stripTags(p.title?.rendered || '');
    const body = stripTags(p.content?.rendered || '');
    if (!title || !p.link) continue;
    const base = {
      source: 'pgs',
      venue: 'Państwowa Galeria Sztuki',
      stage: '',
      note: '',
      address: 'Plac Zdrojowy 2',
      city: 'Sopot',
      kids: /dzieci|rodzin/i.test(title),
      url: p.link,
      ticketUrl: null,
    };
    if ((p.categories || []).includes(CAT_CURRENT_EXHIBITIONS)) {
      const at = body.search(/Czas trwania wystawy/i);
      const range = at >= 0 && parseRange(body.slice(at, at + 120));
      if (!range) continue;
      for (const date of spanDays(range.start, range.end, today)) {
        out.push({ ...base, title, date, time: null, startDate: range.start, endDate: range.end, multiDay: range.end !== range.start, category: 'wystawa' });
      }
      continue;
    }
    // komunikaty (godziny otwarcia itp.) nie mają terminu w tytule ani „Kiedy” – pomijamy
    const when = parseWhen(body, title, today);
    if (!when) continue;
    const short = title.replace(/\s*\|\s*\d{1,2}\.\d{1,2}\.\d{2,4}\s*$/, '');
    out.push({ ...base, title: short, date: when.date, time: when.time, category: category(short) });
  }
  return out;
}

export async function fetchAll() {
  const [exhibitions, events] = await Promise.all([
    fetchText(`${API}?categories=${CAT_CURRENT_EXHIBITIONS}&per_page=20&${FIELDS}`),
    fetchText(`${API}?categories=${CAT_EVENTS}&categories_exclude=${CAT_EXHIBITIONS},${CAT_CURRENT_EXHIBITIONS}&per_page=30&${FIELDS}`),
  ]);
  return [...parse(exhibitions), ...parse(events)];
}
