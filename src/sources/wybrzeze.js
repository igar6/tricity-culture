// Źródło: Teatr Wybrzeże – teatrwybrzeze.pl/repertuar (dwa miesiące na jednej stronie).
// Sceny w Gdańsku i Scena Kameralna w Sopocie: miasto ustalane osobno dla każdego przedstawienia.
import { fetchText, stripTags, decodeEntities, normTime, prettyTitle, mapCategory } from '../util.js';
import { canonicalCity } from '../region.js';

const BASE = 'https://teatrwybrzeze.pl';
export const meta = { id: 'wybrzeze', name: 'Teatr Wybrzeże', url: `${BASE}/repertuar`, cities: ['gdansk', 'sopot'] };

const ADDRESS = {
  'Scena Kameralna': 'ul. Bohaterów Monte Cassino 55/57',
  'Duża Scena': 'Targ Węglowy 1',
  'Scena Malarnia': 'ul. Św. Ducha 2',
  'Stara Apteka': 'ul. Długie Ogrody 34',
};

export function parse(html) {
  const out = [];
  for (const [, item] of html.matchAll(/<article[^>]*>([\s\S]*?)<\/article>/g)) {
    const when = /dateTime="(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})"/.exec(item);
    const link = /<h3[^>]*>\s*<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/.exec(item);
    if (!when || !link) continue;
    // "<span>Scena Kameralna</span><span>|</span><span>Sopot</span>"
    const place = /<p[^>]*><span[^>]*>([^<]*)<\/span><span[^>]*>\|<\/span><span>([^<]*)<\/span><\/p>/.exec(item);
    const stage = place ? stripTags(place[1]) : '';
    const city = (place && canonicalCity(place[2])) || (stage === 'Scena Kameralna' ? 'Sopot' : 'Gdańsk');
    const note = /<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/.exec(item);
    const ticket = /href="(https:\/\/bilety\.teatrwybrzeze\.pl[^"]+)"/.exec(item);
    const title = prettyTitle(stripTags(link[2]));
    const path = decodeEntities(link[1]);
    out.push({
      source: 'wybrzeze',
      title,
      date: when[1],
      time: normTime(when[2]),
      venue: 'Teatr Wybrzeże',
      stage,
      note: note ? stripTags(note[1]) : '',
      address: ADDRESS[stage] || '',
      city,
      category: path.startsWith('/spektakle/') ? 'teatr' : mapCategory('', title),
      kids: false,
      url: path.startsWith('http') ? path : BASE + path,
      ticketUrl: ticket ? decodeEntities(ticket[1]) : null,
    });
  }
  return out;
}

export async function fetchAll() {
  return parse(await fetchText(meta.url));
}
