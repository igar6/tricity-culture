// Źródło: kalendarz imprez trojmiasto.pl.
// Każda strona zawiera bloki JSON-LD: Event + następujący po nim Article (z kategorią).
// Uwaga: lista "cały dzień" jest ucinana (~100 pozycji), a lista "dzień + miasto" do 20 pozycji
// bez paginacji. Kompletne dane daje dopiero zestaw "kategoria + dzień + miasto".
import { fetchText, decodeEntities, normTime, mapCategory, pool } from '../util.js';
import { TROJMIASTO, REGION_TOWNS } from '../region.js';

const MAX_PAGES = 6;
const CITIES = REGION_TOWNS;

/** id miasta w API -> fragment URL na trojmiasto.pl ("gdynia", "gda%C5%84sk", …) */
export const CITY_SLUGS = Object.fromEntries(
  Object.entries(TROJMIASTO).map(([key, name]) => [key, encodeURIComponent(name.toLowerCase())]),
);

/** kategoria trojmiasto.pl -> nasza kategoria (null = zgadnij z tytułu) */
const CATEGORIES = {
  spektakle: 'teatr',
  koncerty: 'koncert',
  'film-kino': 'film',
  'wystawy-spotkania': null,
  'imprezy-rozrywkowe': 'rozrywka',
  okolicznosciowe: 'okolicznościowe',
  kulinaria: 'kulinaria',
  'sport-rekreacja': 'sport',
  'targi-konferencje': 'targi',
};

export const meta = { id: 'trojmiasto', name: 'trojmiasto.pl', url: 'https://www.trojmiasto.pl/imprezy/' };

function listUrl(cat, day, city, page) {
  return `https://www.trojmiasto.pl/imprezy/${cat}/dzien,${day},miasto,${CITY_SLUGS[city]}.html` + (page ? `?strona=${page}` : '');
}

function parseLd(html) {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  const out = [];
  for (const [, raw] of blocks) {
    let d;
    try { d = JSON.parse(raw); } catch { continue; }
    if (d?.['@type'] === 'Event') out.push({ event: d });
    else if (d?.['@type'] === 'Article' && out.length && out.at(-1).event.name === d.headline) {
      out.at(-1).article = d;
    }
  }
  return out;
}

/** url -> czysty tytuł z listy HTML (JSON-LD ma tytuł doklejony do miejsca i daty) */
function htmlTitles(html) {
  const map = new Map();
  for (const m of html.matchAll(/<a class="event__item__title" href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
    map.set(decodeEntities(m[1]), decodeEntities(m[2]).replace(/\s+/g, ' ').trim());
  }
  return map;
}

function cityOf(ev) {
  const loc = ev.location || {};
  const addr = typeof loc.address === 'object' ? loc.address.addressLocality || '' : String(loc.address || '');
  const parts = addr.split(',').map((s) => s.trim());
  for (const p of parts) if (CITIES.includes(p)) return p;
  for (const c of CITIES) if (ev.name?.includes(` ${c} `) || ev.name?.includes(`, ${c}`)) return c;
  return parts[1] || '';
}

function streetOf(ev) {
  const a = ev.location?.address;
  if (!a || typeof a !== 'object') return '';
  const parts = String(a.streetAddress || '').split(',').map((s) => s.trim());
  return parts.slice(2).join(', ');
}

/** "…, godz. 15:00, 18:00" -> [{start:'15:00'}, {start:'18:00'}]; "godz. 12:00 - 16:00" -> [{start, end}] */
function timesFromName(name) {
  const m = /godz\.\s*([0-9:.,\s\-–]+)/.exec(name);
  if (!m) return [{ start: null, end: null }];
  return m[1]
    .split(',')
    .map((chunk) => {
      const [a, b] = chunk.split(/[-–]/);
      return { start: normTime(a), end: normTime(b) };
    })
    .filter((t) => t.start);
}

function cleanTitle(ev, titles) {
  const t = titles.get(ev.url);
  if (t) return t;
  const venue = ev.location?.name;
  const idx = venue ? ev.name.lastIndexOf(', ' + venue) : -1;
  if (idx > 0) return ev.name.slice(0, idx);
  return ev.name.replace(/,[^,]*\d{1,2}\s+[a-ząćęłńóśźż]+\s+\d{4}.*$/i, '');
}

function categoryFor(cat, section, title) {
  if (CATEGORIES[cat]) return CATEGORIES[cat];
  const c = mapCategory(section, title);
  return ['spotkanie', 'warsztaty', 'dzieci'].includes(c) ? c : 'wystawa';
}

function parseDay(html, day, cat, city) {
  const titles = htmlTitles(html);
  const out = [];
  for (const { event: ev, article } of parseLd(html)) {
    const start = ev.startDate?.slice(0, 10);
    const end = ev.endDate?.slice(0, 10) || start;
    // strona dnia pokazuje też wyróżnione imprezy z innych dni – odrzucamy je
    if (!start || day < start || day > end) continue;
    const multiDay = end !== start;
    const section = article?.articleSection || '';
    const keywords = article?.keywords || '';
    const title = cleanTitle(ev, titles);
    const offer = Array.isArray(ev.offers) ? ev.offers[0] : ev.offers;
    const price = offer?.price != null && offer.price !== '' ? Number(offer.price) : null;
    const cancelled = /Cancelled/i.test(ev.eventStatus || '');
    for (const t of timesFromName(ev.name)) {
      out.push({
        source: 'trojmiasto',
        title,
        date: day,
        time: t.start,
        endTime: t.end,
        startDate: start,
        endDate: end,
        multiDay,
        recurring: /w każd[ąy]/i.test(ev.name),
        // "Trójmiasto" oznacza brak konkretnego miejsca (plener, wiele lokalizacji)
        venue: (ev.location?.name || '').replace(/\s+/g, ' ').trim().replace(/^Trójmiasto$/, ''),
        address: streetOf(ev),
        city: cityOf(ev) || TROJMIASTO[city],
        category: categoryFor(cat, section, title),
        rawCategory: section,
        kids: /dla dzieci|imprezy dla dzieci/i.test(keywords) || section === 'dla dzieci',
        price,
        url: ev.url,
        ticketUrl: offer?.url || null,
        image: ev.image || null,
        cancelled,
      });
    }
  }
  return out;
}

async function fetchList(cat, day, city) {
  const events = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const html = await fetchText(listUrl(cat, day, city, page));
    events.push(...parseDay(html, day, cat, city));
    const rawCount = (html.match(/"@type":"Event"/g) || []).length;
    const pages = [...html.matchAll(/[?&]strona=(\d+)/g)].map((m) => +m[1]);
    const lastPage = pages.length ? Math.max(...pages) : 0;
    if (rawCount === 0 || page >= lastPage) break;
  }
  return events;
}

async function fetchDay(day, city) {
  const lists = await pool(Object.keys(CATEGORIES), 3, (cat) => fetchList(cat, day, city));
  // to samo wydarzenie bywa w kilku kategoriach – zostawiamy pierwsze wystąpienie
  const seen = new Set();
  return lists.flat().filter((e) => {
    const k = `${e.url}|${e.date}|${e.time}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/**
 * cache: obiekt { get(key), set(key, value) } – każdy dzień i miasto trzymamy osobno.
 * Nieudany dzień/miasto jest logowany i pomijany (bez zapisu do cache); błąd tylko, gdy zawiodły wszystkie.
 */
export async function fetchRange(days, cities, cache) {
  const jobs = days.flatMap((day) => cities.filter((c) => Object.hasOwn(CITY_SLUGS, c)).map((city) => ({ day, city })));
  const errors = [];
  const results = await pool(jobs, 2, async ({ day, city }) => {
    const key = `trojmiasto:${city}:${day}`;
    const hit = cache.get(key);
    if (hit) return hit;
    try {
      const ev = await fetchDay(day, city);
      cache.set(key, ev);
      return ev;
    } catch (err) {
      errors.push(err);
      console.error(`[trojmiasto] ${city} ${day}:`, err.message);
      return [];
    }
  });
  if (jobs.length && errors.length === jobs.length) {
    throw new Error(`wszystkie dni nieudane (${jobs.length}): ${errors[0].message}`);
  }
  return results.flat();
}
