// Source: Opera Śląska (Bytom) – opera-slaska.pl/repertuar (one month per page, /repertuar/category/0/Wszystkie/month/RRRR-MM).
import { fetchText, stripTags, decodeEntities, MONTHS_GEN, pad, prettyTitle, todayWarsaw, addDays } from '../util.js';

const BASE = 'https://opera-slaska.pl';
export const meta = { id: 'operaSlaska', name: 'Opera Śląska', url: `${BASE}/repertuar`, cities: ['bytom'] };

const MONTHS = 2;

/** "Bytom, Opera Śląska, Duża Scena" -> { city, stage } (the first part is the town) */
function place(text) {
  const parts = text.split(',').map((p) => p.trim()).filter(Boolean);
  const stage = parts.slice(1).join(', ').replace(/^Opera Śląska,?\s*/, '');
  return { city: parts[0] || 'Bytom', stage };
}

export function parse(html) {
  const out = [];
  for (const item of html.split('<div class="repertoire_item">').slice(1)) {
    const d = /<div class="nr">\s*(\d{1,2})\s+(\p{L}+)\s+(\d{4})/u.exec(item);
    const month = d && MONTHS_GEN[d[2].toLowerCase()];
    const link = /class="repertoire_title"\s+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/.exec(item);
    if (!month || !link) continue;
    const time = /repertoire_hour">[\s\S]*?(\d{2}:\d{2})/.exec(item)?.[1] ?? null;
    const where = place(stripTags(/repertoire_place">[\s\S]*?<span class="highlight">([\s\S]*?)<\/span>/.exec(item)?.[1] || ''));
    const info = stripTags(/repertoire_info">[\s\S]*?<span class="highlight">([\s\S]*?)<\/span>/.exec(item)?.[1] || '');
    const ticket = /class="btn_negative"\s+href="(https?:\/\/[^"]+)"/.exec(item);
    const title = prettyTitle(stripTags(link[2]));
    out.push({
      source: 'operaSlaska',
      title,
      date: `${d[3]}-${pad(month)}-${pad(d[1])}`,
      time,
      venue: 'Opera Śląska',
      stage: where.stage,
      note: info,
      address: 'ul. Moniuszki 21',
      city: where.city,
      category: /koncert|recital|gala/i.test(title) ? 'koncert' : 'teatr',
      kids: /dla dzieci|dzieci|szkół|szkol/i.test(`${title} ${info}`),
      url: new URL(decodeEntities(link[1]), BASE).href,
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
  for (const m of months) out.push(...parse(await fetchText(`${BASE}/repertuar/category/0/Wszystkie/month/${m}`)));
  return out;
}
