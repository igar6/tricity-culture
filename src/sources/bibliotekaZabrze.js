// Source: Miejska Biblioteka Publiczna w Zabrzu – biblioteka.zabrze.pl/aktualnosci/kalendarium
// One page of upcoming events; a card has no page of its own, so it links the calendar.
// Footer: "03.12.2026, godz. 17:00" or, for exhibitions, "od 01.12.2026 do 31.12.2026"; then branch (address).
import { fetchText, stripTags, pad, normTime, libraryCategory, exhibitionDays, todayWarsaw } from '../util.js';

const PAGE = 'https://www.biblioteka.zabrze.pl/aktualnosci/kalendarium/';
export const meta = { id: 'bibliotekaZabrze', name: 'MBP Zabrze', url: PAGE, cities: ['zabrze'] };

const iso = (m) => `${m[3]}-${pad(m[2])}-${pad(m[1])}`;

export function parse(html, today = todayWarsaw()) {
  const out = [];
  for (const item of String(html).split('<div class="event" role="listitem">').slice(1)) {
    const text = (re) => stripTags(re.exec(item)?.[1] || '');
    const title = text(/class="event-name">([\s\S]*?)<\/h4>/);
    const cat = text(/class="event-category">([\s\S]*?)<\/div>/);
    const when = text(/icon-calendar-o[^>]*><\/span>([\s\S]*?)<\/div>/);
    const where = text(/icon-location[^>]*><\/span>([\s\S]*?)<\/div>/);
    const days = [...when.matchAll(/(\d{1,2})\.(\d{1,2})\.(\d{4})/g)].map(iso);
    if (!title || !days.length) continue;
    // "Filia nr 9 (ul. Paderewskiego 35)" -> stage and address; another place keeps the whole text as stage
    const place = /^(.*?)\s*\((.*)\)$/.exec(where);
    const base = {
      source: 'bibliotekaZabrze',
      title,
      venue: 'MBP Zabrze',
      stage: place ? place[1] : where,
      note: '',
      address: place ? place[2] : '',
      city: 'Zabrze',
      kids: /dziec|dzieci|malu|rodzin|bajk/i.test(`${title} ${cat}`),
      url: PAGE,
      ticketUrl: null,
    };
    if (/^od\b/i.test(when) || /wystaw/i.test(cat)) {
      const [start, end = start] = days;
      for (const date of exhibitionDays(start, end, today)) {
        out.push({ ...base, date, time: null, startDate: start, endDate: end, multiDay: end !== start, category: 'wystawa' });
      }
      continue;
    }
    out.push({ ...base, date: days[0], time: normTime(/godz\.\s*(\d{1,2}[:.]\d{2})/.exec(when)?.[1]), category: libraryCategory(`${title} ${cat}`) });
  }
  return out;
}

export async function fetchAll() {
  return parse(await fetchText(PAGE));
}
