// Źródło: Gdański Teatr Szekspirowski – teatrszekspirowski.pl/kalendarium (lista Elementora, kilka stron).
import { fetchText, stripTags, decodeEntities, pad, normTime, prettyTitle } from '../util.js';

const BASE = 'https://teatrszekspirowski.pl';
export const meta = { id: 'szekspirowski', name: 'Gdański Teatr Szekspirowski', url: `${BASE}/kalendarium/`, cities: ['gdansk'] };

const MAX_PAGES = 3;
const MONTHS_SHORT = { sty: 1, lut: 2, mar: 3, kwi: 4, maj: 5, cze: 6, lip: 7, sie: 8, wrz: 9, paź: 10, lis: 11, gru: 12 };

// klasy WordPressa "wydarzenie-…" -> kategoria aplikacji
function category(kinds) {
  if (kinds.includes('spektakl')) return 'teatr';
  if (kinds.includes('koncert') || kinds.includes('zlota-estrada')) return 'koncert';
  if (kinds.includes('warsztat')) return 'warsztaty';
  if (kinds.includes('wystawa')) return 'wystawa';
  if (kinds.includes('dla-dzieci')) return 'dzieci';
  return 'inne';
}

export function parse(html) {
  const out = [];
  for (const item of html.split('<div data-elementor-type="loop-item"').slice(1)) {
    const cls = /class="([^"]*e-loop-item[^"]*)"/.exec(item);
    const kinds = cls ? [...cls[1].matchAll(/wydarzenie-([a-z-]+)/g)].map((m) => m[1]) : [];
    const paras = [...item.matchAll(/<p class="[^"]*"[^>]*>([\s\S]*?)<\/p>/g)].map((m) => stripTags(m[1]));
    // pierwsze akapity: "13 gru 2026", "13.00"; pozycje z zakresem dat ("14-22 grudnia") są pomijane
    const d = /^(\d{1,2}) ([a-zź]{3}) (\d{4})$/.exec(paras[0] || '');
    const link = /dynamic-content-for-elementor-acf\s*"><a href="([^"]+)">([\s\S]*?)<\/a>/.exec(item);
    if (!d || !MONTHS_SHORT[d[2]] || !link) continue;
    const ticket = /<a href="(https?:\/\/[^"]+)"[^>]*btn-primary/.exec(item);
    out.push({
      source: 'szekspirowski',
      title: prettyTitle(stripTags(link[2])),
      date: `${d[3]}-${pad(MONTHS_SHORT[d[2]])}-${pad(d[1])}`,
      time: normTime(paras[1]),
      venue: 'Gdański Teatr Szekspirowski',
      stage: '',
      note: paras[3] || '',
      address: 'ul. Wojciecha Bogusławskiego 1',
      city: 'Gdańsk',
      category: category(kinds),
      kids: kinds.includes('dla-dzieci'),
      url: decodeEntities(link[1]),
      ticketUrl: ticket ? decodeEntities(ticket[1]) : null,
    });
  }
  return out;
}

export async function fetchAll() {
  const out = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const html = await fetchText(page === 1 ? meta.url : `${meta.url}${page}/`);
    out.push(...parse(html));
    const max = /data-max-page="(\d+)"/.exec(html);
    if (!max || page >= +max[1]) break;
  }
  return out;
}
