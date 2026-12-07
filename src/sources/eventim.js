// Źródło: Eventim – eventim.pl. Strony miast renderuje skrypt, ale ich wyszukiwarka korzysta z publicznego API JSON:
// public-api.eventim.com/websearch/…/v2/productGroups?city_names=<miasto> zwraca grupy (trasy, spektakle)
// z terminami (products) – każdy z salą, miastem, datą i linkiem do zakupu. Ceny w tej odpowiedzi nie ma.
// Uwaga: www.eventim.pl zrywa połączenia curl (renegocjacja TLS); fetch z Node działa.
import { fetchText, prettyTitle, mapCategory, pool } from '../util.js';
import { canonicalCity, regionTowns } from '../region.js';

const API = 'https://public-api.eventim.com/websearch/search/api/exploration/v2/productGroups';
export const meta = {
  id: 'eventim', name: 'Eventim', url: 'https://www.eventim.pl/city/gdynia-1360/', urls: { slask: 'https://www.eventim.pl/city/katowice-373/' },
};

// najwyżej tyle stron (po 20 grup) na miejscowość
const MAX_PAGES = 3;

const searchUrl = (town, page) =>
  `${API}?webId=web__eventim-pl&language=pl&city_names=${encodeURIComponent(town)}&sort=DateAsc&page=${page}`;

export function parse(text) {
  return toEvents(JSON.parse(text));
}

function toEvents(data) {
  const out = [];
  for (const group of data.productGroups || []) {
    // kategorie grupy od ogólnej do szczegółowej, np. ["Koncerty", "Jazz"], ["Kultura", "Teatr"]
    const cats = (group.categories || []).map((c) => c.name);
    const rawCategory = cats.join('/');
    for (const p of group.products || []) {
      const live = p.typeAttributes?.liveEntertainment;
      const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(live?.startDate || '');
      const link = p.link || (p.url ? p.url.domain + p.url.path : '');
      if (!m || !link) continue;
      const title = prettyTitle((p.name || group.name || '').trim());
      if (!title) continue;
      const rawCity = live.location?.city || '';
      out.push({
        source: 'eventim',
        title,
        date: m[1],
        time: m[2],
        venue: live.location?.name || '',
        stage: '',
        note: '',
        address: '',
        city: canonicalCity(rawCity) || rawCity,
        // "Koncerty/Jazz" -> koncert; "Kultura/Teatr" -> teatr (ogólne "Kultura" pomijamy)
        category: mapCategory(cats.filter((c) => c !== 'Kultura').join(' '), title),
        rawCategory,
        kids: /dzieci|rodzin/i.test(rawCategory),
        url: link,
        ticketUrl: link,
        cancelled: /cancel/i.test(p.status || ''),
        image: group.imageUrl || null,
      });
    }
  }
  return out;
}

/** terminy jednej miejscowości, strona po stronie, najwyżej MAX_PAGES stron */
async function readTown(town) {
  const out = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const data = JSON.parse(await fetchText(searchUrl(town, page)));
    out.push(...toEvents(data));
    if (page >= (data.totalPages || 0)) break;
  }
  return out;
}

/** events of every town of the region (chip cities and Okolice); Trójmiasto by default */
export async function fetchAll(region) {
  return (await pool(regionTowns(region), 3, readTown)).flat();
}
