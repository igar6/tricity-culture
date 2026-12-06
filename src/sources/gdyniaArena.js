// Źródło: Polsat Plus Arena Gdynia (dawniej Gdynia Arena) – polsatplusarena.gdynia.pl/kalendarz-wydarzen/
// gdyniaarena.pl przekierowuje tutaj. Kalendarz w HTML ma daty, godziny i kategorie; linki do sprzedawców biletów
// są tylko na stronach wydarzeń, więc fetchAll czyta też strony najbliższych wydarzeń. API kalendarza
// (cal.gdyniasport.pl, Strapi) odpowiada 403.
import { fetchText, stripTags, decodeEntities, normTime, pool, mapCategory } from '../util.js';

const BASE = 'https://polsatplusarena.gdynia.pl';
export const meta = { id: 'gdyniaArena', name: 'Polsat Plus Arena Gdynia', url: `${BASE}/kalendarz-wydarzen/`, cities: ['gdynia'] };

// ile stron wydarzeń (najbliższych) czytać po linki do biletów
const MAX_DETAIL_PAGES = 20;

const CATEGORIES = { koncerty: 'koncert', sport: 'sport' };

export function parse(html) {
  const out = [];
  for (const art of html.split(/<article\s+class="event-calendar__event/).slice(1)) {
    const dates = /data-event_date='(\[[^']*\])'/.exec(art);
    const link = /class="event-calendar__title">\s*<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/.exec(art);
    if (!dates || !link) continue;
    let days;
    try {
      days = JSON.parse(dates[1]).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));
    } catch {
      continue;
    }
    const title = stripTags(link[2]);
    const rawType = stripTags(/event-calendar__category">([\s\S]*?)<\/span>/.exec(art)?.[1] || '');
    const excerpt = stripTags(/event-calendar__excerpt">([\s\S]*?)<\/div>/.exec(art)?.[1] || '');
    const time = normTime(/event-calendar__hour'>([^<]*)</.exec(art)?.[1]);
    const img = /<img[^>]*src="([^"]+)"/.exec(art);
    // wydarzenie kilkudniowe (np. 07–11.12) ma kilka dat o tej samej godzinie – osobny wpis na każdy dzień
    for (const date of days) {
      out.push({
        source: 'gdyniaArena',
        title,
        date,
        time,
        venue: 'Polsat Plus Arena Gdynia',
        stage: '',
        note: excerpt,
        address: 'ul. Kazimierza Górskiego 8',
        city: 'Gdynia',
        category: CATEGORIES[rawType.toLowerCase()] || mapCategory(rawType, `${title} ${excerpt}`),
        rawCategory: rawType,
        kids: /dzieci|rodzin/i.test(`${title} ${excerpt}`),
        url: decodeEntities(link[1]),
        ticketUrl: null,
        image: img ? decodeEntities(img[1]) : null,
      });
    }
  }
  return out;
}

/** Pierwszy link sprzedawcy z sekcji "Bilety" strony wydarzenia, inaczej null. */
export function parseTicketUrl(html) {
  const m = /class="event__tickets"[\s\S]*?<a\s+href="(https?:\/\/[^"]+)"/.exec(html);
  return m ? decodeEntities(m[1]) : null;
}

export async function fetchAll() {
  const events = parse(await fetchText(meta.url));
  const urls = [...new Set(events.map((e) => e.url))].slice(0, MAX_DETAIL_PAGES);
  const tickets = new Map();
  await pool(urls, 6, async (url) => {
    try {
      tickets.set(url, parseTicketUrl(await fetchText(url)));
    } catch {
      // brak strony wydarzenia nie psuje listy – karta zostaje bez przycisku Bilety
    }
  });
  for (const e of events) e.ticketUrl = tickets.get(e.url) || null;
  return events;
}
