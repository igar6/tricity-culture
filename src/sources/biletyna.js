// Źródło: Biletyna – biletyna.pl. Strona miasta (np. /Gdynia) ma JSON-LD tylko dla pierwszych 36 terminów;
// lista doczytuje się z /ajax/events?params[ct]=<id miasta>&page=N&ipp=36 (JSON z ceną "od", salą i miastem).
import { fetchText, mapCategory, pool } from '../util.js';
import { canonicalCity } from '../region.js';

const BASE = 'https://biletyna.pl';
export const meta = { id: 'biletyna', name: 'Biletyna', url: `${BASE}/Gdynia` };

/** identyfikatory miast Biletyny (data-ajax_params stron miast), sprawdzone 2026-12-06 */
export const CITY_IDS = {
  Gdynia: 69,
  Gdańsk: 7,
  Sopot: 37,
  Rumia: 32,
  Reda: 418,
  Wejherowo: 97,
  'Pruszcz Gdański': 92,
  Kosakowo: 1122,
  Żukowo: 1732,
};

const PAGE_SIZE = 36;
// najwyżej tyle stron na miejscowość
const MAX_PAGES = 3;

const listUrl = (ct, page) => `${BASE}/ajax/events?params%5Bct%5D=${ct}&page=${page}&ipp=${PAGE_SIZE}`;

export function parse(text) {
  return toEvents(JSON.parse(text));
}

function toEvents(data) {
  const out = [];
  // "events" to obiekt {"0": {...}, "1": {...}}; pusta strona – {}
  for (const ev of Object.values(data.events || {})) {
    const m = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})/.exec(ev.event_date || '');
    if (!m || !ev.artist_name || !ev.v2_artist_seo_url) continue;
    const rawCity = ev.event_hall_city || ev.hall_city || '';
    // pierwszy człon adresu to rodzaj: /koncert/…, /spektakl/…, /kabaret/…, /inne/…
    const kind = ev.v2_artist_seo_url.split('/')[1] || '';
    const link = `${BASE}${ev.v2_artist_seo_url}?eid=${ev.event_id}`;
    const price = Number(ev.event_min_price);
    out.push({
      source: 'biletyna',
      title: ev.artist_name.trim(),
      date: m[1],
      time: m[2],
      venue: ev.hall_full_name || ev.search_hall_name || '',
      stage: '',
      note: (ev.event_title || '').trim(),
      address: '',
      city: canonicalCity(rawCity) || rawCity,
      category: mapCategory(kind, ev.artist_name),
      rawCategory: kind,
      kids: /dzieci|bajk/i.test(`${kind} ${ev.artist_name}`),
      url: link,
      ticketUrl: link,
      // "1" zł pojawia się przy pojedynczych terminach spektakli, które w innych terminach kosztują ~100 zł –
      // to nie jest cena biletu, więc traktujemy ją jak brak ceny
      price: price > 1 ? price : null,
      image: ev.artist_thumbnail_url ? BASE + ev.artist_thumbnail_url : null,
    });
  }
  return out;
}

/** terminy jednej miejscowości, strona po stronie, najwyżej MAX_PAGES stron */
async function readTown(ct) {
  const out = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const data = JSON.parse(await fetchText(listUrl(ct, page)));
    out.push(...toEvents(data));
    if (Object.keys(data.events || {}).length < PAGE_SIZE) break;
  }
  return out;
}

export async function fetchAll() {
  return (await pool(Object.values(CITY_IDS), 3, readTown)).flat();
}
