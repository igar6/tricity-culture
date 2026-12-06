// Źródło: Stary Maneż w Gdańsku – starymanez.pl/wydarzenia
// Strona (HTML) nie ma JSON-LD; kafelek ma "DD.MM.RRRR, dzień tygodnia, HH:MM [i HH:MM | -HH:MM]",
// tytuł, podtytuł i przycisk "Bilety" (sekcja #tickets strony wydarzenia) albo napis "Wstęp wolny!", "Wydarzenie odwołane"…
import { fetchText, stripTags, decodeEntities, normTime, prettyTitle, mapCategory } from '../util.js';

export const meta = { id: 'staryManez', name: 'Stary Maneż', url: 'https://starymanez.pl/wydarzenia', cities: ['gdansk'] };

/** napisy przycisku, przy których prowadzi on do sprzedaży biletów */
const SELLING = /^(bilety|przedsprzedaż)$/i;

export function parse(html) {
  const out = [];
  for (const [, box] of html.matchAll(/<div class="box-news__content">([\s\S]*?)<\/div>\s*<\/div>/g)) {
    const d = /box-news__date">\s*(\d{2})\.(\d{2})\.(\d{4})([^<]*)/.exec(box);
    const h = /box-news__title"><a href="([^"]+)">([\s\S]*?)<\/a>/.exec(box);
    if (!d || !h) continue;
    const button = /<a href="([^"]+)" class="button-primary tickets"><span>([^<]*)<\/span>/.exec(box);
    const label = button ? stripTags(button[2]) : '';
    const cancelled = /odwołan/i.test(label);
    const title = prettyTitle(stripTags(h[2]));
    const subtitle = stripTags(/box-news__subtitle">([\s\S]*?)<\/span>/.exec(box)?.[1] || '');
    // "11:00-18:00" to jedno wydarzenie z godziną końca; "17:30 i 20:30" to dwa
    const rest = d[4].replace(/^[^,]*,[^,]*,?/, '');
    const range = /(\d{1,2}[.:]\d{2})\s*[-–]\s*(\d{1,2}[.:]\d{2})/.exec(rest);
    const times = range ? [normTime(range[1])] : [...rest.matchAll(/\d{1,2}[.:]\d{2}/g)].map((m) => normTime(m[0]));
    for (const time of times.length ? times : [null]) {
      out.push({
        source: 'staryManez',
        title,
        date: `${d[3]}-${d[2]}-${d[1]}`,
        time,
        endTime: range ? normTime(range[2]) : null,
        venue: 'Stary Maneż',
        stage: '',
        note: cancelled || /wyprzedan|wolny/i.test(label) ? label.toLowerCase() : '',
        address: 'ul. Słowackiego 23',
        city: 'Gdańsk',
        category: mapCategory(subtitle, title),
        kids: /dla dzieci|rodzinn/i.test(subtitle + ' ' + title),
        cancelled,
        url: decodeEntities(h[1]),
        ticketUrl: button && SELLING.test(label) ? decodeEntities(button[1]) : null,
      });
    }
  }
  return out;
}

export async function fetchAll() {
  return parse(await fetchText(meta.url));
}
