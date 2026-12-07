// Source: Teatr Rozrywki (Chorzów) – teatr-rozrywki.pl/repertuar.html?date=RRRR-MM (one month per page).
import { fetchText, stripTags, decodeEntities, pad, prettyTitle, todayWarsaw, addDays } from '../util.js';

const BASE = 'https://teatr-rozrywki.pl';
export const meta = { id: 'teatrRozrywki', name: 'Teatr Rozrywki', url: `${BASE}/repertuar.html`, cities: ['chorzow'] };

const MONTHS = 2;

export function parse(html) {
  const out = [];
  for (const article of html.split('<article').slice(1)) {
    const d = /<span>(\d{2})\.(\d{2})\.(\d{4})<\/span>\s*<span>(\d{1,2}:\d{2})<\/span>/.exec(article);
    const link = /<h2>\s*<a href="([^"]+)">([\s\S]*?)<\/a>\s*<\/h2>/.exec(article);
    if (!d || !link) continue;
    const stage = stripTags(/<h2>[\s\S]*?<\/h2>\s*<p[^>]*>([\s\S]*?)<\/p>/.exec(article)?.[1] || '').replace(/^Teatr Rozrywki\s*-\s*/, '');
    const note = stripTags(/events-entrepreneurial">([\s\S]*?)<\/p>/.exec(article)?.[1] || '');
    const ticket = /<a [^>]*href="(\/system\.html[^"]*)"/.exec(article);
    out.push({
      source: 'teatrRozrywki',
      title: prettyTitle(stripTags(link[2])),
      date: `${d[3]}-${d[2]}-${d[1]}`,
      time: `${pad(d[4].split(':')[0])}:${d[4].split(':')[1]}`,
      venue: 'Teatr Rozrywki',
      stage,
      note,
      address: 'ul. Konopnickiej 1',
      city: 'Chorzów',
      category: /koncert/i.test(link[2]) ? 'koncert' : 'teatr',
      kids: false,
      url: BASE + decodeEntities(link[1]),
      ticketUrl: ticket ? BASE + decodeEntities(ticket[1]) : null,
    });
  }
  return out;
}

export async function fetchAll() {
  const today = todayWarsaw();
  const months = new Set([today.slice(0, 7)]);
  for (let d = today; months.size < MONTHS; d = addDays(d, 1)) months.add(d.slice(0, 7));
  const out = [];
  for (const m of months) out.push(...parse(await fetchText(`${meta.url}?date=${m}`)));
  return out;
}
