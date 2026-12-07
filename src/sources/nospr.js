// Source: NOSPR (Katowice) – nospr.org.pl/pl/kalendarz (one month per page, ?miesiac=YYYY-MM).
import { fetchText, stripTags, decodeEntities, prettyTitle, todayWarsaw, addDays } from '../util.js';

const BASE = 'https://nospr.org.pl';
export const meta = { id: 'nospr', name: 'NOSPR', url: `${BASE}/pl/kalendarz`, cities: ['katowice'] };

const MONTHS = 2;

function category(labels) {
  const s = labels.join(' ').toLowerCase();
  if (/edukacj|dzieci|rodzin/.test(s)) return 'dzieci';
  return 'koncert';
}

export function parse(html) {
  const out = [];
  for (const row of html.split('<div class="grid-22 calendar__row"').slice(1)) {
    const date = /<time datetime="(\d{4}-\d{2}-\d{2})"/.exec(row)?.[1];
    if (!date) continue;
    for (const tile of row.split('<div class="tile tile--calendar').slice(1)) {
      const link = /<a href="(\/pl\/kalendarz\/[^"]+)" class="tile__link"/.exec(tile);
      const title = /tile__title[^"]*">([\s\S]*?)<\/h3>/.exec(tile);
      if (!link || !title) continue;
      const time = /<span class="hour">[\s\S]*?(\d{2}:\d{2})<\/span>/.exec(tile)?.[1] ?? null;
      const labels = [...tile.matchAll(/<div class="category">([\s\S]*?)<\/div>/g)].map((m) => stripTags(m[1])).filter(Boolean);
      const stage = stripTags(/<p class="description">([\s\S]*?)<\/p>/.exec(tile)?.[1] || '');
      const ticket = /<a href="(https?:\/\/[^"]+)"[^>]*class="extra/.exec(tile);
      out.push({
        source: 'nospr',
        title: prettyTitle(stripTags(title[1])),
        date,
        time,
        venue: 'NOSPR',
        stage,
        note: labels[0] || '',
        address: 'pl. Wojciecha Kilara 1',
        city: 'Katowice',
        category: category(labels),
        kids: category(labels) === 'dzieci',
        url: BASE + decodeEntities(link[1]),
        ticketUrl: ticket ? decodeEntities(ticket[1]) : null,
      });
    }
  }
  return out;
}

export async function fetchAll() {
  const today = todayWarsaw();
  const months = new Set([today.slice(0, 7)]);
  for (let d = today; months.size < MONTHS; d = addDays(d, 1)) months.add(d.slice(0, 7));
  const out = [];
  for (const m of months) out.push(...parse(await fetchText(`${meta.url}/?miesiac=${m}`)));
  return out;
}
