// Źródło: Polska Filharmonia Bałtycka – filharmonia.gda.pl/repertuar (Event Booking, po 10 wydarzeń na stronę).
import { fetchText, stripTags, decodeEntities, pad, normTime, prettyTitle, mapCategory } from '../util.js';

const BASE = 'https://filharmonia.gda.pl';
export const meta = { id: 'filharmonia', name: 'Polska Filharmonia Bałtycka', url: `${BASE}/repertuar`, cities: ['gdansk'] };

const MAX_PAGES = 4;
const PER_PAGE = 10;

export function parse(html) {
  const out = [];
  for (const item of html.split(/<div class="eb-category-\d+ eb-event-container">/).slice(1)) {
    const title = /<a class="eb-event-title" href="([^"]+)">([\s\S]*?)<\/a>/.exec(item);
    // "niedziela, 6/12/2026, <span class="eb-time">12:00</span>"
    const d = /eb-event-date-info[\s\S]*?(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(item);
    if (!title || !d) continue;
    const time = /<span class="eb-time">([^<]*)<\/span>/.exec(item);
    const place = /fa-map-marker"><\/i>([\s\S]*?)<\/div>/.exec(item);
    // sala z odnośnikiem do mapy to miejsce zewnętrzne (koncerty wyjazdowe, np. w Gniewinie) – pomijamy
    if (place && /eb-colorbox-map/.test(place[1])) continue;
    const ticket = /eb-external-registration-link" href="([^"]+)"/.exec(item);
    const name = prettyTitle(stripTags(title[2]));
    const cat = mapCategory('', name);
    out.push({
      source: 'filharmonia',
      title: name,
      date: `${d[3]}-${pad(d[2])}-${pad(d[1])}`,
      time: normTime(time?.[1]),
      venue: 'Polska Filharmonia Bałtycka',
      stage: place ? stripTags(place[1]) : '',
      note: '',
      address: 'ul. Ołowianka 1',
      city: 'Gdańsk',
      category: cat === 'inne' ? 'koncert' : cat,
      kids: /familij|dzieci|edukacyjn/i.test(name),
      url: BASE + decodeEntities(title[1]),
      ticketUrl: ticket ? decodeEntities(ticket[1]) : null,
    });
  }
  return out;
}

export async function fetchAll() {
  const out = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const html = await fetchText(page ? `${meta.url}?layout=timeline&start=${page * PER_PAGE}` : meta.url);
    out.push(...parse(html));
    if (!html.includes(`start=${(page + 1) * PER_PAGE}"`) && !html.includes(`start=${(page + 1) * PER_PAGE}&`)) break;
  }
  return out;
}
