// Źródło: Teatr Muzyczny im. D. Baduszkowej w Gdyni – muzyczny.org/pl/repertuar
import { fetchText, stripTags, decodeEntities, pad, normTime, prettyTitle } from '../util.js';

const BASE = 'https://muzyczny.org';
export const meta = { id: 'muzyczny', name: 'Teatr Muzyczny Gdynia', url: `${BASE}/pl/repertuar` };

export function parse(html) {
  const out = [];
  const chunks = html.split(/<div class="row spektakl_row kalendarium_row"/).slice(1);
  for (const chunk of chunks) {
    const d = /data-day="(\d+)" data-month="(\d+)" data-year="(\d+)"/.exec(chunk);
    if (!d) continue;
    const date = `${d[3]}-${pad(d[2])}-${pad(d[1])}`;
    const det = /spektakl_szczegoly">\s*<div class="h2">([\s\S]*?)<\/div>\s*<div class="h6">([\s\S]*?)<\/div>/.exec(chunk);
    if (!det) continue;
    const title = prettyTitle(stripTags(det[1]));
    const info = stripTags(det[2]).split('/').map((s) => s.trim());
    const details = /href="(\/pl\/spektakle\/[^"]+)"/.exec(chunk);
    const ticket = /href="(https:\/\/bilety\.muzyczny\.org[^"]+)"/.exec(chunk);
    out.push({
      source: 'muzyczny',
      title,
      date,
      time: normTime(info[0]),
      venue: 'Teatr Muzyczny',
      stage: info[1] || '',
      note: info.slice(2).join(' / '),
      address: 'pl. Grunwaldzki 1',
      city: 'Gdynia',
      category: /koncert/i.test(title) ? 'koncert' : 'teatr',
      kids: false,
      url: details ? BASE + decodeEntities(details[1]) : meta.url,
      ticketUrl: ticket ? decodeEntities(ticket[1]) : null,
    });
  }
  return out;
}

export async function fetchAll() {
  return parse(await fetchText(meta.url));
}
