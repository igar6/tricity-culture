// Źródło: Gdyńskie Centrum Filmowe (kino studyjne) – gcf.org.pl/kino-studyjne/repertuar
// Strona repertuaru zawiera cały program kina (każdy seans z datą, godziną, salą i linkiem do biletu
// w systemie bilet.gcf.org.pl), więc czytamy ją zamiast osobnego API – WordPress kina nie udostępnia seansów w wp-json.
import { fetchText, stripTags, decodeEntities, prettyTitle } from '../util.js';

const BASE = 'https://gcf.org.pl';
export const meta = { id: 'gcf', name: 'Gdyńskie Centrum Filmowe', url: `${BASE}/kino-studyjne/repertuar/`, cities: ['gdynia'] };

export function parse(html) {
  const out = [];
  for (const film of html.split('<div class="film-width">').slice(1)) {
    const name = /<div class="font-bold">([\s\S]*?)<\/div>/.exec(film);
    const link = /<a href="([^"]*\/repertuar\/[^"]+)"/.exec(film);
    if (!name) continue;
    const title = prettyTitle(stripTags(name[1]));
    const url = link ? new URL(decodeEntities(link[1]), BASE).href : meta.url;
    const kids = /kino dzieci|dla dzieci/i.test(title);
    for (const proj of film.split('<div class="projection">').slice(1)) {
      const stage = stripTags(/projection-location">([\s\S]*?)<\/div>/.exec(proj)?.[1] || '');
      for (const [, href, date, time] of proj.matchAll(/<a[^>]*?href="([^"]+)"[^>]*?data-date="(\d{4}-\d{2}-\d{2})" data-hour="(\d{2}:\d{2})"/g)) {
        out.push({
          source: 'gcf',
          title,
          date,
          time,
          venue: 'Gdyńskie Centrum Filmowe',
          stage,
          address: 'pl. Grunwaldzki 2',
          city: 'Gdynia',
          category: 'film',
          kids,
          url,
          ticketUrl: decodeEntities(href),
        });
      }
    }
  }
  return out;
}

export async function fetchAll() {
  return parse(await fetchText(meta.url));
}
