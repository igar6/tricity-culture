// Źródło: klub B90 w Gdańsku (teren Stoczni) – b90.pl/music_event/
// JSON-LD strony opisuje tylko samą stronę, nie wydarzenia; lista (HTML) ma dzień, miesiąc i rok, bez godziny.
// Link do biletów jest tylko na stronie wydarzenia, więc ticketUrl zostaje pusty.
import { fetchText, stripTags, decodeEntities, pad, prettyTitle } from '../util.js';

const BASE = 'https://www.b90.pl';
export const meta = { id: 'b90', name: 'B90', url: `${BASE}/music_event/`, cities: ['gdansk'] };

export function parse(html) {
  const out = [];
  for (const [, item] of html.matchAll(/<li class="event [^"]*">([\s\S]*?)<\/li>/g)) {
    const d = /event__date_day">\s*(\d{1,2})\.(\d{1,2})\.?\s*<\/h3>\s*<span class="event__date_year">\s*(\d{4})/.exec(item);
    const h = /<a href="([^"]+)" class="event__title">([\s\S]*?)<\/a>/.exec(item);
    if (!d || !h) continue;
    const loc = stripTags(/event__localization">([\s\S]*?)<\/span>/.exec(item)?.[1] || '');
    const desc = stripTags(/event_description">([\s\S]*?)<\/p>/.exec(item)?.[1] || '');
    out.push({
      source: 'b90',
      title: prettyTitle(stripTags(h[2])),
      date: `${d[3]}-${pad(d[2])}-${pad(d[1])}`,
      time: null,
      venue: 'B90',
      stage: loc,
      note: desc,
      address: 'ul. Elektryków',
      city: 'Gdańsk',
      category: 'koncert',
      kids: false,
      url: decodeEntities(h[1]),
      ticketUrl: null,
    });
  }
  return out;
}

export async function fetchAll() {
  return parse(await fetchText(meta.url));
}
