// Źródło: Klub Żak w Gdańsku – klubzak.com.pl/pl/kalendarz
// Strona (HTML) nie ma JSON-LD; kafelki listy mają dzień, skrót miesiąca bez roku i czasem godzinę.
// Kategorię podają tylko strony filtra (?category=kino|koncert|spektakl|wystawa), więc fetchAll czyta je obok listy głównej.
import { fetchText, stripTags, decodeEntities, pad, normTime, prettyTitle, mapCategory, inferYear, addDays, todayWarsaw } from '../util.js';

const BASE = 'https://klubzak.com.pl';
export const meta = { id: 'zak', name: 'Klub Żak', url: `${BASE}/pl/kalendarz`, cities: ['gdansk'] };

const MONTHS = { sty: 1, lut: 2, mar: 3, kwi: 4, maj: 5, cze: 6, lip: 7, sie: 8, wrz: 9, 'paź': 10, paz: 10, lis: 11, gru: 12 };
/** filtr strony -> wspólna kategoria */
const FILTERS = { kino: 'film', koncert: 'koncert', spektakl: 'teatr', wystawa: 'wystawa' };
/** najwyżej tyle ostatnich dni długiego wydarzenia (wystawa, cykl warsztatów) trafia na listę */
const MAX_DAYS = 92;

function monthOf(s) {
  return MONTHS[s.trim().toLowerCase().slice(0, 3)] || null;
}

/** opis z kafelka: film ma postać "reżyser – kraj – rok – N min." */
function guessCategory(badge, title) {
  if (/\b(19|20)\d{2}\b/.test(badge) && /\d+\s*min|dokument|dubbing/i.test(badge)) return 'film';
  return mapCategory(badge, title);
}

/**
 * @param {string} html strona kalendarza
 * @param {{ today?: string, category?: string|null }} opts today – do odgadnięcia roku;
 *   category – wspólna kategoria strony filtra, dla wydarzeń, których kategorii nie da się odgadnąć
 */
export function parse(html, { today = todayWarsaw(), category = null } = {}) {
  const out = [];
  for (const [, href, box] of html.matchAll(/<a href="([^"]+)" class="box">([\s\S]*?)<\/a>/g)) {
    const info = /<h5 class="date-info">([\s\S]*?)<\/h5>/.exec(box);
    const h = /<h2[^>]*>([\s\S]*?)<\/h2>/.exec(box);
    if (!info || !h) continue;
    const days = [...info[1].matchAll(/<span class="day">\s*(\d{1,2})\s*<\/span>/g)].map((m) => +m[1]);
    const months = [...info[1].matchAll(/<span class="month[^"]*">\s*([^<\s]+)\s*<\/span>/g)]
      .map((m) => monthOf(m[1]))
      .filter(Boolean);
    if (!days.length || days.length !== months.length) continue;
    const hour = /<span class="hour">\s*([^<]*?)\s*<\/span>/.exec(info[1]);
    const end = inferYear(months.at(-1), days.at(-1), today);
    let start = end;
    if (days.length > 1) {
      const y = +end.slice(0, 4) - (months[0] > months.at(-1) ? 1 : 0);
      start = `${y}-${pad(months[0])}-${pad(days[0])}`;
    }
    const multiDay = start !== end;
    const title = prettyTitle(stripTags(h[1]));
    const badgeM = /<span class="badge">([\s\S]*?)<\/span>/.exec(box);
    const badge = badgeM ? stripTags(badgeM[1]) : '';
    const guess = guessCategory(badge, title);
    const base = {
      source: 'zak',
      title,
      time: normTime(hour?.[1]),
      venue: 'Klub Żak',
      stage: '',
      note: badge,
      address: 'al. Grunwaldzka 195/197',
      city: 'Gdańsk',
      // filtr strony jest szeroki ("spektakl" obejmuje warsztaty taneczne), więc uzupełnia tylko nierozpoznane
      category: (guess === 'inne' && category) || guess,
      // seanse z polskim dubbingiem i "Klub Bajkowy" to propozycje dla dzieci
      kids: /dla dzieci|dubbing|bajkow/i.test(badge + ' ' + title),
      url: BASE + decodeEntities(href),
      ticketUrl: null,
    };
    const first = start < addDays(end, -MAX_DAYS) ? addDays(end, -MAX_DAYS) : start;
    for (let d = first; d <= end; d = addDays(d, 1)) {
      out.push(multiDay ? { ...base, date: d, startDate: start, endDate: end, multiDay } : { ...base, date: d });
    }
  }
  return out;
}

export async function fetchAll({ today = todayWarsaw() } = {}) {
  // lista główna musi się udać; strony filtra tylko dopisują kategorię
  const main = parse(await fetchText(meta.url), { today });
  const byFilter = await Promise.allSettled(
    Object.entries(FILTERS).map(async ([slug, category]) =>
      parse(await fetchText(`${meta.url}?category=${slug}`), { today, category })),
  );
  const seen = new Map();
  for (const r of byFilter) if (r.status === 'fulfilled') for (const e of r.value) seen.set(`${e.url}|${e.date}|${e.time}`, e);
  for (const e of main) {
    const k = `${e.url}|${e.date}|${e.time}`;
    if (!seen.has(k)) seen.set(k, e);
  }
  return [...seen.values()];
}
