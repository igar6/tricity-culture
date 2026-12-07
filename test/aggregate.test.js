import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAggregator, createCache } from '../src/aggregate.js';

const DAY = '2026-12-06';
const RANGE = { from: DAY, to: DAY };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function ev(source, title, city, extra = {}) {
  return {
    source, title, city, date: DAY, time: '19:00', venue: `${source} venue`, category: 'teatr', kids: false,
    url: `https://example.org/${source}/${encodeURIComponent(title)}`, ticketUrl: null, ...extra,
  };
}

/** źródło-atrapa z fetchAll; gate – obietnica, na którą czeka (wolne źródło) */
function stub(id, events, { cities, gate, delay = 0 } = {}) {
  const src = {
    meta: { id, name: id, url: `https://example.org/${id}`, ...(cities && { cities }) },
    calls: 0,
    async fetchAll() {
      src.calls++;
      if (gate) await gate;
      if (delay) await sleep(delay);
      return events;
    },
  };
  return src;
}

/** atrapa trojmiasto.pl: czyta przez fetchRange(days, cities, cache) */
function listing(events) {
  const src = {
    meta: { id: 'trojmiasto', name: 'trojmiasto.pl', url: 'https://example.org/tm' },
    calls: 0,
    async fetchRange(days, cities, cache) {
      src.calls++;
      const key = `trojmiasto:${cities.join(',')}:${days[0]}`;
      const hit = cache.get(key);
      if (hit) return hit;
      cache.set(key, events);
      return events;
    },
  };
  return src;
}

function aggregator(groups, opts = {}) {
  return createAggregator({
    groups: { gdynia: [], gdansk: [], sopot: [], service: [], ...groups },
    cache: createCache({ file: null, now: opts.now }),
    ...opts,
  });
}

test('filtr regionu: tylko wybrane miasta, Okolice z flagą nearby, reszta odrzucona', async () => {
  const ticket = stub('bilety', [
    ev('bilety', 'Koncert w Gdyni', 'GDYNIA'),
    ev('bilety', 'Spektakl w Rumi', 'Rumia'),
    ev('bilety', 'Koncert w Gdańsku', 'Gdansk'),
    ev('bilety', 'Koncert w Warszawie', 'Warszawa'),
    ev('bilety', 'Bez miasta', ''),
  ]);
  const agg = aggregator({ service: [ticket] });

  const off = await agg.getEvents({ ...RANGE, cities: ['gdynia'] });
  assert.deepEqual(off.events.map((e) => e.title), ['Koncert w Gdyni']);
  assert.equal(off.events[0].city, 'Gdynia');
  assert.ok(!off.events[0].nearby);

  const on = await agg.getEvents({ ...RANGE, cities: ['gdynia'], okolice: true });
  assert.deepEqual(on.events.map((e) => e.title).sort(), ['Koncert w Gdyni', 'Spektakl w Rumi']);
  assert.equal(on.events.find((e) => e.city === 'Rumia').nearby, true);
  assert.equal(on.okolice, true);
});

test('łączenie: miejsce > serwis biletowy > trojmiasto.pl, tytuł miejsca i pierwszy link do biletów', async () => {
  const tm = listing([ev('trojmiasto', 'DZIADY – spektakl', 'Gdynia', { ticketUrl: 'https://tm/bilet' })]);
  const ticket = stub('bilety', [ev('bilety', 'Dziady – spektakl', 'Gdynia', { ticketUrl: 'https://bilety/1' })]);
  const place = stub('miejsce', [ev('miejsce', 'Dziady', 'Gdynia', { ticketUrl: null, stage: 'Duża Scena' })]);
  // kolejność w tabeli celowo odwrotna do priorytetu
  const agg = aggregator({ gdynia: [place], service: [tm, ticket] });
  const data = await agg.getEvents({ ...RANGE, cities: ['gdynia'] });
  assert.equal(data.events.length, 1);
  const [e] = data.events;
  assert.equal(e.title, 'Dziady');
  assert.equal(e.source, 'miejsce');
  assert.equal(e.stage, 'Duża Scena');
  assert.equal(e.ticketUrl, 'https://bilety/1');
  assert.deepEqual(e.sources, ['miejsce', 'bilety', 'trojmiasto']);
  assert.equal(e.links.length, 3);
});

test('źródło bez wydarzeń: ok:true, count:0; grupy w statusie źródeł', async () => {
  const empty = stub('pusty', []);
  const broken = stub('zepsuty', []);
  broken.fetchAll = async () => { throw new Error('HTTP 503'); };
  const agg = aggregator({ gdynia: [empty], service: [broken] }, { log: () => {} });
  const data = await agg.getEvents({ ...RANGE, cities: ['gdynia'] });
  const byId = Object.fromEntries(data.sources.map((s) => [s.id, s]));
  assert.equal(byId.pusty.ok, true);
  assert.equal(byId.pusty.count, 0);
  assert.equal(byId.pusty.group, 'gdynia');
  assert.equal(byId.zepsuty.ok, false);
  assert.equal(byId.zepsuty.group, 'service');
  assert.match(byId.zepsuty.error, /503/);
  assert.equal(data.complete, true);
  assert.deepEqual(data.pending, []);
});

test('odświeżanie: drugie w ciągu 5 minut nie czyści cache; refresh i dataAt w odpowiedzi', async () => {
  let clock = Date.parse('2026-12-06T10:00:00Z');
  const place = stub('miejsce', [ev('miejsce', 'Dziady', 'Gdynia')]);
  const agg = aggregator({ gdynia: [place] }, { now: () => clock });

  const first = await agg.getEvents({ ...RANGE, cities: ['gdynia'] });
  assert.equal(place.calls, 1);
  assert.deepEqual(first.refresh, { lastAt: null, nextAt: null });
  assert.equal(first.dataAt, '2026-12-06T10:00:00.000Z');

  clock += 60_000;
  const r1 = await agg.getEvents({ ...RANGE, cities: ['gdynia'], refresh: true });
  assert.equal(place.calls, 2);
  assert.equal(r1.refresh.lastAt, '2026-12-06T10:01:00.000Z');
  assert.equal(r1.refresh.nextAt, '2026-12-06T10:06:00.000Z');
  assert.equal(r1.dataAt, '2026-12-06T10:01:00.000Z');

  clock += 2 * 60_000;
  const r2 = await agg.getEvents({ ...RANGE, cities: ['gdynia'], refresh: true });
  assert.equal(place.calls, 2, 'odświeżenie w oknie 5 minut zignorowane');
  assert.equal(r2.refresh.lastAt, '2026-12-06T10:01:00.000Z');
  assert.equal(r2.dataAt, '2026-12-06T10:01:00.000Z');

  clock += 3 * 60_000;
  await agg.getEvents({ ...RANGE, cities: ['gdynia'], refresh: true });
  assert.equal(place.calls, 3, 'po 5 minutach odświeżenie znów przyjęte');
});

test('ładowanie stopniowe: pierwsza odpowiedź czeka tylko na miejsca w Gdyni, wolne źródło jako pending', async () => {
  let release;
  const gate = new Promise((r) => { release = r; });
  const place = stub('miejsce', [ev('miejsce', 'Dziady', 'Gdynia')], { delay: 20 });
  const slow = stub('wolny', [ev('wolny', 'Jazz nocą', 'Gdynia')], { gate });
  const agg = aggregator({ gdynia: [place], service: [slow] }, { budgetMs: 5000 });

  const t0 = Date.now();
  const first = await agg.getEvents({ ...RANGE, cities: ['gdynia'] });
  assert.ok(Date.now() - t0 < 2000, 'nie czeka na budżet czasu');
  assert.equal(first.complete, false);
  assert.deepEqual(first.pending, ['wolny']);
  assert.deepEqual(first.events.map((e) => e.title), ['Dziady']);
  assert.equal(first.sources.find((s) => s.id === 'wolny').pending, true);
  assert.equal(first.sources.find((s) => s.id === 'miejsce').pending, false);

  // drugie żądanie w trakcie korzysta z tego samego zadania
  const again = await agg.getEvents({ ...RANGE, cities: ['gdynia'] });
  assert.equal(again.complete, false);
  assert.equal(slow.calls, 1);

  release();
  await sleep(5);
  const later = await agg.getEvents({ ...RANGE, cities: ['gdynia'] });
  assert.equal(later.complete, true);
  assert.deepEqual(later.pending, []);
  assert.deepEqual(later.events.map((e) => e.title).sort(), ['Dziady', 'Jazz nocą']);
  assert.equal(slow.calls, 1, 'wynik z cache, bez ponownego czytania');
});

test('bez Gdyni pierwsza odpowiedź czeka na wszystko, najwyżej budżet czasu', async () => {
  const gate = new Promise(() => {}); // nigdy się nie kończy
  const sopotPlace = stub('sopocki', [ev('sopocki', 'Wystawa', 'Sopot')], { cities: ['sopot'], delay: 10 });
  const slow = stub('wolny', [], { gate });
  const agg = aggregator({ sopot: [sopotPlace], service: [slow] }, { budgetMs: 60 });
  const t0 = Date.now();
  const data = await agg.getEvents({ ...RANGE, cities: ['sopot'] });
  assert.ok(Date.now() - t0 >= 50, 'czekał na budżet');
  assert.deepEqual(data.events.map((e) => e.title), ['Wystawa']);
  assert.deepEqual(data.pending, ['wolny']);
  assert.equal(data.complete, false);
});

test('Gdynia: miejsca z Gdańska i Sopotu nie są czytane ani pokazywane w statusie', async () => {
  const gdyPlace = stub('gdynski', [ev('gdynski', 'Dziady', 'Gdynia')]);
  const gdaPlace = stub('gdanski', [ev('gdanski', 'Hamlet', 'Gdańsk')], { cities: ['gdansk'] });
  const both = stub('wybrzeze', [ev('wybrzeze', 'Kordian', 'Sopot')], { cities: ['gdansk', 'sopot'] });
  const sopPlace = stub('sopocki', [ev('sopocki', 'Wystawa', 'Sopot')], { cities: ['sopot'] });
  const agg = aggregator({ gdynia: [gdyPlace], gdansk: [gdaPlace, both], sopot: [sopPlace] });

  const data = await agg.getEvents({ ...RANGE, cities: ['gdynia'] });
  assert.equal(gdaPlace.calls + both.calls + sopPlace.calls, 0);
  assert.deepEqual(data.sources.map((s) => s.id), ['gdynski']);

  const sopot = await agg.getEvents({ ...RANGE, cities: ['sopot'] });
  assert.equal(gdaPlace.calls, 0);
  assert.equal(both.calls, 1);
  assert.equal(sopPlace.calls, 1);
  assert.deepEqual(sopot.sources.map((s) => s.id).sort(), ['sopocki', 'wybrzeze']);
  assert.deepEqual(sopot.events.map((e) => e.title).sort(), ['Kordian', 'Wystawa']);
});

test('rejestr źródeł: grupa, miasta i ranga każdego źródła', () => {
  const tm = listing([]);
  const ticket = stub('bilety', []);
  const place = stub('miejsce', []);
  const agg = aggregator({ gdynia: [place], service: [tm, ticket] });
  assert.deepEqual(
    agg.sources.map(({ id, group, cities, rank }) => ({ id, group, cities, rank })),
    [
      { id: 'miejsce', group: 'gdynia', cities: ['gdynia'], rank: 0 },
      { id: 'trojmiasto', group: 'service', cities: null, rank: 2 },
      { id: 'bilety', group: 'service', cities: null, rank: 1 },
    ],
  );
});

test('regions: Silesia never reads or shows a Trójmiasto cache entry; its refresh leaves Trójmiasto data', async () => {
  const cache = createCache({ file: null });
  const tmTicket = stub('bilety', [ev('bilety', 'Koncert w Gdyni', 'Gdynia')]);
  // a Silesian ticket answer may still hold a Gdynia event: it must not be shown in Silesia
  const slEvents = [ev('bilety', 'Koncert w Katowicach', 'KATOWICE'), ev('bilety', 'Koncert w Gdyni', 'Gdynia')];
  const slTicket = stub('bilety', slEvents);
  const regions = [];
  const read = slTicket.fetchAll;
  slTicket.fetchAll = (region) => { regions.push(region); return read(); };
  const tm = createAggregator({ groups: { service: [tmTicket] }, cache });
  const sl = createAggregator({ region: 'slask', groups: { service: [slTicket] }, cache });

  const t1 = await tm.getEvents({ ...RANGE, cities: ['gdynia'] });
  assert.equal(t1.region, 'trojmiasto');
  const s1 = await sl.getEvents({ ...RANGE, cities: ['katowice'] });
  assert.equal(s1.region, 'slask');
  assert.equal(slTicket.calls, 1, 'Silesia reads its own source, not the Trójmiasto cache entry');
  assert.deepEqual(regions, ['slask'], 'ticket reader told which region to read');
  assert.deepEqual(s1.events.map((e) => [e.title, e.city]), [['Koncert w Katowicach', 'Katowice']]);
  assert.ok(cache.get('trojmiasto:venue:bilety') && cache.get('slask:venue:bilety'));

  await sl.getEvents({ ...RANGE, cities: ['katowice'], refresh: true });
  assert.equal(slTicket.calls, 2);
  await tm.getEvents({ ...RANGE, cities: ['gdynia'] });
  assert.equal(tmTicket.calls, 1, 'Silesian refresh kept the Trójmiasto entry');
});

test('regions: Silesian first answer waits only on venues of Katowice, the default city', async () => {
  const gate = new Promise(() => {}); // never ends
  const kato = stub('nospr', [ev('nospr', 'Symfonia', 'Katowice')], { cities: ['katowice'], delay: 10 });
  const bytom = stub('opera', [], { cities: ['bytom'], gate });
  const slow = stub('wolny', [], { gate });
  const agg = createAggregator({
    region: 'slask', groups: { slask: [kato, bytom], service: [slow] }, cache: createCache({ file: null }), budgetMs: 5000,
  });
  const t0 = Date.now();
  const data = await agg.getEvents({ ...RANGE, cities: ['katowice', 'bytom'] });
  assert.ok(Date.now() - t0 < 2000, 'did not wait for the time budget');
  assert.deepEqual(data.events.map((e) => e.title), ['Symfonia']);
  assert.deepEqual(data.pending.sort(), ['opera', 'wolny']);
  assert.equal(agg.sources.find((s) => s.id === 'nospr').group, 'slask');
});
