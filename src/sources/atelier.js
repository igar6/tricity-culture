// Źródło: Teatr Atelier im. A. Osieckiej w Sopocie – teatratelier.pl/repertuar-RRRR
// Teatr gra latem (Lato Teatralne, lipiec–sierpień); poza sezonem strona roku pokazuje
// minione spektakle, które serwer i tak odfiltruje po dacie. Repertuar w serwisie biletowym
// (bilety.teatratelier.pl/api/event) odpowiadał 502, więc czytamy stronę roku.
import { fetchText, stripTags, decodeEntities, todayWarsaw } from '../util.js';

const BASE = 'https://teatratelier.pl';
export const meta = { id: 'atelier', name: 'Teatr Atelier Sopot', url: `${BASE}/repertuar-${todayWarsaw().slice(0, 4)}/`, cities: ['sopot'] };

export function parse(html) {
  const out = [];
  const items = html.split(/<div class="event-grid-item[ "]/).slice(1);
  for (const item of items) {
    const dt = /data-event-datetime="(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})/.exec(item);
    const h = /event-grid-title">\s*<a href="([^"]+)">\s*<h3>([\s\S]*?)<\/h3>/.exec(item);
    if (!dt || !h) continue;
    const info = stripTags(/event-grid-info-content">([\s\S]*?)<\/h4>/.exec(item)?.[1] || '');
    let title = stripTags(h[2]);
    // "Koncert" z wykonawcą w podtytule
    if (/^koncert$/i.test(title) && info) title = `${title}: ${info}`;
    out.push({
      source: 'atelier',
      title,
      date: dt[1],
      time: dt[2],
      venue: 'Teatr Atelier',
      stage: '',
      note: /^reż\./i.test(info) ? info : '',
      address: 'al. Mamuszki 2',
      city: 'Sopot',
      category: /koncert|recital|piosenk/i.test(title) ? 'koncert' : 'teatr',
      kids: false,
      url: decodeEntities(h[1]),
      ticketUrl: null,
    });
  }
  return out;
}

export async function fetchAll() {
  return parse(await fetchText(`${BASE}/repertuar-${todayWarsaw().slice(0, 4)}/`));
}
