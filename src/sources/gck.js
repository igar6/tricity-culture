// Źródło: Gdyńskie Centrum Kultury (Konsulat Kultury, Pogodna i inne sceny) – gck.gdynia.pl/kalendarium
import { fetchText, stripTags, decodeEntities, normTime, MONTHS_GEN, inferYear, mapCategory, todayWarsaw, pool } from '../util.js';

export const meta = { id: 'gck', name: 'Gdyńskie Centrum Kultury / Konsulat Kultury', url: 'https://www.gck.gdynia.pl/kalendarium/' };

// Bilety sprzedaje gck.tixsel.pl: konkretny termin (wydarzenie/...-DD-MM-YYYY-HH-MM) albo spektakl (repertuar/...).
// Ogólny "Kup Bilet" z menu (samo /repertuar) nie jest linkiem do wydarzenia.
const TICKET_RE = /href="(https:\/\/gck\.tixsel\.pl\/(?:wydarzenie|repertuar)\/[^"]+)"/g;

/** Linki biletów z fragmentu strony GCK (karta z listy albo strona wydarzenia), bez powtórzeń. */
export function parseTicketLinks(html) {
  return [...new Set([...html.matchAll(TICKET_RE)].map((m) => decodeEntities(m[1])))];
}

/** Link dla terminu: ten z datą i godziną wydarzenia, inaczej pierwszy, bez linków null. */
export function pickTicket(links, { date, time }) {
  const [y, mo, d] = date.split('-');
  const stamp = time ? `-${d}-${mo}-${y}-${time.replace(':', '-')}` : null;
  return (stamp && links.find((l) => l.endsWith(stamp))) || links[0] || null;
}

export function parse(html) {
  const out = [];
  const cards = html.split(/<div class="col-md-\d+ col-\d+ [a-z-]+ card-border">/).slice(1);
  for (const card of cards) {
    const title = /event-title"><a href="([^"]+)">([\s\S]*?)<\/a>/.exec(card);
    const type = /event-type">([\s\S]*?)<\/h6>/.exec(card);
    const p = /event-title[\s\S]*?<\/h4>\s*<p[^>]*>([\s\S]*?)<\/p>/.exec(card);
    if (!title || !p) continue;
    const lines = p[1].split(/<br\s*\/?>/i).map(stripTags).filter(Boolean);
    // lines: ["6 grudnia", "niedziela / godz. 11:00", "Konsulat Kultury"]
    const dm = /(\d{1,2})\s+([a-ząćęłńóśźż]+)/i.exec(lines[0] || '');
    const month = dm && MONTHS_GEN[dm[2].toLowerCase()];
    if (!month) continue;
    const rawType = type ? stripTags(type[1]) : '';
    const t = stripTags(title[2]);
    const img = /<img src="([^"]+)"/.exec(card);
    const date = inferYear(month, +dm[1]);
    const time = normTime(/godz\.\s*([\d:.]+)/.exec(lines[1] || '')?.[1]);
    out.push({
      source: 'gck',
      title: t,
      date,
      time,
      venue: lines[2] || 'Gdyńskie Centrum Kultury',
      city: 'Gdynia',
      category: mapCategory(rawType, t),
      rawCategory: rawType,
      kids: /dzieci/i.test(rawType),
      url: decodeEntities(title[1]),
      ticketUrl: pickTicket(parseTicketLinks(card), { date, time }),
      image: img ? decodeEntities(img[1]) : null,
    });
  }
  return out;
}

// Lista GCK nie ma linków do biletów – są na stronach wydarzeń. Każdą stronę czytamy raz
// i tylko dla terminów od dziś; błąd strony wydarzenia zostawia ticketUrl null.
export async function fetchAll({ today = todayWarsaw() } = {}) {
  const events = parse(await fetchText(meta.url));
  const urls = [...new Set(events.filter((e) => !e.ticketUrl && e.date >= today).map((e) => e.url))];
  const links = new Map();
  await pool(urls, 4, async (url) => {
    try {
      links.set(url, parseTicketLinks(await fetchText(url)));
    } catch {
      links.set(url, []);
    }
  });
  for (const e of events) {
    if (!e.ticketUrl && e.date >= today) e.ticketUrl = pickTicket(links.get(e.url) || [], e);
  }
  return events;
}
