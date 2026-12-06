// Czytniki gdańskich klubów i centrów kultury: Klub Żak, NCK, B90, Stary Maneż – na zapisanych stronach, bez sieci.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as zak from '../src/sources/zak.js';
import * as nck from '../src/sources/nck.js';
import * as b90 from '../src/sources/b90.js';
import * as staryManez from '../src/sources/staryManez.js';
import { loadFixture, assertEvents } from './helpers/readers.js';

const TODAY = '2026-12-06'; // dzień pobrania zapisanych stron
const CITY = 'Gdańsk';

const find = (events, title, date) => events.find((e) => e.title === title && (!date || e.date === date));

test('wszystkie cztery czytniki to miejsca w Gdańsku', () => {
  for (const r of [zak, nck, b90, staryManez]) {
    assert.deepEqual(r.meta.cities, ['gdansk'], r.meta.id);
    assert.match(r.meta.url, /^https:\/\//, r.meta.id);
  }
});

test('Klub Żak: data, godzina, kategoria, wydarzenia wielodniowe', () => {
  const events = zak.parse(loadFixture('zak.html'), { today: TODAY });
  assertEvents(events, { city: CITY });
  const hairy = find(events, 'Hairy tale', '2026-12-04');
  assert.ok(hairy, 'brak "Hairy tale"');
  assert.equal(hairy.time, '19:00');
  assert.equal(hairy.venue, 'Klub Żak');
  assert.equal(hairy.url, 'https://klubzak.com.pl/pl/kalendarz/Hairy-tale~z3981');
  // seans filmowy z opisem "reżyser – kraj – rok – N min." to film, na każdy dzień od 4 do 9 grudnia
  const film = events.filter((e) => e.title === 'Sekrety i kłamstwa');
  assert.deepEqual(film.map((e) => e.date), ['2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09']);
  assert.ok(film.every((e) => e.category === 'film' && e.multiDay && e.endDate === '2026-12-09' && e.time === null));
  // kategoria strony filtra uzupełnia nierozpoznane, nie nadpisuje rozpoznanych
  assert.equal(find(events, 'Hairy tale').category, 'inne');
  const asStage = zak.parse(loadFixture('zak.html'), { today: TODAY, category: 'teatr' });
  assert.equal(find(asStage, 'Hairy tale').category, 'teatr');
  assert.equal(find(asStage, 'Grupa projektowa Klubu Żak').category, 'warsztaty');
});

test('NCK: godzina z opisu, scena, kategoria z tagów; wydarzenia spoza Gdańska pominięte', () => {
  const events = nck.parse(loadFixture('nck.html'));
  assertEvents(events, { city: CITY });
  const jazz = events.find((e) => e.title.startsWith('Wojtek Mazolewski'));
  assert.ok(jazz, 'brak koncertu Wojtka Mazolewskiego');
  assert.equal(jazz.date, '2026-12-29');
  assert.equal(jazz.time, '19:00');
  assert.equal(jazz.category, 'koncert');
  assert.equal(jazz.stage, 'Centrum św. Jana');
  assert.equal(jazz.url, 'https://www.nck.org.pl/pl/wydarzenie/7301/wojtek-mazolewski-solo-pomorski-jazz');
  assert.ok(events.some((e) => e.category === 'spotkanie'), 'brak spotkania');
  assert.ok(!events.some((e) => /Ustk|Kwidzyn/.test(e.stage + e.address + e.note)), 'wydarzenie spoza Gdańska');
});

test('B90: koncerty z datą i adresem strony wydarzenia', () => {
  const events = b90.parse(loadFixture('b90.html'));
  assertEvents(events, { city: CITY });
  assert.equal(events.length, 12);
  const rasmus = find(events, 'The Rasmus');
  assert.ok(rasmus, 'brak The Rasmus');
  assert.equal(rasmus.date, '2027-01-31');
  assert.equal(rasmus.time, null);
  assert.equal(rasmus.category, 'koncert');
  assert.equal(rasmus.venue, 'B90');
  assert.equal(rasmus.url, 'https://www.b90.pl/music_event/the-rasmus/');
  assert.ok(find(events, 'Kaz bałagane „fish & tits”'), 'tytuł z encjami nie został odkodowany');
});

test('Stary Maneż: kilka godzin to kilka wydarzeń, link do biletów, odwołane', () => {
  const events = staryManez.parse(loadFixture('staryManez.html'));
  assertEvents(events, { city: CITY });
  const kmn = events.filter((e) => e.date === '2026-12-14');
  assert.deepEqual(kmn.map((e) => e.time), ['17:30', '20:30']);
  assert.ok(kmn.every((e) => /cid,1299\.html#tickets$/.test(e.ticketUrl)));
  const fair = events.find((e) => e.date === '2026-12-06');
  assert.equal(fair.time, '11:00');
  assert.equal(fair.ticketUrl, null, '"Wstęp wolny" to nie link do biletów');
  const cancelled = events.find((e) => /cid,1347\.html$/.test(e.url));
  assert.equal(cancelled.cancelled, true);
  assert.equal(cancelled.ticketUrl, null);
});

test('strona bez listy wydarzeń (zmieniona lub zablokowana) daje pustą listę', () => {
  const empty = '<!DOCTYPE html><html><body><p>Access denied</p></body></html>';
  assert.deepEqual(zak.parse(empty, { today: TODAY }), []);
  assert.deepEqual(nck.parse(empty), []);
  assert.deepEqual(b90.parse(empty), []);
  assert.deepEqual(staryManez.parse(empty), []);
});

test('Klub Żak fetchAll: kategorie ze stron filtra, bez powtórzeń, bez sieci', async (t) => {
  const page = loadFixture('zak.html');
  const asked = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    asked.push(String(url));
    if (String(url).includes('category=kino')) return new Response(page);
    if (String(url).includes('category=')) return new Response('<html></html>');
    return new Response(page);
  });
  const events = await zak.fetchAll({ today: TODAY });
  assertEvents(events, { city: CITY });
  assert.ok(asked.some((u) => u.includes('category=kino')));
  const keys = events.map((e) => `${e.url}|${e.date}|${e.time}`);
  assert.equal(new Set(keys).size, keys.length, 'powtórzone wydarzenia');
  // strona filtra "kino" uzupełnia kategorię nierozpoznanych; rozpoznane zostają
  assert.equal(find(events, 'Hairy tale').category, 'film');
  assert.equal(find(events, 'Grupa projektowa Klubu Żak').category, 'warsztaty');
});
