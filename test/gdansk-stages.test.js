// Czytniki gdańskich teatrów i sal koncertowych na zapisanych stronach (bez sieci).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadFixture, assertEvents } from './helpers/readers.js';
import * as wybrzeze from '../src/sources/wybrzeze.js';
import * as szekspirowski from '../src/sources/szekspirowski.js';
import * as operaBaltycka from '../src/sources/operaBaltycka.js';
import * as filharmonia from '../src/sources/filharmonia.js';
import * as miniatura from '../src/sources/miniatura.js';

test('Teatr Wybrzeże: Scena Kameralna w Sopocie, pozostałe sceny w Gdańsku', () => {
  assert.deepEqual(wybrzeze.meta.cities, ['gdansk', 'sopot']);
  const events = wybrzeze.parse(loadFixture('wybrzeze.html'));
  assertEvents(events);
  const kameralna = events.filter((e) => e.stage === 'Scena Kameralna');
  assert.ok(kameralna.length > 0, 'brak Sceny Kameralnej');
  for (const e of kameralna) assert.equal(e.city, 'Sopot');
  const other = events.filter((e) => e.stage !== 'Scena Kameralna');
  assert.ok(other.length > 0);
  for (const e of other) assert.equal(e.city, 'Gdańsk');
  const first = events.find((e) => e.title === 'Testament psa');
  assert.equal(first.date, '2026-12-06');
  assert.equal(first.time, '19:00');
  assert.equal(first.url, 'https://teatrwybrzeze.pl/spektakle/testament-psa');
  assert.ok(events.some((e) => /^https:\/\/bilety\.teatrwybrzeze\.pl\//.test(e.ticketUrl)), 'brak linku do biletów');
});

test('Gdański Teatr Szekspirowski: daty z kalendarium, bilety, kategorie', () => {
  assert.deepEqual(szekspirowski.meta.cities, ['gdansk']);
  const events = szekspirowski.parse(loadFixture('szekspirowski.html'));
  assertEvents(events, { city: 'Gdańsk' });
  const concert = events.find((e) => e.title.startsWith('Alicja Majewska'));
  assert.equal(concert.date, '2026-12-12');
  assert.equal(concert.time, '18:00');
  assert.match(concert.ticketUrl, /^https:\/\/bilety\.teatrszekspirowski\.pl\//);
  const play = events.find((e) => e.title === 'Opowieść Wigilijna');
  assert.equal(play.category, 'teatr');
  assert.equal(play.kids, true);
  // pozycje bez jednej daty (zwiedzanie, wystawa trwająca tygodniami) są pomijane
  assert.ok(!events.some((e) => /Zwiedzanie|szkicuje/.test(e.title)));
});

test('Opera Bałtycka: data i godzina z adresu wydarzenia, bilety24, edukacja dla dzieci', () => {
  assert.deepEqual(operaBaltycka.meta.cities, ['gdansk']);
  const events = operaBaltycka.parse(loadFixture('operaBaltycka.html'));
  assertEvents(events, { city: 'Gdańsk' });
  const soldOut = events.find((e) => e.date === '2026-12-05');
  assert.equal(soldOut.title, 'Straszny dwór');
  assert.equal(soldOut.time, '18:00');
  assert.equal(soldOut.ticketUrl, null);
  assert.equal(soldOut.url, 'https://operabaltycka.pl/wydarzenie/straszny-dwor-1/2026-12-05_18:00');
  const kids = events.find((e) => e.title === 'Pomposo i...');
  assert.equal(kids.kids, true);
  assert.match(kids.ticketUrl, /^https:\/\/opera-baltycka\.bilety24\.pl\//);
});

test('Polska Filharmonia Bałtycka: sala, bilety, wydarzenia poza Gdańskiem pominięte', () => {
  assert.deepEqual(filharmonia.meta.cities, ['gdansk']);
  const events = filharmonia.parse(loadFixture('filharmonia.html'));
  assertEvents(events, { city: 'Gdańsk' });
  const first = events[0];
  assert.equal(first.date, '2026-12-06');
  assert.equal(first.time, '12:00');
  assert.equal(first.stage, 'Sala Koncertowa');
  assert.equal(first.kids, true);
  assert.ok(events.some((e) => /^https:\/\/www\.bilety24\.pl\//.test(e.ticketUrl)), 'brak linku do biletów');
  assert.ok(!events.some((e) => /Gniewin/.test(e.stage + e.venue)), 'wydarzenie spoza Gdańska');
});

test('Teatr Miniatura: teatr dla dzieci, data z nagłówka miesiąca', () => {
  assert.deepEqual(miniatura.meta.cities, ['gdansk']);
  const events = miniatura.parse(loadFixture('miniatura.html'));
  assertEvents(events, { city: 'Gdańsk' });
  for (const e of events) assert.equal(e.kids, true);
  const first = events[0];
  assert.equal(first.date, '2026-12-08');
  assert.equal(first.time, '17:30');
  assert.equal(first.url, 'https://teatrminiatura.pl/r/swiatecznie-zaczytani-rodzinne-czytania-performatywne/');
  assert.ok(events.some((e) => /^https:\/\/sklep\.teatrminiatura\.pl\//.test(e.ticketUrl)), 'brak linku do biletów');
});

test('nieczytelna strona: parse zwraca [] i fetchAll zwraca [] zamiast błędu', async () => {
  const readers = [wybrzeze, szekspirowski, operaBaltycka, filharmonia, miniatura];
  for (const r of readers) assert.deepEqual(r.parse('<html><body>Przerwa techniczna</body></html>'), [], r.meta.id);
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response('<html><body>Przerwa techniczna</body></html>', { status: 200 });
  try {
    for (const r of readers) assert.deepEqual(await r.fetchAll(), [], r.meta.id);
  } finally {
    globalThis.fetch = realFetch;
  }
});
