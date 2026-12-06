// Źródło: Teatr Gdynia Główna – teatrgdyniaglowna.pl/repertuar
// Układ: nagłówek miesiąca "GRUDZIEŃ 2026" -> pudełka dni -> wiersze (godzina, tytuł, opis).
import { fetchText, stripTags, decodeEntities, pad, normTime, MONTHS_NOM, prettyTitle } from '../util.js';

export const meta = { id: 'gdyniaGlowna', name: 'Teatr Gdynia Główna', url: 'https://www.teatrgdyniaglowna.pl/repertuar/' };
// Repertuar nie linkuje biletów do spektakli; sprzedaje je strona teatru /bilety/ (okno Biletyny).
const TICKETS_PAGE = 'https://www.teatrgdyniaglowna.pl/bilety/';

export function parse(html) {
  const out = [];
  const re =
    /section-repertuar-month-slider-title">([^<]+)<|<span class="day[^"]*">(\d{1,2})<|<span class="hour">([^<]*)<\/span>\s*<a href="([^"]+)">\s*<span class="title">([\s\S]*?)<\/span>\s*<\/a>(?:<div class="description">([\s\S]*?)<\/div>)?/g;
  let year = null, month = null, day = null;
  for (const m of html.matchAll(re)) {
    if (m[1]) {
      const [name, y] = stripTags(m[1]).toLowerCase().split(/\s+/);
      month = MONTHS_NOM[name] ?? null;
      year = +y || null;
    } else if (m[2]) {
      day = +m[2];
    } else if (m[4] && year && month && day) {
      const note = stripTags(m[6] || '');
      const ticket = /href="(https?:\/\/[^"]+)"/.exec(m[6] || '');
      out.push({
        source: 'gdyniaGlowna',
        title: prettyTitle(stripTags(m[5])),
        date: `${year}-${pad(month)}-${pad(day)}`,
        time: normTime(m[3]),
        venue: 'Teatr Gdynia Główna',
        address: 'pl. Konstytucji 1',
        city: 'Gdynia',
        category: 'teatr',
        kids: false,
        note,
        // spektakle dla szkół z wymaganą rezerwacją oznaczamy, żeby dało się je ukryć
        closed: /WYMAGANA REZERWACJA|ZAMKNI/i.test(note),
        url: decodeEntities(m[4]),
        ticketUrl: ticket ? decodeEntities(ticket[1]) : /BILETY W SPRZEDA/i.test(note) ? TICKETS_PAGE : null,
      });
    }
  }
  return out;
}

export async function fetchAll() {
  return parse(await fetchText(meta.url));
}
