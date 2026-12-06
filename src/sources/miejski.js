// Źródło: Teatr Miejski im. W. Gombrowicza w Gdyni – miejskigdynia.pl/repertuar
import { fetchText, stripTags, decodeEntities, pad, prettyTitle } from '../util.js';

export const meta = { id: 'miejski', name: 'Teatr Miejski Gdynia', url: 'https://miejskigdynia.pl/repertuar/' };

export function parse(html) {
  const out = [];
  for (const [, item] of html.matchAll(/<article class="l-events__item">([\s\S]*?)<\/article>/g)) {
    const t = /<time>\s*(\d{1,2})\.(\d{1,2})\.(\d{4})[^<]*<span>([^<]*)<\/span>\s*(?:<span>([^<]*)<\/span>)?/.exec(item);
    const h = /<h3><a href="([^"]+)">([\s\S]*?)<\/a><\/h3>/.exec(item);
    if (!t || !h) continue;
    const ticket = /href="(https:\/\/bilety\.miejskigdynia\.pl[^"]+)"/.exec(item);
    const stage = (t[5] || '').trim();
    out.push({
      source: 'miejski',
      title: prettyTitle(stripTags(h[2])),
      date: `${t[3]}-${pad(t[2])}-${pad(t[1])}`,
      time: t[4].trim() || null,
      venue: 'Teatr Miejski',
      stage,
      address: 'ul. Bema 26',
      city: 'Gdynia',
      category: 'teatr',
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
