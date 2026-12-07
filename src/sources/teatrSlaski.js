// Source: Teatr Śląski (Katowice) – teatrslaski.art.pl/repertuar (the whole season on one page, one block per month).
import { fetchText, stripTags, decodeEntities, pad, prettyTitle } from '../util.js';

const BASE = 'https://teatrslaski.art.pl';
export const meta = { id: 'teatrSlaski', name: 'Teatr Śląski', url: `${BASE}/repertuar`, cities: ['katowice'] };

export function parse(html) {
  const out = [];
  for (const block of html.split('<li class="item swiper-slide"').slice(1)) {
    // the block's month: data-date-act="202612"
    const act = /data-date-act="(\d{4})\d{2}"/.exec(block);
    if (!act) continue;
    for (const day of block.split('<div class="day row">').slice(1)) {
      const dm = /text--32">\s*(\d{1,2})\.(\d{1,2})\s*<\/div>/.exec(day);
      if (!dm) continue;
      const date = `${act[1]}-${pad(dm[2])}-${pad(dm[1])}`;
      for (const ev of day.split('<div class="event ').slice(1)) {
        const title = /data-title">([\s\S]*?)<\/div>/.exec(ev);
        const link = /<a class="btn[^"]*" href="(https?:\/\/[^"]+)"/.exec(ev);
        if (!title || !link) continue;
        const time = /class="hour[^"]*">\s*(\d{2}:\d{2})/.exec(ev)?.[1] ?? null;
        const stage = stripTags(/class="place[^"]*data-place"[^>]*>([\s\S]*?)<\/span>/.exec(ev)?.[1] || '');
        const label = stripTags(/class="category">([\s\S]*?)<\/span>/.exec(ev)?.[1] || '');
        const url = decodeEntities(link[1]);
        out.push({
          source: 'teatrSlaski',
          title: prettyTitle(stripTags(title[1])),
          date,
          time,
          venue: 'Teatr Śląski',
          stage,
          note: label,
          address: 'Rynek 2',
          city: 'Katowice',
          category: /dzieci|młod/i.test(label) ? 'dzieci' : 'teatr',
          kids: /dzieci/i.test(label),
          url,
          ticketUrl: url,
        });
      }
    }
  }
  return out;
}

export async function fetchAll() {
  return parse(await fetchText(meta.url));
}
