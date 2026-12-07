// Źródło: Alebilet – alebilet.pl, serwis odsprzedaży biletów (rynek wtórny). Bez JSON-LD i API, ale lista miasta
// (/gdynia, /gdansk, …) jest w HTML: tytuł, podtytuł, "miejsce, miasto"; data i godzina są w linku
// /bilety/<tytuł>/<RRRR-MM-DD>/<GG:MM>[/<podtytuł>]. Ceny na liście nie ma (doczytuje ją skrypt).
import { fetchText, stripTags, decodeEntities, normTitle, mapCategory, pool } from '../util.js';
import { canonicalCity, regionTowns } from '../region.js';

const BASE = 'https://www.alebilet.pl';
export const meta = { id: 'alebilet', name: 'Alebilet', url: `${BASE}/gdynia`, urls: { slask: `${BASE}/katowice` } };

// najwyżej tyle stron (po 50 wierszy) na miejscowość
const MAX_PAGES = 3;

/** "Pruszcz Gdański" -> "pruszcz-gdanski" (adres listy miasta) */
const townSlug = (town) => normTitle(town).replace(/ /g, '-');
const listUrl = (town, page) => `${BASE}/${townSlug(town)}${page > 1 ? `?p=${page}` : ''}`;

export function parse(html) {
  const out = [];
  for (const row of html.split(/<div class="event-row">/).slice(1)) {
    const link = /href="(\/bilety\/[^/"]+\/(\d{4}-\d{2}-\d{2})\/(\d{2}:\d{2})[^"]*)"/.exec(row);
    const head = /class="event-row__title">([\s\S]*?)<\/h3>/.exec(row);
    if (!link || !head) continue;
    const title = stripTags(/<span>([\s\S]*?)<\/span>/.exec(head[1])?.[1] || head[1]);
    const subtitle = stripTags(/event-row__subtitle">([\s\S]*?)<\/span>/.exec(head[1])?.[1] || '');
    // pierwszy span opisu: "Teatr Muzyczny im. Danuty Baduszkowej, Gdynia" – miasto po ostatnim przecinku
    const place = stripTags(/class="event-row__desc">\s*<span>([\s\S]*?)<\/span>/.exec(row)?.[1] || '');
    const cut = place.lastIndexOf(',');
    const venue = cut > 0 ? place.slice(0, cut).trim() : place;
    const rawCity = cut > 0 ? place.slice(cut + 1).trim() : '';
    const url = BASE + decodeEntities(link[1]);
    out.push({
      source: 'alebilet',
      title,
      date: link[2],
      time: link[3],
      venue,
      stage: subtitle,
      note: 'odsprzedaż biletów',
      address: '',
      city: canonicalCity(rawCity) || rawCity,
      category: mapCategory('', `${title} ${subtitle}`),
      kids: false,
      url,
      ticketUrl: url,
    });
  }
  return out;
}

/** wiersze jednej miejscowości, strona po stronie, najwyżej MAX_PAGES stron ("1 z 2" w stopce listy) */
async function readTown(town) {
  const out = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    let html;
    try {
      html = await fetchText(listUrl(town, page));
    } catch (err) {
      // miejscowość bez listy w serwisie (Kosakowo, Żukowo, Pruszcz Gdański: 404) – po prostu nic tam nie ma
      if (/HTTP 404/.test(err.message)) break;
      throw err;
    }
    out.push(...parse(html));
    const pages = /<span>\s*\d+\s+z\s+(\d+)\s*<\/span>/.exec(html);
    if (!pages || page >= +pages[1]) break;
  }
  return out;
}

/** events of every town of the region (chip cities and Okolice); Trójmiasto by default */
export async function fetchAll(region) {
  return (await pool(regionTowns(region), 3, readTown)).flat();
}
