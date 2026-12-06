// Źródło: Miejski Teatr Miniatura (teatr dla dzieci) – teatrminiatura.pl/repertuar.
// Strona ładuje repertuar skryptem z admin-ajax.php (akcja w360_filter_repertuar); czytamy tę odpowiedź.
import { stripTags, decodeEntities, pad, normTime, prettyTitle, MONTHS_GEN, MONTHS_NOM } from '../util.js';

const BASE = 'https://teatrminiatura.pl';
export const meta = { id: 'miniatura', name: 'Teatr Miniatura', url: `${BASE}/repertuar/`, cities: ['gdansk'] };

const AJAX = `${BASE}/wp-admin/admin-ajax.php`;
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

export function parse(html) {
  const out = [];
  for (const month of html.split(/<div id="month-\d+"/).slice(1)) {
    // "<h2>grudzień 2026</h2>" – rok dla dni tego miesiąca
    const head = /<h2>\s*([a-ząćęłńóśźż]+)\s+(\d{4})\s*<\/h2>/i.exec(month);
    if (!head || !MONTHS_NOM[head[1].toLowerCase()]) continue;
    const year = +head[2];
    const headMonth = MONTHS_NOM[head[1].toLowerCase()];
    for (const day of month.split('<div class="repertoire__day ').slice(1)) {
      const dn = /repertoire__dayname">\s*<h3>\s*(\d{1,2})\s+([a-ząćęłńóśźż]+)\s*<\/h3>/i.exec(day);
      const m = dn && MONTHS_GEN[dn[2].toLowerCase()];
      if (!m) continue;
      const y = m < headMonth ? year + 1 : year;
      const date = `${y}-${pad(m)}-${pad(dn[1])}`;
      for (const ev of day.split('<div class="event ').slice(1)) {
        const link = /<a href="([^"]+)" class="event__info/.exec(ev);
        const title = /<h3>([\s\S]*?)<\/h3>/.exec(ev);
        if (!link || !title) continue;
        const time = /<ul class="event__time">[\s\S]*?<span>([^<]*)<\/span>/.exec(ev);
        const desc = /<div class="event__details">[\s\S]*?<p>([\s\S]*?)<\/p>/.exec(ev);
        const age = /<span class="event__age">([^<]*)<\/span>/.exec(ev);
        const ticket = /href="(https:\/\/sklep\.teatrminiatura\.pl[^"]+)"/.exec(ev);
        const note = desc ? stripTags(desc[1]) : '';
        out.push({
          source: 'miniatura',
          title: prettyTitle(stripTags(title[1])),
          date,
          time: normTime(time?.[1]),
          venue: 'Teatr Miniatura',
          stage: /^Scena Najnajów/.test(note) ? 'Scena Najnajów' : '',
          note: [age ? `wiek ${stripTags(age[1])}` : '', note].filter(Boolean).join(' / '),
          address: 'al. Grunwaldzka 16',
          city: 'Gdańsk',
          category: 'teatr',
          kids: true,
          url: decodeEntities(link[1]),
          ticketUrl: ticket ? decodeEntities(ticket[1]) : null,
        });
      }
    }
  }
  return out;
}

export async function fetchAll() {
  const res = await fetch(AJAX, {
    method: 'POST',
    headers: {
      'User-Agent': UA,
      'Accept-Language': 'pl-PL,pl;q=0.9',
      'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: new URLSearchParams({ action: 'w360_filter_repertuar', data_type: 'repertuar-full' }),
    signal: AbortSignal.timeout(25000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} dla ${AJAX}`);
  return parse(await res.text());
}
