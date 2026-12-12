import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as trojmiasto from './sources/trojmiasto.js';
import * as muzyczny from './sources/muzyczny.js';
import * as miejski from './sources/miejski.js';
import * as gdyniaGlowna from './sources/gdyniaGlowna.js';
import * as gck from './sources/gck.js';
import * as gcf from './sources/gcf.js';
import * as muzeumGdyni from './sources/muzeumGdyni.js';
import * as muzeumEmigracji from './sources/muzeumEmigracji.js';
import * as gdyniaArena from './sources/gdyniaArena.js';
import * as wybrzeze from './sources/wybrzeze.js';
import * as szekspirowski from './sources/szekspirowski.js';
import * as operaBaltycka from './sources/operaBaltycka.js';
import * as filharmonia from './sources/filharmonia.js';
import * as miniatura from './sources/miniatura.js';
import * as zak from './sources/zak.js';
import * as nck from './sources/nck.js';
import * as b90 from './sources/b90.js';
import * as staryManez from './sources/staryManez.js';
import * as atelier from './sources/atelier.js';
import * as pgs from './sources/pgs.js';
import * as operaLesna from './sources/operaLesna.js';
import * as muzeumSopotu from './sources/muzeumSopotu.js';
import * as dworekSierakowskich from './sources/dworekSierakowskich.js';
import * as ebilet from './sources/ebilet.js';
import * as biletyna from './sources/biletyna.js';
import * as eventim from './sources/eventim.js';
import * as kupbilecik from './sources/kupbilecik.js';
import * as alebilet from './sources/alebilet.js';
import * as nospr from './sources/nospr.js';
import * as teatrSlaski from './sources/teatrSlaski.js';
import * as spodek from './sources/spodek.js';
import * as operaSlaska from './sources/operaSlaska.js';
import * as teatrRozrywki from './sources/teatrRozrywki.js';
import * as ultramaryna from './sources/ultramaryna.js';
import * as bibliotekaGdynia from './sources/bibliotekaGdynia.js';
import * as bibliotekaGdansk from './sources/bibliotekaGdansk.js';
import * as bibliotekaKatowice from './sources/bibliotekaKatowice.js';
import * as bibliotekaZabrze from './sources/bibliotekaZabrze.js';
import * as bibliotekaTychy from './sources/bibliotekaTychy.js';
import { daysBetween, normTitle, STANDUP_RE } from './util.js';
import { canonicalCity, cityKey, isNearby, regionOf, DEFAULT_REGION } from './region.js';

// ---------- source registry ----------
// New source: an import above and an entry in its group's list in its region (REGION_GROUPS).
// Venues (every group but 'service') give meta.cities – the city keys they cover (default: the region's
// default city); they are read only when one of those cities is chosen.
// Services: trojmiasto.pl (read through fetchRange) first, then the ticket sites (fetchAll(region)).
export const SOURCE_GROUPS = {
  gdynia: [muzyczny, miejski, gdyniaGlowna, gck, gcf, muzeumGdyni, muzeumEmigracji, gdyniaArena, bibliotekaGdynia],
  // Teatr Wybrzeże gra też w Sopocie (meta.cities ['gdansk', 'sopot'])
  gdansk: [wybrzeze, szekspirowski, operaBaltycka, filharmonia, miniatura, zak, nck, b90, staryManez, bibliotekaGdansk],
  sopot: [atelier, pgs, operaLesna, muzeumSopotu, dworekSierakowskich],
  service: [trojmiasto, ebilet, biletyna, eventim, kupbilecik, alebilet],
};
/**
 * groups of sources per region; Silesia reads the ticket sites with its own towns and ids.
 * Silesian venues sit in one group 'slask' and name their cities in meta.cities (katowice, bytom, chorzow, zabrze, tychy);
 * ultramaryna.pl (a listing site) comes after the ticket sites, so a ticket card wins a duplicate.
 */
export const REGION_GROUPS = {
  trojmiasto: SOURCE_GROUPS,
  slask: {
    slask: [nospr, teatrSlaski, spodek, operaSlaska, teatrRozrywki, bibliotekaKatowice, bibliotekaZabrze, bibliotekaTychy],
    service: [ebilet, biletyna, eventim, kupbilecik, alebilet, ultramaryna],
  },
};

/** priorytet przy łączeniu duplikatów: miejsce 0, serwis biletowy 1, trojmiasto.pl (lista dni) 2 */
const RANK = { place: 0, ticket: 1, listing: 2 };

/**
 * group table -> flat list of sources with group, cities and rank
 * (order: venue groups in table order, e.g. Gdynia, Gdańsk, Sopot; services last)
 */
export function registerSources(groups, region = DEFAULT_REGION) {
  const order = [...Object.keys(groups).filter((g) => g !== 'service'), 'service'];
  const defaultCity = regionOf(region).defaultCity;
  return order.flatMap((group) =>
    (groups[group] || []).map((source) => {
      const place = group !== 'service';
      return {
        id: source.meta.id,
        name: source.meta.name,
        url: source.meta.urls?.[region] ?? source.meta.url, // a site may link a city page per region
        group,
        cities: place ? source.meta.cities || [defaultCity] : null,
        rank: place ? RANK.place : source.fetchRange ? RANK.listing : RANK.ticket,
        source,
      };
    }),
  );
}

const TTL_MS = 3 * 60 * 60 * 1000; // 3 h
const BUDGET_MS = 4000; // najdłuższe czekanie na pierwszą odpowiedź
const WARM_BUDGET_MS = 60 * 1000; // warm-up: longest wait for all sources of a region
const REFRESH_WINDOW_MS = 5 * 60 * 1000; // odświeżanie najwyżej raz na 5 minut
const FAIL_RETRY_MS = 60 * 1000; // nieudane źródło próbujemy znowu po minucie, nie przy każdym żądaniu
// względem kodu, nie katalogu roboczego
const CACHE_FILE = fileURLToPath(new URL('../data/cache.json', import.meta.url));

// ---------- prosty cache z zapisem na dysk (file: null – tylko w pamięci) ----------
export function createCache({ file = CACHE_FILE, ttlMs = TTL_MS, now = Date.now } = {}) {
  let store = {};
  if (file) {
    try { store = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* brak cache */ }
  }
  let saveTimer = null;
  function persist() {
    if (!file) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify(store));
    }, 500);
  }
  return {
    /** { t, v } świeżego wpisu albo null */
    entry(key) {
      const e = Object.hasOwn(store, key) ? store[key] : null;
      return e && now() - e.t < ttlMs ? e : null;
    },
    get(key) { return this.entry(key)?.v ?? null; },
    set(key, v) { store[key] = { t: now(), v }; persist(); },
    /** clears every entry, or only those whose key starts with prefix */
    clear(prefix) {
      if (prefix === undefined) store = {};
      else for (const key of Object.keys(store)) if (key.startsWith(prefix)) delete store[key];
      persist();
    },
  };
}

// ---------- łączenie duplikatów między źródłami ----------
function titlesMatch(a, b) {
  const x = normTitle(a), y = normTitle(b);
  if (!x || !y) return false;
  if (x === y) return true;
  const [s, l] = x.length < y.length ? [x, y] : [y, x];
  return s.length >= 5 && (l.startsWith(s) || l.includes(s));
}

/** events muszą być już ułożone wg rangi źródła – pierwsze w grupie zostaje kartą, kolejne ją uzupełniają */
function merge(events) {
  const groups = new Map(); // klucz: data|godzina|miasto
  const out = [];
  for (const ev of events) {
    const key = `${ev.date}|${ev.time || ''}|${ev.city}`;
    const bucket = groups.get(key) || [];
    const dup = bucket.find((o) => titlesMatch(o.title, ev.title));
    const link = { source: ev.source, url: ev.url, ticketUrl: ev.ticketUrl };
    if (dup) {
      dup.links.push(link);
      dup.sources.push(ev.source);
      dup.image ??= ev.image;
      dup.price ??= ev.price;
      dup.ticketUrl ||= ev.ticketUrl;
      dup.kids ||= ev.kids;
      if (dup.category === 'teatr' && ev.category === 'dzieci') dup.category = 'dzieci';
      // a ticket site may know a show is stand-up when the venue lists it as theatre or entertainment
      if (ev.category === 'standup' && ['teatr', 'rozrywka', 'inne'].includes(dup.category)) dup.category = 'standup';
      continue;
    }
    const item = { ...ev, sources: [ev.source], links: [link] };
    bucket.push(item);
    groups.set(key, bucket);
    out.push(item);
  }
  return out;
}

const iso = (t) => (t == null ? null : new Date(t).toISOString());

/**
 * One region's aggregator: source table, cache and clock injected (tests pass their own).
 * Jedno zadanie w toku na źródło i klucz żądania – kolejne żądania (odpytywanie co 2 s) korzystają z niego.
 * Regions may share one cache: every cache and running-read key starts with the region id, so their data never mix.
 */
export function createAggregator({
  region: regionId = DEFAULT_REGION,
  groups = REGION_GROUPS[regionOf(regionId).id],
  cache = createCache(),
  now = Date.now,
  budgetMs = BUDGET_MS,
  refreshWindowMs = REFRESH_WINDOW_MS,
  failRetryMs = FAIL_RETRY_MS,
  log = console.error,
} = {}) {
  const region = regionOf(regionId);
  const prefix = `${region.id}:`;
  const sources = registerSources(groups, region.id);
  const jobs = new Map(); // klucz -> { promise, outcome }
  let lastRefreshAt = null;

  /** cache, który zapamiętuje czas najstarszych danych przeczytanych przez zadanie */
  function trackingCache() {
    let oldest = null;
    const mark = (t) => { if (oldest === null || t < oldest) oldest = t; };
    return {
      get(key) {
        const e = cache.entry(prefix + key);
        if (!e) return null;
        mark(e.t);
        return e.v;
      },
      set(key, v) { cache.set(prefix + key, v); mark(now()); },
      oldest: () => oldest,
    };
  }

  function jobKey(s, days, cities) {
    return prefix + (s.source.fetchRange ? `${s.id}|${days[0]}|${days.at(-1)}|${cities.join(',')}` : s.id);
  }

  async function read(s, days, cities, tc) {
    if (s.source.fetchRange) return s.source.fetchRange(days, cities, tc);
    const key = `venue:${s.id}`;
    const hit = tc.get(key);
    if (hit) return hit;
    const ev = await s.source.fetchAll(region.id);
    tc.set(key, ev);
    return ev;
  }

  /** zadanie w toku (albo niedawno nieudane) jest współdzielone; udane znika – jego dane są w cache */
  function startJob(s, days, cities) {
    const key = jobKey(s, days, cities);
    const old = jobs.get(key);
    if (old && (!old.outcome || now() - old.outcome.end < failRetryMs)) return old;
    const job = { outcome: null };
    const t0 = now();
    const tc = trackingCache();
    job.promise = Promise.resolve()
      .then(() => read(s, days, cities, tc))
      .then(
        (events) => ({ ok: true, events, count: events.length, ms: now() - t0, at: iso(now()), dataAt: tc.oldest() ?? now() }),
        (err) => {
          log(`[${s.id}]`, err.message);
          return { ok: false, events: [], error: String(err.message || err), at: iso(now()), end: now() };
        },
      )
      .then((outcome) => {
        job.outcome = outcome;
        if (outcome.ok && jobs.get(key) === job) jobs.delete(key);
        return outcome;
      });
    jobs.set(key, job);
    return job;
  }

  /** refresh accepted at most once per window; clears this region's cache and remembered failures (not running reads) */
  function acceptRefresh() {
    if (lastRefreshAt !== null && now() - lastRefreshAt < refreshWindowMs) return false;
    lastRefreshAt = now();
    cache.clear(prefix);
    for (const [key, job] of jobs) if (job.outcome) jobs.delete(key);
    return true;
  }

  async function settleWithin(promises, ms) {
    let timer;
    await Promise.race([
      Promise.all(promises),
      new Promise((resolve) => { timer = setTimeout(resolve, ms); }),
    ]);
    clearTimeout(timer);
    // zadania z cache kończą się w mikrozadaniach – dajemy im jedną turę pętli
    await new Promise((resolve) => setImmediate(resolve));
  }

  /**
   * The first answer waits on the venues of the region's default city when it is chosen, otherwise on every
   * source, at most budgetMs. waitAll (cache warm-up) waits on every source, at most WARM_BUDGET_MS.
   */
  async function getEvents({ from, to, cities = [region.defaultCity], okolice = false, refresh = false, waitAll = false }) {
    if (refresh) acceptRefresh();
    const days = daysBetween(from, to);
    const chosen = new Set(cities);
    // venues only for chosen cities; registry order – venues of the default city start first
    const active = sources.filter((s) => !s.cities || s.cities.some((c) => chosen.has(c)));
    const started = active.map((s) => ({ s, job: startJob(s, days, cities) }));
    const first = !waitAll && chosen.has(region.defaultCity)
      ? started.filter(({ s }) => s.cities?.includes(region.defaultCity))
      : started;
    await settleWithin(first.map(({ job }) => job.promise), waitAll ? WARM_BUDGET_MS : budgetMs);

    const settled = started.filter(({ job }) => job.outcome);
    const inRange = (e) => e.date >= from && e.date <= to;
    const all = [...settled]
      .sort((a, b) => a.s.rank - b.s.rank)
      .flatMap(({ job }) => job.outcome.events)
      .filter(inRange)
      .map((e) => ({
        ...e,
        city: canonicalCity(e.city, region.id) || e.city,
        // venues file stand-up under theatre; the title tells it apart
        ...(STANDUP_RE.test(e.title) && { category: 'standup' }),
      }));
    const nearby = (e) => isNearby(e.city, region.id);
    const shown = (e) => chosen.has(cityKey(e.city, region.id)) || (okolice && nearby(e));
    const merged = merge(all)
      .filter(shown)
      .map((e, i) => ({ id: i, ...e, ...(nearby(e) && { nearby: true }) }));
    merged.sort((a, b) => (a.date + (a.time || '99')).localeCompare(b.date + (b.time || '99')));

    const pending = started.filter(({ job }) => !job.outcome).map(({ s }) => s.id);
    const okTimes = settled.filter(({ job }) => job.outcome.ok).map(({ job }) => job.outcome.dataAt);
    return {
      region: region.id,
      from,
      to,
      cities,
      okolice,
      events: merged,
      sources: started.map(({ s, job }) => {
        const o = job.outcome;
        const state = !o ? {} : o.ok ? { ok: true, count: o.count, ms: o.ms, at: o.at } : { ok: false, error: o.error, at: o.at };
        return { id: s.id, name: s.name, url: s.url, group: s.group, ...state, pending: !o };
      }),
      pending,
      complete: pending.length === 0,
      refresh: { lastAt: iso(lastRefreshAt), nextAt: lastRefreshAt === null ? null : iso(lastRefreshAt + refreshWindowMs) },
      dataAt: okTimes.length ? iso(Math.min(...okTimes)) : null,
    };
  }

  return { getEvents, sources };
}

export const cache = createCache();
// one aggregator per region, all on the shared cache (keys start with the region id)
const aggregators = Object.fromEntries(
  Object.keys(REGION_GROUPS).map((id) => [id, createAggregator({ region: id, groups: REGION_GROUPS[id], cache })]),
);
/** registered sources per region: { id, name, url, group, cities, rank, source } */
export const REGION_SOURCES = Object.fromEntries(Object.entries(aggregators).map(([id, a]) => [id, a.sources]));
/** sources of Trójmiasto */
export const SOURCES = REGION_SOURCES[DEFAULT_REGION];
/** events of a region (unknown or missing region – Trójmiasto) */
export function getEvents({ region, ...query }) {
  return aggregators[regionOf(region).id].getEvents(query);
}
