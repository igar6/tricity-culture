// Czytniki nowych miejsc w Gdyni: kino GCF, Muzeum Miasta Gdyni, Muzeum Emigracji, Polsat Plus Arena Gdynia.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadFixture, assertEvents } from './helpers/readers.js';
import * as gcf from '../src/sources/gcf.js';
import * as muzeumGdyni from '../src/sources/muzeumGdyni.js';
import * as muzeumEmigracji from '../src/sources/muzeumEmigracji.js';
import * as gdyniaArena from '../src/sources/gdyniaArena.js';

const TODAY = '2026-12-06'; // dzień zapisania stron w test/fixtures

test('GCF: seanse z repertuaru, kategoria film, sala i link do biletu', () => {
  const events = gcf.parse(loadFixture('gcf.html'));
  assertEvents(events, { city: 'Gdynia' });
  assert.ok(events.length >= 50, `za mało seansów: ${events.length}`);
  for (const e of events) {
    assert.equal(e.category, 'film');
    assert.equal(e.venue, 'Gdyńskie Centrum Filmowe');
    assert.match(e.time, /^\d{2}:\d{2}$/);
    assert.match(e.ticketUrl, /^https:\/\/bilet\.gcf\.org\.pl\//);
  }
  const behemot = events.find((e) => e.title === 'Behemot!' && e.date === '2026-12-06');
  assert.ok(behemot, 'brak seansu "Behemot!" 6.12');
  assert.equal(behemot.time, '20:00');
  assert.equal(behemot.stage, 'Sala Warszawa');
  assert.equal(behemot.url, 'https://gcf.org.pl/repertuar/behemot');
  assert.ok(!behemot.ticketUrl.includes('&amp;'), 'encje w linku do biletu');
});

test('Muzeum Miasta Gdyni: wydarzenia z godziną i wystawy jako zakres dat', () => {
  const events = muzeumGdyni.parse(loadFixture('muzeumGdyni.html'), loadFixture('muzeumGdyni-events.json'), TODAY);
  assertEvents(events, { city: 'Gdynia' });
  const book = events.find((e) => e.title.startsWith('Pracownia z widokiem na morze'));
  assert.ok(book, 'brak spotkania o książce');
  assert.equal(book.date, '2026-12-11');
  assert.equal(book.time, '18:00');
  assert.ok(book.title.includes('–'), 'encje w tytule nie zdekodowane');

  const kachu = events.filter((e) => e.title.startsWith('Kachu Totalny') && e.multiDay);
  assert.ok(kachu.length > 1, 'wystawa powinna trwać wiele dni');
  for (const e of kachu) {
    assert.equal(e.category, 'wystawa');
    assert.equal(e.time, null);
    assert.equal(e.startDate, '2026-07-04');
    assert.equal(e.endDate, '2027-02-28');
    assert.ok(e.date >= TODAY && e.date <= e.endDate, `dzień wystawy poza zakresem: ${e.date}`);
  }
  assert.equal(kachu[0].date, TODAY, 'trwająca wystawa zaczyna się od dziś');
  // rok początku brany z końca zakresu: "18.02 – 31.12.2026"
  const x10 = events.find((e) => e.title === 'GDYNIA X 10');
  assert.equal(x10.startDate, '2026-02-18');
  assert.equal(x10.endDate, '2026-12-31');
  assert.equal(events.filter((e) => e.title === 'GDYNIA X 10').at(-1).date, '2026-12-31');
});

test('Muzeum Emigracji: wydarzenia z godziną, wystawa czasowa jako zakres dat', () => {
  const events = muzeumEmigracji.parse(loadFixture('muzeumEmigracji.html'), TODAY);
  assertEvents(events, { city: 'Gdynia' });
  for (const e of events) assert.equal(e.venue, 'Muzeum Emigracji');
  const club = events.find((e) => e.title === 'Klub Malucha');
  assert.ok(club, 'brak "Klub Malucha"');
  assert.equal(club.date, '2026-12-09');
  assert.equal(club.time, '15:30');
  assert.equal(club.endTime, '17:30');
  assert.equal(club.kids, true);
  assert.equal(club.url, 'https://polska1.pl/events/klub-malucha/');

  const gen = events.filter((e) => e.title.startsWith('GEN.100'));
  assert.ok(gen.length > 1);
  assert.ok(gen.every((e) => e.multiDay && e.category === 'wystawa' && e.time === null));
  assert.equal(gen[0].startDate, '2026-10-17');
  assert.equal(gen[0].endDate, '2027-02-28');
  assert.equal(gen[0].date, TODAY);
  // powtarzane wydarzenie z tym samym adresem ma osobne daty
  const quiz = events.filter((e) => e.title.startsWith('International pop quiz')).map((e) => e.date);
  assert.deepEqual(quiz, ['2026-12-11', '2026-12-18']);
});

test('Polsat Plus Arena Gdynia: koncerty i sport, wydarzenie wielodniowe na każdy dzień', () => {
  const events = gdyniaArena.parse(loadFixture('gdyniaArena.html'));
  assertEvents(events, { city: 'Gdynia' });
  const cats = new Set(events.map((e) => e.category));
  assert.ok(cats.has('koncert') && cats.has('sport'), [...cats].join());
  const badach = events.find((e) => e.title === 'Kuba Badach');
  assert.equal(badach.date, '2027-01-06');
  assert.equal(badach.time, '20:00');
  assert.equal(badach.category, 'koncert');
  assert.equal(badach.venue, 'Polsat Plus Arena Gdynia');
  assert.equal(badach.url, 'https://polsatplusarena.gdynia.pl/kalendarz-wydarzen/kuba-badach/');
  // data-event_date='["2026-12-07",…,"2026-12-11"]' -> pięć dni o tej samej godzinie
  const series = events.filter((e) => e.date >= '2026-12-07' && e.date <= '2026-12-11');
  assert.equal(series.length, 5);
  assert.ok(series.every((e) => e.title === series[0].title && e.time === '17:00'));
});

test('Polsat Plus Arena Gdynia: link do biletu ze strony wydarzenia', () => {
  const html = `<footer class="event__tickets" id="tickets">
    <h2 class="event__title has-ornament has-ornament--v2">Bilety</h2>
    <a href="https://www.eventim.pl/event/kuba-badach-jazzy-christmas-polsat-plus-arena-gdynia-21363035/?affiliate=APL&amp;x=1"
       title="Eventim.pl" target="_blank" class="event__ticket">`;
  assert.equal(
    gdyniaArena.parseTicketUrl(html),
    'https://www.eventim.pl/event/kuba-badach-jazzy-christmas-polsat-plus-arena-gdynia-21363035/?affiliate=APL&x=1',
  );
  assert.equal(gdyniaArena.parseTicketUrl('<footer class="event__tickets"><h2>Bilety</h2></footer>'), null);
});

test('nieczytelna strona daje pustą listę, a nie błąd', () => {
  const page = '<!doctype html><html><body><p>Przerwa techniczna</p></body></html>';
  assert.deepEqual(gcf.parse(page), []);
  assert.deepEqual(muzeumGdyni.parse(page, '[]', TODAY), []);
  assert.deepEqual(muzeumGdyni.parse(page, 'nie-json', TODAY), []);
  assert.deepEqual(muzeumEmigracji.parse(page, TODAY), []);
  assert.deepEqual(gdyniaArena.parse(page), []);
  for (const r of [gcf, muzeumGdyni, muzeumEmigracji, gdyniaArena]) {
    assert.ok(r.meta.id && r.meta.name && /^https:\/\//.test(r.meta.url), r.meta.id);
    assert.deepEqual(r.meta.cities, ['gdynia']);
  }
});
