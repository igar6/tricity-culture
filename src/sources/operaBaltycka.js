// Źródło: Opera Bałtycka – operabaltycka.pl/repertuar (jeden miesiąc na stronę, ?yearMonth=RRRR-MM).
import { fetchText, stripTags, decodeEntities, prettyTitle, todayWarsaw, addDays } from '../util.js';

const BASE = 'https://operabaltycka.pl';
export const meta = { id: 'operaBaltycka', name: 'Opera Bałtycka', url: `${BASE}/repertuar`, cities: ['gdansk'] };

const MONTHS = 2;

function category(label) {
  const s = label.toLowerCase();
  if (/koncert/.test(s)) return 'koncert';
  if (/edukacja/.test(s)) return 'dzieci';
  return 'teatr';
}

export function parse(html) {
  const out = [];
  for (const item of html.split('<div class="repertoire-list-item">').slice(1)) {
    // adres wydarzenia niesie datę i godzinę: /wydarzenie/straszny-dwor-1/2026-12-05_18:00
    const link = /href="(\/wydarzenie\/[^"\/]+\/(\d{4}-\d{2}-\d{2})_(\d{2}:\d{2}))"/.exec(item);
    const title = /repertoire-list-item__title"[^>]*>([\s\S]*?)<\/h2>/.exec(item);
    if (!link || !title) continue;
    const label = stripTags(/repertoire-list-item__label[^"]*">([\s\S]*?)<\/span>/.exec(item)?.[1] || '');
    const author = stripTags(/repertoire-list-item__author">([\s\S]*?)<\/h4>/.exec(item)?.[1] || '');
    const ticket = /<a[^>]*btn--yellow"[^>]*href="(https?:\/\/[^"]+)"/.exec(item);
    out.push({
      source: 'operaBaltycka',
      title: prettyTitle(stripTags(title[1])),
      date: link[2],
      time: link[3],
      venue: 'Opera Bałtycka',
      stage: '',
      note: [label, author].filter(Boolean).join(' / '),
      address: 'al. Zwycięstwa 15',
      city: 'Gdańsk',
      category: category(label),
      kids: /edukacja/i.test(label),
      url: BASE + decodeEntities(link[1]),
      ticketUrl: ticket ? decodeEntities(ticket[1]) : null,
    });
  }
  return out;
}

export async function fetchAll() {
  const today = todayWarsaw();
  const months = new Set([today.slice(0, 7)]);
  for (let d = today; months.size < MONTHS; d = addDays(d, 1)) months.add(d.slice(0, 7));
  const out = [];
  for (const m of months) out.push(...parse(await fetchText(`${meta.url}?yearMonth=${m}`)));
  return out;
}
