// Source: ultramaryna.pl – a Silesian listing site. Its page is built by script, so we read the public GraphQL
// (GET admin.ultramaryna.pl/graphql); events come newest-published first, with their own dates in eventDetails.
import { fetchText, pad, addDays, todayWarsaw } from '../util.js';

const SITE = 'https://ultramaryna.pl';
const GRAPHQL = 'https://admin.ultramaryna.pl/graphql';
export const meta = { id: 'ultramaryna', name: 'Ultramaryna', url: `${SITE}/` };

const PAGE_SIZE = 100;
const PAGES = 2; // the most recently published 200 events cover everything upcoming
const MAX_RANGE_DAYS = 31;

const QUERY = `query($a:String){ events(first:${PAGE_SIZE}, after:$a){ pageInfo{ hasNextPage endCursor } nodes{
  title link eventDetails{ prices datesMultiple{ dateFrom dateTo hourFrom } location{ ... on Institution { title } } }
  cities{ nodes{ name } } eventTypes{ nodes{ name } } info{ heroImage{ sourceUrl } } } } }`;

function category(types) {
  const s = types.join(' ').toLowerCase();
  if (/dzieci|rodzin/.test(s)) return 'dzieci';
  if (/spektakl|teatr|kabaret/.test(s)) return 'teatr';
  if (/koncert|muzyk/.test(s)) return 'koncert';
  if (/wystaw|wernisaż|sztuk/.test(s)) return 'wystawa';
  if (/film|kino|seans/.test(s)) return 'film';
  if (/warsztat/.test(s)) return 'warsztaty';
  if (/spotkan|wykład|konferenc/.test(s)) return 'spotkanie';
  if (/festiwal/.test(s)) return 'festiwal';
  return 'inne';
}

/** admin.ultramaryna.pl/wydarzenie/x/ -> ultramaryna.pl/wydarzenie/x/ (the admin host is the data backend, not the site) */
export function publicLink(link) {
  return String(link).replace('://admin.ultramaryna.pl/', '://ultramaryna.pl/');
}

/** GraphQL answer -> events from `today` on; a multi-day event gives one event per day (at most MAX_RANGE_DAYS) */
export function parse(data, today = todayWarsaw()) {
  const out = [];
  for (const n of data?.data?.events?.nodes || []) {
    const dm = n.eventDetails?.datesMultiple;
    const start = dm?.dateFrom;
    const end = dm?.dateTo && dm.dateTo > start ? dm.dateTo : start;
    const city = n.cities?.nodes?.[0]?.name;
    if (!n.title || !n.link || !start || !city || end < today) continue;
    const types = (n.eventTypes?.nodes || []).map((t) => t.name);
    const hour = /^(\d{2}):(\d{2})/.exec(dm.hourFrom || '');
    const venue = (n.eventDetails?.location || []).map((l) => l?.title).filter(Boolean)[0] || '';
    const price = Number(/\d+/.exec(n.eventDetails?.prices || '')?.[0]);
    const base = {
      source: 'ultramaryna',
      title: n.title,
      time: hour ? `${pad(hour[1])}:${hour[2]}` : null,
      venue,
      stage: '',
      note: '',
      address: '',
      city,
      category: category(types),
      kids: /dzieci/i.test(types.join(' ')),
      price: price > 0 ? price : null,
      image: n.info?.heroImage?.sourceUrl || null,
      url: publicLink(n.link),
      ticketUrl: null,
    };
    if (end === start) {
      if (start >= today) out.push({ ...base, date: start });
      continue;
    }
    // a running event is listed from today, not from its first day
    for (let d = start > today ? start : today, i = 0; d <= end && i < MAX_RANGE_DAYS; d = addDays(d, 1), i++) {
      out.push({ ...base, date: d, startDate: start, endDate: end, multiDay: true });
    }
  }
  return out;
}

export async function fetchAll() {
  const out = [];
  let after = null;
  for (let page = 0; page < PAGES; page++) {
    const url = `${GRAPHQL}?${new URLSearchParams({ query: QUERY, variables: JSON.stringify({ a: after }) })}`;
    const data = JSON.parse(await fetchText(url));
    if (data.errors?.length) throw new Error(`GraphQL: ${data.errors[0].message}`);
    out.push(...parse(data));
    const info = data.data?.events?.pageInfo;
    if (!info?.hasNextPage) break;
    after = info.endCursor;
  }
  return out;
}
