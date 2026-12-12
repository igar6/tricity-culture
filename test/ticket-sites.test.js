// Czytniki serwisów biletowych: Ebilet, Biletyna, Eventim, Kupbilecik, Alebilet – na zapisanych odpowiedziach, bez sieci.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadFixture, assertEvent } from './helpers/readers.js';
import { REGION_TOWNS, REGIONS, canonicalCity, regionTowns } from '../src/region.js';
import * as ebilet from '../src/sources/ebilet.js';
import * as biletyna from '../src/sources/biletyna.js';
import * as eventim from '../src/sources/eventim.js';
import * as kupbilecik from '../src/sources/kupbilecik.js';
import * as alebilet from '../src/sources/alebilet.js';

/** Każde wydarzenie ma poprawny kształt, link do biletów i miasto w nazwie kanonicznej (albo spoza regionu). */
function assertTicketEvents(events, source) {
  assert.ok(events.length > 0, 'brak wydarzeń');
  for (const ev of events) {
    assertEvent(ev);
    assert.equal(ev.source, source);
    assert.match(String(ev.ticketUrl), /^https:\/\//, `ticketUrl: ${ev.title}`);
    assert.ok(ev.venue, `miejsce: ${ev.title}`);
    // miasto z regionu zawsze w pisowni kanonicznej
    if (canonicalCity(ev.city)) assert.equal(ev.city, canonicalCity(ev.city));
  }
}

const find = (events, title) => events.find((e) => e.title === title);

test('ebilet: wydarzenia z JSON wyszukiwarki, miasto z adresu, spoza regionu też', () => {
  const events = ebilet.parse(loadFixture('ebilet.json'));
  assertTicketEvents(events, 'ebilet');
  assert.equal(events.length, 11);
  const strauss = find(events, 'SYLWESTROWY Koncert Wiedeński Johann Strauss Gala');
  assert.equal(strauss.date, '2026-12-29');
  assert.equal(strauss.time, '19:00');
  assert.equal(strauss.venue, 'Sala Koncertowa Zarządu Morskiego Portu Gdynia S.A.');
  assert.equal(strauss.city, 'Gdynia');
  assert.equal(strauss.category, 'koncert');
  assert.equal(strauss.ticketUrl, 'https://www.ebilet.pl/klasyka/koncert/strauss-gala');
  // tytuł pisany wersalikami zamieniony na zwykły
  assert.ok(find(events, 'Świąteczne malowanie przy grzańcu'));
  // Poznań zostaje – odrzuci go dopiero filtr regionu w aggregate.js
  const poz = events.find((e) => e.city === 'Poznań');
  assert.ok(poz);
  assert.equal(poz.kids, true);
});

test('biletyna: wydarzenia z /ajax/events z ceną, Rumia kanonicznie, Warszawa zostaje', () => {
  const events = biletyna.parse(loadFixture('biletyna.json'));
  assertTicketEvents(events, 'biletyna');
  assert.equal(events.length, 12);
  const magic = find(events, 'Magic Christmas Concert');
  assert.equal(magic.date, '2026-12-06');
  assert.equal(magic.time, '18:00');
  assert.equal(magic.venue, 'Polsat Plus Arena Gdynia');
  assert.equal(magic.city, 'Gdynia');
  assert.equal(magic.price, 126.38);
  assert.equal(magic.category, 'koncert');
  assert.equal(magic.ticketUrl, 'https://biletyna.pl/koncert/Magic-Christmas-Concert?eid=618364');
  assert.equal(find(events, "Buffalo '66").note, 'DKF Marcello');
  const rumia = events.find((e) => e.venue === 'Hala MOSiR');
  assert.equal(rumia.city, 'Rumia');
  assert.equal(rumia.date, '2027-01-08');
  assert.ok(events.some((e) => e.city === 'Warszawa'));
});

test('eventim: terminy z productGroups, każdy z własnym miastem i linkiem', () => {
  const events = eventim.parse(loadFixture('eventim.json'));
  assertTicketEvents(events, 'eventim');
  assert.equal(events.length, 9);
  const badach = find(events, 'Kuba Badach: Jazzy Christmas');
  assert.equal(badach.date, '2027-01-06');
  assert.equal(badach.time, '20:00');
  assert.equal(badach.venue, 'Polsat Plus Arena Gdynia');
  assert.equal(badach.city, 'Gdynia');
  assert.equal(badach.category, 'koncert');
  assert.equal(badach.ticketUrl, 'https://www.eventim.pl/event/kuba-badach-jazzy-christmas-polsat-plus-arena-gdynia-21363035/');
  // dwa terminy tego samego spektaklu tego dnia
  const klim = events.filter((e) => e.date === '2027-02-16');
  assert.deepEqual(klim.map((e) => e.time), ['17:00', '20:15']);
  assert.equal(klim[0].category, 'teatr');
  assert.ok(events.some((e) => e.city === 'Warszawa'));
});

test('kupbilecik: karty listy wyników HTML, wyprzedane w notatce, Żelistrzewo zostaje', () => {
  const events = kupbilecik.parse(loadFixture('kupbilecik.html'));
  assertTicketEvents(events, 'kupbilecik');
  assert.equal(events.length, 9);
  const joanna = find(events, 'Joanna Knitter & Artur Jurek');
  assert.equal(joanna.date, '2026-12-06');
  assert.equal(joanna.time, '19:30');
  assert.equal(joanna.venue, 'Blues Club');
  assert.equal(joanna.city, 'Gdynia');
  assert.equal(joanna.category, 'koncert');
  assert.equal(joanna.note, 'wyprzedane');
  assert.equal(joanna.ticketUrl, 'https://www.kupbilecik.pl/pl/event/215155/gdynia/joanna-knitter-artur-jurek');
  assert.equal(find(events, 'Zero Presji Show').category, 'standup'); // listed as stand-up
  assert.ok(events.some((e) => e.city === 'Żelistrzewo'));
});

test('alebilet: wiersze listy miasta HTML, data i godzina z linku, Kraków zostaje', () => {
  const events = alebilet.parse(loadFixture('alebilet.html'));
  assertTicketEvents(events, 'alebilet');
  assert.equal(events.length, 9);
  const zero = find(events, 'Zero Presji Show');
  assert.equal(zero.date, '2026-12-08');
  assert.equal(zero.time, '18:30');
  assert.equal(zero.venue, 'Sala Koncertowa Portu Gdynia');
  assert.equal(zero.city, 'Gdynia');
  assert.equal(zero.stage, 'Ruciński, Sikora, Tremiszewski + goście');
  assert.equal(zero.ticketUrl, 'https://www.alebilet.pl/bilety/zero-presji-show/2026-12-08/18:30/rucinski-sikora-tremiszewski-goscie');
  assert.equal(events.filter((e) => e.title === 'Skrzypek na dachu').length, 4);
  assert.ok(events.some((e) => e.city === 'Kraków'));
});

/**
 * Podmienia fetch: zapisuje adresy, odpowiada `body(url)`; bez sieci.
 * Zwraca listę adresów, o które czytnik poprosił.
 */
function stubFetch(t, body) {
  const urls = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    urls.push(decodeURIComponent(String(url)));
    return new Response(body(String(url)));
  });
  return urls;
}

test('fetchAll: czyta tylko miejscowości regionu i nie więcej niż limit stron', async (t) => {
  // każda strona pełna – czytnik musi przerwać na własnym limicie stron
  const ebiletPage = JSON.stringify({ events: Array(100).fill(JSON.parse(loadFixture('ebilet.json')).events[0]), eventsCount: 5000 });
  const pages = {
    ebilet: () => ebiletPage,
    eventim: () => JSON.stringify({ ...JSON.parse(loadFixture('eventim.json')), totalPages: 50 }),
    alebilet: () => loadFixture('alebilet.html').replace('1 z 2', '1 z 50'),
  };
  const readers = { ebilet, eventim, alebilet };
  const towns = REGION_TOWNS.map((c) => c.toLowerCase());
  for (const [id, reader] of Object.entries(readers)) {
    const urls = stubFetch(t, pages[id]);
    const events = await reader.fetchAll();
    assert.ok(events.length > 0, id);
    assert.ok(urls.length > 0 && urls.length <= REGION_TOWNS.length * 3, `${id}: ${urls.length} zapytań`);
    // każde zapytanie dotyczy miejscowości regionu
    for (const u of urls) {
      const low = u.toLowerCase().replace(/-/g, ' ');
      const plain = low.normalize('NFD').replace(/[̀-ͯ]/g, '');
      assert.ok(
        towns.some((c) => low.includes(c) || plain.includes(c.normalize('NFD').replace(/[̀-ͯ]/g, ''))),
        `${id}: ${u}`,
      );
    }
    t.mock.restoreAll();
  }
});

test('fetchAll: Biletyna i Kupbilecik pytają o identyfikatory miast regionu, z limitem stron', async (t) => {
  const bil = stubFetch(t, () => loadFixture('biletyna.json'));
  await biletyna.fetchAll();
  const ids = new Set(bil.map((u) => /params\[ct\]=(\d+)/.exec(u)?.[1]));
  assert.deepEqual([...ids].sort(), Object.values(biletyna.CITY_IDS).map(String).sort());
  assert.ok(bil.length <= Object.keys(biletyna.CITY_IDS).length * 3);
  assert.deepEqual(Object.keys(biletyna.CITY_IDS).sort(), [...REGION_TOWNS].sort());
  t.mock.restoreAll();

  const kup = stubFetch(t, () => loadFixture('kupbilecik.html'));
  const events = await kupbilecik.fetchAll();
  for (const u of kup) assert.match(u, /qc=(\d+)&qcd=5/);
  const qc = new Set(kup.map((u) => /qc=(\d+)/.exec(u)[1]));
  assert.deepEqual([...qc].sort(), Object.values(kupbilecik.CITY_IDS).map(String).sort());
  assert.ok(Object.keys(kupbilecik.CITY_IDS).every((c) => REGION_TOWNS.includes(c)));
  assert.ok(kup.length <= Object.keys(kupbilecik.CITY_IDS).length * 3);
  // ta sama karta z kilku miejscowości (promień 5 km) tylko raz
  assert.equal(events.length, new Set(events.map((e) => e.ticketUrl)).size);
});

test('alebilet fetchAll: miejscowość bez listy (404) pomijana, inne błędy przerywają', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url) =>
    String(url).includes('/gdynia') ? new Response(loadFixture('alebilet.html')) : new Response('{}', { status: 404 }),
  );
  const events = await alebilet.fetchAll();
  assert.ok(events.length > 0);
  t.mock.restoreAll();
  t.mock.method(globalThis, 'fetch', async () => new Response('', { status: 403 }));
  await assert.rejects(alebilet.fetchAll(), /HTTP 403/);
});

test('fetchAll(\'slask\'): ticket sites ask only for Silesian towns and ids', async (t) => {
  const silesia = regionTowns('slask');
  const plain = (s) => s.toLowerCase().replace(/-/g, ' ').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l');
  const pages = {
    ebilet: () => loadFixture('ebilet.json'),
    eventim: () => loadFixture('eventim.json'),
    alebilet: () => loadFixture('alebilet.html'),
  };
  for (const [id, reader] of Object.entries({ ebilet, eventim, alebilet })) {
    const urls = stubFetch(t, pages[id]);
    await reader.fetchAll('slask');
    assert.ok(urls.length >= silesia.length, `${id}: ${urls.length} requests`);
    for (const u of urls) assert.ok(silesia.some((c) => plain(u).includes(plain(c))), `${id}: ${u}`);
    assert.ok(!urls.some((u) => /gdynia/i.test(u)), `${id} asked for Gdynia`);
    t.mock.restoreAll();
  }
  const bil = stubFetch(t, () => loadFixture('biletyna.json'));
  await biletyna.fetchAll('slask');
  const ids = new Set(bil.map((u) => /params\[ct\]=(\d+)/.exec(u)?.[1]));
  assert.deepEqual([...ids].sort(), Object.values(REGIONS.slask.biletyna).map(String).sort());
  t.mock.restoreAll();
  const kup = stubFetch(t, () => loadFixture('kupbilecik.html'));
  await kupbilecik.fetchAll('slask');
  const qc = new Set(kup.map((u) => /qc=(\d+)/.exec(u)[1]));
  assert.deepEqual([...qc].sort(), Object.values(REGIONS.slask.kupbilecik).map(String).sort());
});

test('ticket sites: the footer links a city page of the region (Katowice in Silesia, Gdynia as before)', async () => {
  const { registerSources, REGION_GROUPS } = await import('../src/aggregate.js');
  const urls = (region) => Object.fromEntries(registerSources(REGION_GROUPS[region], region).filter((s) => s.group === 'service').map((s) => [s.id, s.url]));
  const tri = urls('trojmiasto');
  const sl = urls('slask');
  assert.deepEqual(
    [tri.ebilet, tri.eventim, tri.alebilet, tri.biletyna, tri.kupbilecik],
    ['https://www.ebilet.pl/miasto/gdynia', 'https://www.eventim.pl/city/gdynia-1360/', 'https://www.alebilet.pl/gdynia', 'https://biletyna.pl/Gdynia', 'https://www.kupbilecik.pl/pl/city/113/gdynia'],
  );
  assert.deepEqual(
    [sl.ebilet, sl.eventim, sl.alebilet, sl.biletyna, sl.kupbilecik],
    ['https://www.ebilet.pl/miasto/katowice', 'https://www.eventim.pl/city/katowice-373/', 'https://www.alebilet.pl/katowice', 'https://biletyna.pl/Katowice', 'https://www.kupbilecik.pl/pl/city/61/katowice'],
  );
});
