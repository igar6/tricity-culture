// Źródło: eBilet – ebilet.pl. Strony miast renderuje Angular, ale wyszukiwarka ma własne API JSON:
// /api/TitleListing/Search?city=…&currentTab=3 zwraca terminy (zakładka "Terminy wydarzeń") z miejscem i miastem.
// Ceny w tej odpowiedzi nie ma.
import { fetchText, prettyTitle, mapCategory, pool } from '../util.js';
import { canonicalCity, regionTowns } from '../region.js';

const BASE = 'https://www.ebilet.pl';
// urls: footer link per region (the city page of the site); url is the Trójmiasto default
export const meta = { id: 'ebilet', name: 'eBilet', url: `${BASE}/miasto/gdynia`, urls: { slask: `${BASE}/miasto/katowice` } };

const PAGE_SIZE = 100;
// najwyżej tyle stron na miejscowość (Gdańsk ma kilkaset terminów; sort=0 – od najbliższych)
const MAX_PAGES = 3;

const searchUrl = (town, page) =>
  `${BASE}/api/TitleListing/Search?city=${encodeURIComponent(town)}&currentTab=3&sort=0&size=${PAGE_SIZE}&top=${page * PAGE_SIZE}`;

export function parse(text) {
  return toEvents(JSON.parse(text));
}

function toEvents(data) {
  const out = [];
  for (const ev of data.events || []) {
    // "2026-12-11T18:30:00+01:00" – czas lokalny przed strefą
    const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(ev.date || '');
    if (!m || !ev.title) continue;
    const addr = ev.address || {};
    const title = prettyTitle(ev.title.trim());
    const rawCategory = [ev.categorySlug, ev.subcategorySlug].filter(Boolean).join('/');
    const page = `${BASE}/${ev.categorySlug}/${ev.subcategorySlug}/${ev.titleSlug}`;
    out.push({
      source: 'ebilet',
      title,
      date: m[1],
      time: m[2] === '00:00' ? null : m[2],
      venue: addr.namePlace || '',
      stage: '',
      note: ev.soldOut ? 'wyprzedane' : '',
      address: addr.street || '',
      city: canonicalCity(addr.city) || addr.city || '',
      category: mapCategory(rawCategory.replace(/-/g, ' '), title),
      rawCategory,
      kids: /rodzina|dzieci/.test(rawCategory),
      url: page,
      ticketUrl: page,
      image: ev.imageLandscape || null,
    });
  }
  return out;
}

/** terminy jednej miejscowości, strona po stronie, najwyżej MAX_PAGES stron */
async function readTown(town) {
  const out = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const data = JSON.parse(await fetchText(searchUrl(town, page)));
    const events = data.events || [];
    out.push(...toEvents(data));
    if (events.length < PAGE_SIZE || (page + 1) * PAGE_SIZE >= (data.eventsCount || 0)) break;
  }
  return out;
}

/** events of every town of the region (chip cities and Okolice); Trójmiasto by default */
export async function fetchAll(region) {
  return (await pool(regionTowns(region), 3, readTown)).flat();
}
