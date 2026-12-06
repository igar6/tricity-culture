// Źródło: Muzeum Emigracji w Gdyni – polska1.pl/wydarzenia/ (kalendarz Modern Events Calendar)
// Lista wydarzeń w HTML ma tytuł, adres i godziny; daty (także zakres wystaw) bierzemy z bloków JSON-LD Event
// na tej samej stronie – w tej samej kolejności co lista. API mec/v1/events zwraca pustą tablicę.
import { fetchText, stripTags, decodeEntities, normTime, todayWarsaw, addDays, mapCategory } from '../util.js';

const BASE = 'https://polska1.pl';
export const meta = { id: 'muzeumEmigracji', name: 'Muzeum Emigracji', url: `${BASE}/wydarzenia/`, cities: ['gdynia'] };

// trwająca wystawa trafia na każdy dzień od dziś, ale najwyżej tyle dni naprzód (filtr dat działa na polu `date`)
const HORIZON_DAYS = 62;

/** Dni od max(początek, dziś) do min(koniec, dziś + HORIZON_DAYS). */
function ongoingDays(start, end, today) {
  const out = [];
  const last = end < addDays(today, HORIZON_DAYS) ? end : addDays(today, HORIZON_DAYS);
  for (let d = start > today ? start : today; d <= last; d = addDays(d, 1)) out.push(d);
  return out;
}

/** Bloki JSON-LD typu Event pogrupowane po adresie (wydarzenie cykliczne ma kilka bloków z tym samym url). */
function ldEventsByUrl(html) {
  const byUrl = new Map();
  for (const [, body] of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    let ev;
    try {
      ev = JSON.parse(body);
    } catch {
      continue;
    }
    if (ev?.['@type'] !== 'Event' || !ev.url) continue;
    if (!byUrl.has(ev.url)) byUrl.set(ev.url, []);
    byUrl.get(ev.url).push(ev);
  }
  return byUrl;
}

export function parse(html, today = todayWarsaw()) {
  const ld = ldEventsByUrl(html);
  const out = [];
  for (const art of html.split(/<article class="[^"]*mec-event-article/).slice(1)) {
    const head = /mec-event-title"><a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/.exec(art);
    if (!head) continue;
    const url = decodeEntities(head[1]);
    const data = ld.get(url)?.shift(); // kolejny blok JSON-LD tego wydarzenia
    const start = data?.startDate?.slice(0, 10);
    if (!start) continue;
    const end = data.endDate?.slice(0, 10) || start;
    const title = stripTags(head[2]);
    const startTime = normTime(/mec-start-time">([^<]*)</.exec(art)?.[1]);
    const endTime = normTime(/mec-end-time">([^<]*)</.exec(art)?.[1]);
    const base = {
      source: 'muzeumEmigracji',
      title,
      venue: 'Muzeum Emigracji',
      address: 'ul. Polska 1',
      city: 'Gdynia',
      kids: /dzieci|dziecięc|rodzin|malucha/i.test(title),
      url,
      ticketUrl: null,
      cancelled: /Cancelled/i.test(data.eventStatus || ''),
    };
    if (end > start) {
      // wystawa czasowa (godziny na liście to godziny otwarcia): wydarzenie trwające, bez godziny
      for (const date of ongoingDays(start, end, today)) {
        out.push({ ...base, date, time: null, startDate: start, endDate: end, multiDay: true, category: /wystaw/i.test(title) ? 'wystawa' : mapCategory('', title) });
      }
    } else {
      out.push({ ...base, date: start, time: startTime, endTime, category: mapCategory(base.kids ? 'dzieci' : '', title) });
    }
  }
  return out;
}

export async function fetchAll() {
  return parse(await fetchText(meta.url));
}
