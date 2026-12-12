// Source: Biblioteka Gdynia (all branches) – bibliotekagdynia.pl/wydarzenia
// The list takes a date filter (?date_from=&date_to=) and pages of 12 (&epaged=N); one card per session.
import { fetchText, stripTags, decodeEntities, normTime, libraryCategory, todayWarsaw, addDays } from '../util.js';

const BASE = 'https://bibliotekagdynia.pl/wydarzenia/';
export const meta = { id: 'bibliotekaGdynia', name: 'Biblioteka Gdynia', url: BASE };

const WINDOW_DAYS = 30;
const MAX_PAGES = 15;

const KIDS_RE = /dziec|dzieci|malu|rodzin|teatrzyk|bajk|przedszkol/i;

export function parse(html) {
  const out = [];
  const seen = new Set();
  for (const item of String(html).split('<li class="events-archive__item">').slice(1)) {
    const head = /post-item__headline">\s*<a href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/.exec(item);
    const date = /post-item__event-date" datetime="(\d{4}-\d{2}-\d{2})"/.exec(item);
    if (!head || !date) continue;
    const url = decodeEntities(head[1]);
    const title = stripTags(head[2]);
    const time = normTime(/post-item__event-hour">([^<]*)/.exec(item)?.[1]);
    const key = `${url}|${date[1]}|${time}`;
    if (!title || seen.has(key)) continue;
    seen.add(key);
    const branch = stripTags(/post-item__event-venue">([\s\S]*?)<\/div>/.exec(item)?.[1] || '');
    const image = /<img[^>]+src="([^"]+)"/.exec(item)?.[1];
    out.push({
      source: 'bibliotekaGdynia',
      title,
      date: date[1],
      time,
      venue: branch || 'Biblioteka Gdynia',
      stage: '',
      note: '',
      address: '',
      city: 'Gdynia',
      category: libraryCategory(title),
      kids: KIDS_RE.test(title),
      url,
      ticketUrl: null,
      ...(image && { image: decodeEntities(image) }),
    });
  }
  return out;
}

/** whether the page links the next one */
export const hasNext = (html, page) => String(html).includes(`epaged=${page + 1}`);

export async function fetchAll() {
  const from = todayWarsaw();
  const to = addDays(from, WINDOW_DAYS);
  const out = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const url = `${BASE}?date_from=${from}&date_to=${to}${page > 1 ? `&epaged=${page}` : ''}`;
    // a failed later page ends the read with the pages already read
    const html = page === 1 ? await fetchText(url) : await fetchText(url).catch(() => null);
    if (html === null) break;
    out.push(...parse(html));
    if (!hasNext(html, page)) break;
  }
  return out;
}
