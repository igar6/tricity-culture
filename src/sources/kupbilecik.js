// Źródło: KupBilecik – kupbilecik.pl. Bez JSON-LD wydarzeń i bez API, ale lista wyników wyszukiwarki
// (/pl/search?qc=<id miasta>&qcd=<promień km>) jest w HTML: tytuł, data (<time datetime>), miasto, miejsce, rodzaje.
// Strony miast (/pl/city/…) pokazują promień 50 km – Gdańsk i Gdynia dają tę samą, przemieszaną listę – więc czytamy
// wyszukiwarkę z promieniem 5 km. Ceny na liście nie ma.
import { fetchText, stripTags, decodeEntities, mapCategory, pool } from '../util.js';
import { canonicalCity, regionOf } from '../region.js';

const BASE = 'https://www.kupbilecik.pl';
export const meta = {
  id: 'kupbilecik', name: 'KupBilecik', url: `${BASE}/pl/city/113/gdynia`, urls: { slask: `${BASE}/pl/city/61/katowice` },
};

/** KupBilecik city ids of Trójmiasto; every region's ids live in the region registry (src/region.js) */
export const CITY_IDS = regionOf('trojmiasto').kupbilecik;

// promień wyszukiwania w km i najwyżej tyle stron (po 20 kart) na miejscowość
const RADIUS_KM = 5;
const MAX_PAGES = 3;

const searchUrl = (id, page) => `${BASE}/pl/search?qc=${id}&qcd=${RADIUS_KM}&page=${page}`;

const CARD = /<div class="[^"]*\bkb-search-list">/;

/** napisy statusu z karty (span-y, nie linki rodzajów) -> notatka */
const STATUS = { 'sold out': 'wyprzedane', 'ostatnie bilety': 'ostatnie bilety' };

export function parse(html) {
  const out = [];
  for (const card of html.split(CARD).slice(1)) {
    const head = /<h2[^>]*>\s*<a\s+href="(\/pl\/event\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/.exec(card);
    const when = /<time datetime="([^"]+)"/.exec(card);
    if (!head || !when) continue;
    // "2026-12-06T18&#x3A;30&#x3A;00&#x2B;01&#x3A;00" -> czas lokalny przed strefą
    const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(decodeEntities(when[1]));
    if (!m) continue;
    const title = stripTags(head[2]);
    const rawCity = stripTags(/<a href="\/pl\/city\/[^"]*"[^>]*>([\s\S]*?)<\/a>/.exec(card)?.[1] || '');
    const venue = stripTags(/<a href="\/pl\/place\/[^"]*"[^>]*>([\s\S]*?)<\/a>/.exec(card)?.[1] || '');
    const tagsHtml = /kb-search-list-in-tags[^>]*>([\s\S]*?)<\/div>/.exec(card)?.[1] || '';
    const kinds = [...tagsHtml.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)].map((t) => stripTags(t[1]));
    const labels = [...tagsHtml.matchAll(/<span\b[^>]*>([\s\S]*?)<\/span>/g)].map((t) => stripTags(t[1]).toLowerCase());
    const link = BASE + decodeEntities(head[1]);
    const rawCategory = kinds.join(', ');
    out.push({
      source: 'kupbilecik',
      title,
      date: m[1],
      time: m[2],
      venue,
      stage: '',
      note: labels.map((l) => STATUS[l]).filter(Boolean).join(', '),
      address: '',
      city: canonicalCity(rawCity) || rawCity,
      category: mapCategory(rawCategory, title),
      rawCategory,
      kids: /dzieci|rodzin/i.test(rawCategory),
      url: link,
      ticketUrl: link,
    });
  }
  return out;
}

/** karty jednej miejscowości, strona po stronie, najwyżej MAX_PAGES stron */
async function readTown(id) {
  const out = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const html = await fetchText(searchUrl(id, page));
    out.push(...parse(html));
    if (!html.includes(`page=${page + 1}#eventsList`)) break;
  }
  return out;
}

/** cards of every town of the region by its KupBilecik id; Trójmiasto by default */
export async function fetchAll(region) {
  const all = (await pool(Object.values(regionOf(region).kupbilecik), 3, readTown)).flat();
  // promienie sąsiednich miejscowości (Gdynia–Sopot–Rumia) się nakładają: ten sam termin tylko raz
  const seen = new Set();
  return all.filter((e) => {
    const key = `${e.ticketUrl} ${e.date} ${e.time}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
