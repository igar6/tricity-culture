// Źródło: Opera Leśna w Sopocie – operalesna.pl/wydarzenia
// Scena sezonowa: poza latem lista bywa krótka albo pusta – to poprawny wynik.
import { fetchText, stripTags, decodeEntities, pad, mapCategory } from '../util.js';

export const meta = { id: 'operaLesna', name: 'Opera Leśna Sopot', url: 'https://operalesna.pl/wydarzenia/', cities: ['sopot'] };

export function parse(html) {
  const out = [];
  for (const [, item] of html.matchAll(/<article class="events__item[^"]*">([\s\S]*?)<\/article>/g)) {
    const d = /events__item--date">[^<]*?(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(item);
    const h = /<h3>\s*<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/.exec(item);
    if (!d || !h) continue;
    const time = /events__item--time[^>]*>\s*(\d{1,2}):(\d{2})/.exec(item);
    const cats = [...(/events__item--categories">([\s\S]*?)<\/div>/.exec(item)?.[1] || '').matchAll(/<span>([\s\S]*?)<\/span>/g)]
      .map((m) => stripTags(m[1]));
    const ticket = /<a href="([^"]+)" class="btn btn-ticket"/.exec(item);
    const title = stripTags(h[2]);
    const cat = mapCategory('', title);
    out.push({
      source: 'operaLesna',
      title,
      date: `${d[3]}-${pad(d[2])}-${pad(d[1])}`,
      time: time ? `${pad(time[1])}:${time[2]}` : null,
      venue: 'Opera Leśna',
      // "Klub pod Sceną" to osobna, mała scena; "Opera Leśna" w kategoriach to sama nazwa miejsca
      stage: cats.filter((c) => c !== 'Opera Leśna').join(', '),
      note: /events__item--free/.test(item) ? 'wydarzenie bezpłatne' : '',
      address: 'ul. Moniuszki 12',
      city: 'Sopot',
      // Opera Leśna to głównie koncerty; zwiedzanie z przewodnikiem zostaje "inne"
      category: cat === 'inne' && !/zwiedzan|spacer|przewodnik/i.test(title) ? 'koncert' : cat,
      kids: false,
      url: decodeEntities(h[1]),
      ticketUrl: ticket ? decodeEntities(ticket[1]) : null,
    });
  }
  return out;
}

export async function fetchAll() {
  return parse(await fetchText(meta.url));
}
