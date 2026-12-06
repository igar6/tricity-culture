// Źródło: Nadbałtyckie Centrum Kultury w Gdańsku – nck.org.pl/pl/kalendarium
// Strona (HTML, Drupal) nie ma JSON-LD; kafelek ma datę DD/MM/RRRR, miejsce, tagi i opis "Termin: …, godz. HH:MM".
// Kalendarium obejmuje też wydarzenia NCK w innych miastach Pomorza – zostają tylko te w gdańskich siedzibach.
import { fetchText, stripTags, decodeEntities, normTime, prettyTitle, mapCategory } from '../util.js';

const BASE = 'https://www.nck.org.pl';
export const meta = { id: 'nck', name: 'Nadbałtyckie Centrum Kultury', url: `${BASE}/pl/kalendarium`, cities: ['gdansk'] };

/** najwyżej tyle stron kalendarium (15 wydarzeń na stronę, od najpóźniejszych) */
const PAGES = 2;

/** siedziby NCK w Gdańsku: scena i adres */
const PLACES = [
  { re: /[sś]w\.?\s*Jana/i, stage: 'Centrum św. Jana', address: 'ul. Świętojańska 50' },
  { re: /Ratusz/i, stage: 'Ratusz Staromiejski', address: 'ul. Korzenna 33/35' },
];

export function parse(html) {
  const out = [];
  for (const [, item] of html.matchAll(/<article[^>]*c-event--teaser[^>]*>([\s\S]*?)<\/article>/g)) {
    const d = /c-event--teaser__date">\s*(\d{2})\/(\d{2})\/(\d{4})/.exec(item);
    const h = /<h2>\s*<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/.exec(item);
    if (!d || !h) continue;
    const placeM = /field--name-field-event-place[^>]*>([\s\S]*?)<\/div>/.exec(item);
    const place = placeM ? stripTags(placeM[1]) : '';
    const desc = stripTags(/c-event--teaser__desc">([\s\S]*?)<\/div>\s*<\/div>/.exec(item)?.[1] || '');
    const where = place + ' ' + (/Miejsce wydarzenia:\s*(.*?)(?:Wstęp:|$)/.exec(desc)?.[1] || '');
    const seats = PLACES.filter((p) => p.re.test(where));
    if (!seats.length && !/Gdańsk/i.test(where)) continue; // wydarzenie NCK poza Gdańskiem
    const tags = [...item.matchAll(/<li>([^<]*)<\/li>/g)].map((m) => stripTags(m[1]));
    const title = prettyTitle(stripTags(h[2]));
    out.push({
      source: 'nck',
      title,
      date: `${d[3]}-${d[2]}-${d[1]}`,
      time: normTime(/godz\.\s*(\d{1,2}[.:]\d{2})/.exec(desc)?.[1]),
      venue: 'Nadbałtyckie Centrum Kultury',
      stage: seats.map((p) => p.stage).join(', '),
      note: tags.filter((t) => /bezpłatn|płatn/i.test(t)).join(', '),
      address: seats.length === 1 ? seats[0].address : '',
      city: 'Gdańsk',
      category: mapCategory(tags.join(' '), title),
      kids: tags.some((t) => /dzieci|rodzin/i.test(t)),
      url: BASE + decodeEntities(h[1]),
      ticketUrl: null,
    });
  }
  return out;
}

export async function fetchAll() {
  const out = [];
  for (let page = 0; page < PAGES; page++) {
    const events = parse(await fetchText(page ? `${meta.url}?page=${page}` : meta.url));
    out.push(...events);
    if (!events.length) break;
  }
  return out;
}
