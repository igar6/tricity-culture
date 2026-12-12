// Source: Wojewódzka i Miejska Biblioteka Publiczna w Gdańsku – wbpg.org.pl/nadchodzace-wydarzenia
// Boxes of upcoming events, 15 per page (?paged1=N); a box has a date and usually an hour.
// Holiday opening-hours notices share the list and are skipped.
import { fetchText, stripTags, decodeEntities, pad, normTime, libraryCategory } from '../util.js';

const BASE = 'https://wbpg.org.pl/nadchodzace-wydarzenia/';
export const meta = { id: 'bibliotekaGdansk', name: 'WiMBP Gdańsk', url: BASE, cities: ['gdansk'] };

const MAX_PAGES = 6;
const KIDS_RE = /dziec|dzieci|malu|rodzin|teatrzyk|bajk|przedszkol/i;
const NOTICE_RE = /godziny otwarcia|świąteczno-noworoczn|nieczynn/i;

export function parse(html) {
  const out = [];
  for (const box of String(html).split('class="event-box"').slice(1)) {
    const meta = /<div class="meta">([\s\S]*?)<\/div>/.exec(box)?.[1].replace(/<svg[\s\S]*?<\/svg>/g, '') || '';
    const [dateText = '', timeText = ''] = [...meta.matchAll(/<span>([\s\S]*?)<\/span>/g)].map((m) => stripTags(m[1]));
    const d = /(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(dateText);
    const head = /<a title="[^"]*" href="([^"]+)">\s*<h3>([\s\S]*?)<\/h3>/.exec(box);
    if (!d || !head) continue;
    let title = stripTags(head[2]);
    if (!title || NOTICE_RE.test(title)) continue;
    let note = '';
    if (/^brak miejsc\s*\/\s*/i.test(title)) {
      title = title.replace(/^brak miejsc\s*\/\s*/i, '');
      note = 'brak miejsc';
    }
    if (/\s*obowiązują zapisy$/i.test(title)) {
      title = title.replace(/\s*obowiązują zapisy$/i, '');
      note ||= 'obowiązują zapisy';
    }
    const image = /<img[^>]+src="([^"]+)"/.exec(box)?.[1];
    out.push({
      source: 'bibliotekaGdansk',
      title,
      date: `${d[3]}-${pad(d[2])}-${pad(d[1])}`,
      time: normTime(timeText),
      venue: 'Biblioteka WiMBP',
      stage: '',
      note,
      address: '',
      city: 'Gdańsk',
      category: libraryCategory(title),
      kids: KIDS_RE.test(title),
      url: decodeEntities(head[1]),
      ticketUrl: null,
      ...(image && { image: decodeEntities(image) }),
    });
  }
  return out;
}

/** whether the page links the next one */
export const hasNext = (html, page) => String(html).includes(`paged1=${page + 1}`);

export async function fetchAll() {
  const out = [];
  // the site answers HTTP 500 now and then (always past the last page): follow only linked pages,
  // give each page one more try; a later page failing twice ends the read with the pages already read
  const twice = (url) => fetchText(url).catch(() => fetchText(url));
  for (let page = 1; page <= MAX_PAGES; page++) {
    const html = page === 1 ? await twice(BASE) : await twice(`${BASE}?paged1=${page}&paged2=1`).catch(() => null);
    if (html === null) break;
    out.push(...parse(html));
    if (!hasNext(html, page)) break;
  }
  return out;
}
