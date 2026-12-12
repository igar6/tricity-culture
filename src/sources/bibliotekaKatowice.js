// Source: Miejska Biblioteka Publiczna w Katowicach (all branches) – mbp.katowice.pl/kalendarium (JEvents).
// The month view (/kalendarium/kalendarzmiesiaca/RRRR/M) holds every event; its tooltip gives the categories,
// the date ("Czwartek, 10 Gru. 2026 r., godz. 17:00", exhibitions "… do Czwartek, 31 Gru. 2026 r.") and the branch.
// The list view and the iCal export are closed (only exhibitions / HTTP 403).
import { fetchText, stripTags, decodeEntities, pad, normTime, libraryCategory, exhibitionDays, todayWarsaw, addDays } from '../util.js';

const BASE = 'https://mbp.katowice.pl';
export const meta = { id: 'bibliotekaKatowice', name: 'MBP Katowice', url: `${BASE}/kalendarium`, cities: ['katowice'] };

const MONTHS = { sty: 1, lut: 2, mar: 3, kwi: 4, maj: 5, cze: 6, lip: 7, sie: 8, wrz: 9, paź: 10, paz: 10, lis: 11, gru: 12 };
const DATE_RE = /(\d{1,2})\s+([a-ząćęłńóśźż]{3})\.?\s+(\d{4})/gi;

function dates(text) {
  return [...text.matchAll(DATE_RE)]
    .map((m) => MONTHS[m[2].toLowerCase()] && `${m[3]}-${pad(MONTHS[m[2].toLowerCase()])}-${pad(m[1])}`)
    .filter(Boolean);
}

export function parse(html, today = todayWarsaw()) {
  const out = [];
  const seen = new Set();
  // the tooltip sits in title (week view) or in title and data-bs-content (month view): read all attributes
  const tips = String(html).matchAll(/hasjevtip"((?:\s+[\w-]+="[^"]*")+)> <a class=cal_titlelink href=([^ >]+)>([\s\S]*?)<\/a>/g);
  for (const [, rawTip, href, rawTitle] of tips) {
    const tip = decodeEntities(rawTip);
    const cats = stripTags(/jevtt_title[^>]*>([\s\S]*?)<\/div>/.exec(tip)?.[1] || '');
    const [when = '', branch = ''] = [...tip.matchAll(/<center>([\s\S]*?)<\/center>/g)]
      .map((m) => stripTags(m[1]))
      .filter(Boolean);
    const [start, end] = dates(when);
    const time = normTime(/godz\.\s*(\d{1,2}:\d{2})/.exec(when)?.[1]);
    // the month view puts the hour before the title
    const title = stripTags(rawTitle).replace(/^\d{1,2}:\d{2}\s+/, '');
    // notices (opening hours on holidays) share the calendar
    if (!start || !title || /ogłoszeni/i.test(cats)) continue;
    const url = BASE + decodeEntities(href);
    const base = {
      source: 'bibliotekaKatowice',
      title,
      venue: 'MBP Katowice',
      stage: branch,
      note: '',
      address: '',
      city: 'Katowice',
      kids: /dla dzieci/i.test(cats),
      url,
      ticketUrl: null,
    };
    const push = (ev) => {
      const key = `${url}|${ev.date}|${ev.time}`;
      if (!seen.has(key)) { seen.add(key); out.push(ev); }
    };
    if (!time && /wystaw/i.test(cats)) {
      const last = end || start;
      for (const date of exhibitionDays(start, last, today)) {
        push({ ...base, date, time: null, startDate: start, endDate: last, multiDay: last !== start, category: 'wystawa' });
      }
      continue;
    }
    push({ ...base, date: start, time, category: libraryCategory(title) });
  }
  return out;
}

export async function fetchAll() {
  const today = todayWarsaw();
  const next = addDays(`${today.slice(0, 7)}-01`, 32);
  const months = [today, next].map((d) => `${+d.slice(0, 4)}/${+d.slice(5, 7)}`);
  const pages = await Promise.all(months.map((m) => fetchText(`${BASE}/kalendarium/kalendarzmiesiaca/${m}`)));
  // an exhibition shows in both months: parse them together so it is listed once per day
  return parse(pages.join('\n'), today);
}
