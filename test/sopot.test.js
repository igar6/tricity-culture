import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as atelier from '../src/sources/atelier.js';
import * as pgs from '../src/sources/pgs.js';
import * as operaLesna from '../src/sources/operaLesna.js';
import * as muzeumSopotu from '../src/sources/muzeumSopotu.js';
import * as dworek from '../src/sources/dworekSierakowskich.js';
import { loadFixture, assertEvents } from './helpers/readers.js';

// Zapisane strony i odpowiedzi WordPressa z 2026-12-06 (test/fixtures/); bez sieci.
// Wystawy rozkładają się na dni od „dziś” – w testach dziś to stała data.
const TODAY = '2026-12-06';
const READERS = { atelier, pgs, operaLesna, muzeumSopotu, dworek };

test('miejsca w Sopocie: meta z miastem sopot, pusta lub obca strona daje []', () => {
  for (const [name, r] of Object.entries(READERS)) {
    assert.deepEqual(r.meta.cities, ['sopot'], name);
    assert.match(r.meta.url, /^https:\/\//, name);
    assert.deepEqual(r.parse('<html><body>Strona w przebudowie</body></html>', TODAY), [], name);
    assert.deepEqual(r.parse('', TODAY), [], name);
  }
});

test('Teatr Atelier: spektakle z repertuaru sezonu z datą i godziną', () => {
  const events = atelier.parse(loadFixture('atelier.html'));
  assertEvents(events, { city: 'Sopot' });
  assert.equal(events.length, 6);
  const first = events[0];
  assert.equal(first.title, 'Zbrodnia i kara | Fiodor Dostojewski');
  assert.equal(first.date, '2026-07-02');
  assert.equal(first.time, '19:30');
  assert.equal(first.venue, 'Teatr Atelier');
  assert.equal(first.category, 'teatr');
  assert.equal(first.url, 'https://teatratelier.pl/repertuar-2026/zbrodnia-i-kara-fiodor-dostojewski-2/');
  const concert = events.find((e) => e.date === '2026-07-08');
  assert.equal(concert.title, 'Koncert: Hanna Banaszak');
  assert.equal(concert.category, 'koncert');
});

test('Opera Leśna: wydarzenia z datą, godziną i linkiem do biletów', () => {
  const events = operaLesna.parse(loadFixture('operaLesna.html'));
  assertEvents(events, { city: 'Sopot' });
  const sylwester = events.find((e) => e.title === 'Sylwester pod Sceną');
  assert.equal(sylwester.date, '2026-12-31');
  assert.equal(sylwester.time, '20:00');
  assert.equal(sylwester.venue, 'Opera Leśna');
  assert.equal(sylwester.stage, 'Klub pod Sceną');
  assert.match(sylwester.ticketUrl, /^https:\/\/www\.bilety24\.pl\//);
  const hurts = events.find((e) => e.title === 'Hurts');
  assert.equal(hurts.category, 'koncert');
  const tour = events.find((e) => /spacer z przewodnikiem/.test(e.title));
  assert.equal(tour.ticketUrl, null);
  assert.notEqual(tour.category, 'koncert');
});

test('Muzeum Sopotu: wystawy jako wielodniowe, wydarzenie z godziną', () => {
  const events = muzeumSopotu.parse(loadFixture('muzeumSopotu.html'), TODAY);
  assertEvents(events, { city: 'Sopot' });
  const stawowie = events.filter((e) => e.title === 'Stawowie. Historia niedokończona');
  assert.ok(stawowie.length > 1, 'wystawa powinna trwać wiele dni');
  for (const e of stawowie) {
    assert.equal(e.startDate, '2026-09-01');
    assert.equal(e.endDate, '2027-03-31');
    assert.equal(e.multiDay, true);
    assert.equal(e.time, null);
    assert.equal(e.category, 'wystawa');
    assert.ok(e.date >= TODAY && e.date <= e.endDate, e.date);
  }
  assert.equal(stawowie[0].date, TODAY);
  const ev = events.find((e) => !e.multiDay);
  assert.equal(ev.date, '2026-12-07');
  assert.equal(ev.time, '17:00');
  assert.equal(ev.venue, 'Muzeum Sopotu');
});

test('Państwowa Galeria Sztuki: wystawy aktualne z zakresem dat i wydarzenia z „Kiedy”', () => {
  const events = pgs.parse(loadFixture('pgs.json'), TODAY);
  assertEvents(events, { city: 'Sopot' });
  const doOporu = events.filter((e) => e.title === 'Julia Tymańska i Marek Rachwalik Do oporu');
  assert.ok(doOporu.length > 1);
  assert.equal(doOporu[0].startDate, '2026-12-04');
  assert.equal(doOporu[0].endDate, '2027-01-17');
  assert.equal(doOporu[0].category, 'wystawa');
  const ujemna = events.find((e) => e.title === 'Ujemna wystawa');
  assert.equal(ujemna.startDate, '2026-10-22');
  assert.equal(ujemna.endDate, '2027-01-17');
  const linoryt = events.find((e) => /^Warsztaty linorytu/.test(e.title));
  assert.equal(linoryt.date, '2026-12-06');
  assert.equal(linoryt.time, '11:00');
  assert.equal(linoryt.category, 'warsztaty');
  assert.equal(linoryt.venue, 'Państwowa Galeria Sztuki');
  // komunikaty bez terminu (godziny otwarcia) nie są wydarzeniami
  assert.ok(!events.some((e) => /Zmiana godzin zwiedzania|Godziny otwarcia/.test(e.title)));
});

test('Dworek Sierakowskich: koncerty i wykłady z datą z tytułu, wystawa „czynna do”', () => {
  const events = dworek.parse(loadFixture('dworekSierakowskich.json'), TODAY);
  assertEvents(events, { city: 'Sopot' });
  const cwm = events.find((e) => e.date === '2026-11-26');
  assert.equal(cwm.title, 'Czwartkowe Wieczory Muzyczne');
  assert.equal(cwm.time, '18:00');
  assert.equal(cwm.category, 'koncert');
  assert.equal(cwm.venue, 'Dworek Sierakowskich');
  const lecture = events.find((e) => e.date === '2026-12-01');
  assert.equal(lecture.title, 'Wykład prof. Marka Sperskiego „Przyroda Doliny Swelini”');
  assert.equal(lecture.time, '17:00');
  assert.equal(lecture.category, 'spotkanie');
  const gruca = events.filter((e) => /^Alicja Gruca/.test(e.title));
  assert.ok(gruca.length > 1);
  assert.equal(gruca[0].startDate, '2026-12-04');
  assert.equal(gruca[0].endDate, '2027-01-05');
  assert.equal(gruca[0].category, 'wystawa');
  const stank = events.find((e) => /^Stefan Stankiewicz/.test(e.title));
  assert.equal(stank.title, 'Stefan Stankiewicz | wystawa malarstwa');
  assert.equal(stank.startDate, '2026-11-21');
  assert.equal(stank.endDate, '2026-12-31');
});
