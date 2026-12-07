// Source: Spodek (Katowice) – spodekkatowice.pl/pl/wydarzenia/61/. The list gives dates but no hours;
// the hour is read from each event's own page, at most MAX_PAGES pages per read (soonest events first).
import { fetchText, stripTags, decodeEntities, MONTHS_GEN, pad, addDays, pool, mapCategory, todayWarsaw } from '../util.js';

const BASE = 'https://www.spodekkatowice.pl';
export const meta = { id: 'spodek', name: 'Spodek', url: `${BASE}/pl/wydarzenia/61/`, cities: ['katowice'] };

const MAX_PAGES = 25;
const MAX_RANGE_DAYS = 31;

/** "25 grudnia 2026" or "03-20 grudnia 2026" -> { start, end } */
function parseDates(text) {
  const m = /(\d{1,2})(?:\s*-\s*(\d{1,2}))?\s+(\p{L}+)\s+(\d{4})/u.exec(text);
  const month = m && MONTHS_GEN[m[3].toLowerCase()];
  if (!month) return null;
  const iso = (day) => `${m[4]}-${pad(month)}-${pad(day)}`;
  return { start: iso(m[1]), end: iso(m[2] || m[1]) };
}

/** Events of the list page; time stays null (see pageTime). Multi-day events give one event per day. */
export function parse(html) {
  const out = [];
  for (const li of html.split('<li class=').slice(1)) {
    const link = /<a href="(https?:\/\/[^"]+\/wydarzenia\/[^"]+)"/.exec(li);
    const dates = parseDates(stripTags(/<small>([\s\S]*?)<\/small>/.exec(li)?.[1] || ''));
    const title = stripTags(/<h3>([\s\S]*?)<\/h3>/.exec(li)?.[1] || '');
    if (!link || !dates || !title) continue;
    const price = Number(/<strong>\s*(\d+)\s*zł/.exec(li)?.[1]);
    const base = {
      source: 'spodek',
      title,
      time: null,
      venue: 'Spodek',
      stage: '',
      note: '',
      address: 'al. Korfantego 35',
      city: 'Katowice',
      category: mapCategory('', title),
      kids: false,
      price: price > 0 ? price : null,
      url: decodeEntities(link[1]),
      ticketUrl: null,
    };
    if (dates.end === dates.start) {
      out.push({ ...base, date: dates.start });
      continue;
    }
    for (let d = dates.start, n = 0; d <= dates.end && n < MAX_RANGE_DAYS; d = addDays(d, 1), n++) {
      out.push({ ...base, date: d, startDate: dates.start, endDate: dates.end, multiDay: true });
    }
  }
  return out;
}

const TIME_PATTERNS = [
  /(?:start|początek|rozpoczęcie)[^0-9]{0,30}(\d{1,2})[.:](\d{2})/giu,
  /godz(?:ina|\.)?\s*(\d{1,2})[.:](\d{2})/giu,
  /otwarcie bram[^0-9]{0,10}(\d{1,2})[.:](\d{2})/giu,
];
// an hour near these words is a ticket sale or a TV broadcast, not the event start
const NOT_START = /sprzeda|bilet|transmisj/i;

/** Start hour from an event page: "Start koncertu: 18.00", "godz. 18.00", "Otwarcie bram: 19:00"; null when none or uncertain */
export function pageTime(html) {
  let text = stripTags(html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' '));
  // the organiser block holds the real start; read only that part when the page has one
  const block = text.search(/informacje organizacyjne/i);
  if (block >= 0) text = text.slice(block);
  for (const re of TIME_PATTERNS) {
    for (const m of text.matchAll(re)) {
      const context = text.slice(Math.max(0, m.index - 40), m.index) + m[0];
      if (NOT_START.test(context) || +m[1] > 23) continue;
      return `${pad(m[1])}:${m[2]}`;
    }
  }
  return null;
}

export async function fetchAll() {
  const events = parse(await fetchText(meta.url));
  // single-day events from today on, soonest first: only these get an hour, at most MAX_PAGES pages
  const today = todayWarsaw();
  const urls = [...new Set(events.filter((e) => !e.multiDay && e.date >= today).sort((a, b) => a.date.localeCompare(b.date)).map((e) => e.url))].slice(0, MAX_PAGES);
  const times = new Map();
  await pool(urls, 5, async (url) => {
    try { times.set(url, pageTime(await fetchText(url))); } catch { /* the event stays without an hour */ }
  });
  return events.map((e) => ({ ...e, time: times.get(e.url) ?? null }));
}
