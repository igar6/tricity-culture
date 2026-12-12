import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as bibliotekaGdynia from '../src/sources/bibliotekaGdynia.js';
import * as bibliotekaGdansk from '../src/sources/bibliotekaGdansk.js';
import { createAggregator, createCache } from '../src/aggregate.js';
import { mapCategory, libraryCategory } from '../src/util.js';
import { loadFixture, assertEvents } from './helpers/readers.js';

// Library lists saved on 2026-12-12 (test/fixtures/, trimmed to the event list); no network.

test('libraries: meta, empty or foreign page gives []', () => {
  assert.equal(bibliotekaGdynia.meta.cities, undefined, 'Gdynia relies on the default city');
  assert.deepEqual(bibliotekaGdansk.meta.cities, ['gdansk']);
  for (const r of [bibliotekaGdynia, bibliotekaGdansk]) {
    assert.deepEqual(r.parse('<html><body>Strona w przebudowie</body></html>'), []);
    assert.deepEqual(r.parse(''), []);
  }
});

test('Biblioteka Gdynia: sessions with date, hour and branch', () => {
  const html = loadFixture('bibliotekaGdynia.html');
  const events = bibliotekaGdynia.parse(html);
  assertEvents(events, { city: 'Gdynia' });
  assert.equal(events.length, 12);
  const dkk = events.find((e) => e.title === 'DKK dla dorosłych');
  assert.equal(dkk.date, '2026-12-14');
  assert.equal(dkk.time, '17:00');
  assert.equal(dkk.venue, 'Biblioteka Obłuże');
  assert.equal(dkk.category, 'spotkanie');
  assert.equal(dkk.url, 'https://bibliotekagdynia.pl/wydarzenia/dkk-dla-doroslych-9/');
  const wianki = events.find((e) => /^Wianki/.test(e.title));
  assert.equal(wianki.category, 'warsztaty');
  assert.equal(wianki.kids, true);
  // a card without a branch falls back to the library name
  assert.equal(events.find((e) => e.title === 'Rodzinne warsztaty przy choince').venue, 'Biblioteka Gdynia');
  assert.equal(bibliotekaGdynia.hasNext(html, 1), true);
  assert.equal(bibliotekaGdynia.hasNext(html, 3), false);
});

test('WiMBP Gdańsk: events with date and hour, notices skipped, sign-up notes', () => {
  const events = bibliotekaGdansk.parse(loadFixture('bibliotekaGdansk.html'));
  assertEvents(events, { city: 'Gdańsk' });
  assert.ok(!events.some((e) => /świąteczno-noworoczn|godziny otwarcia/i.test(e.title)), 'holiday notices are skipped');
  const chwin = events.find((e) => e.title === 'Stefan Chwin – Spotkanie autorskie');
  assert.equal(chwin.date, '2026-12-15');
  assert.equal(chwin.time, '18:00');
  assert.equal(chwin.category, 'spotkanie');
  const full = events.find((e) => e.title === 'Świąteczne warsztaty dla dzieci w wieku 6-10 lat');
  assert.equal(full.note, 'brak miejsc');
  assert.equal(full.kids, true);
  const signUp = events.find((e) => e.note === 'obowiązują zapisy');
  assert.ok(signUp && !/ZAPISY/.test(signUp.title));
  assert.equal(bibliotekaGdansk.hasNext('<a href="?paged1=2&#038;paged2=1">', 1), true);
  assert.equal(bibliotekaGdansk.hasNext('<a href="?paged1=2&#038;paged2=1">', 2), false);
});

test('stand-up: its own category, a kabaret stays theatre', () => {
  assert.equal(mapCategory('', 'Stand-up: Sebastian Rejent'), 'standup');
  assert.equal(mapCategory('kabaret stand up', 'Rafał Pacześ'), 'standup');
  assert.equal(mapCategory('', 'Open mic w Pomelo'), 'standup');
  assert.equal(mapCategory('', 'Kabaret Moralnego Niepokoju'), 'teatr');
  assert.equal(libraryCategory('Planszówki w bibliotece'), 'spotkanie');
});

test('stand-up: a venue card filed as theatre becomes stand-up by title or by a ticket duplicate', async () => {
  const day = '2026-12-06';
  const ev = (source, title, category) => ({
    source, title, category, city: 'Gdynia', date: day, time: '20:00', venue: 'x', kids: false, url: `https://example.org/${source}`, ticketUrl: null,
  });
  const stub = (id, events) => ({ meta: { id, name: id, url: 'https://example.org' }, fetchAll: async () => events });
  const agg = createAggregator({
    groups: {
      gdynia: [stub('venue', [ev('venue', 'Stand-up: Jan Nowak', 'teatr'), ev('venue', 'Rafał Pacześ', 'teatr')])],
      service: [stub('tickets', [ev('tickets', 'Rafał Pacześ', 'standup')])],
    },
    cache: createCache({ file: null }),
    log: () => {},
  });
  const { events } = await agg.getEvents({ from: day, to: day, cities: ['gdynia'] });
  const cat = Object.fromEntries(events.map((e) => [e.title, e.category]));
  assert.deepEqual(cat, { 'Stand-up: Jan Nowak': 'standup', 'Rafał Pacześ': 'standup' });
});

test('MBP Katowice: month view with hour, branch and kids flag; exhibitions per day, notices skipped', async () => {
  const { parse, meta } = await import('../src/sources/bibliotekaKatowice.js');
  assert.deepEqual(meta.cities, ['katowice']);
  assert.deepEqual(parse(''), []);
  const events = parse(loadFixture('bibliotekaKatowice.html'), '2026-12-12');
  assertEvents(events, { city: 'Katowice' });
  const dkk = events.find((e) => e.title === 'DKK F.3 - Liane Moriarty Kilka dni z życia Alice');
  assert.equal(dkk.date, '2026-12-15');
  assert.equal(dkk.time, '15:30');
  assert.equal(dkk.venue, 'MBP Katowice');
  assert.equal(dkk.stage, 'Filia nr 3');
  assert.equal(dkk.url, 'https://mbp.katowice.pl/kalendarium/21710/dkk-f-3-liane-moriarty-kilka-dni-z-zycia-alice');
  const kredka = events.find((e) => e.title === 'Zajęcia Plastyczne "KREDKA"' && e.date === '2026-12-17');
  assert.equal(kredka.kids, true);
  // an exhibition is listed once per day from "today" to its end
  const recykling = events.filter((e) => e.title === 'Recykling i Pasja');
  assert.equal(recykling.length, 20); // 12–31 December
  assert.ok(recykling.every((e) => e.category === 'wystawa' && e.multiDay && e.endDate === '2026-12-31'));
  assert.ok(!events.some((e) => /^31 grudnia/.test(e.title)), 'notices are skipped');
});

test('MBP Zabrze: events with hour and branch address, exhibitions per day, cards link the calendar', async () => {
  const { parse, meta } = await import('../src/sources/bibliotekaZabrze.js');
  assert.deepEqual(meta.cities, ['zabrze']);
  assert.deepEqual(parse(''), []);
  const events = parse(loadFixture('bibliotekaZabrze.html'), '2026-12-12');
  assertEvents(events, { city: 'Zabrze' });
  const toros = events.find((e) => /Justyną Toros/.test(e.title));
  assert.equal(toros.date, '2026-12-03');
  assert.equal(toros.time, '17:00');
  assert.equal(toros.stage, 'Filia nr 9');
  assert.equal(toros.address, 'ul. Ignacego J. Paderewskiego 35');
  assert.equal(toros.category, 'spotkanie');
  assert.equal(toros.url, meta.url);
  const show = events.filter((e) => e.title === 'Wystawa indywidualna Andrzeja Bartlińskiego');
  assert.equal(show.length, 20);
  assert.ok(show.every((e) => e.category === 'wystawa' && e.startDate === '2026-12-01'));
});

test('MBP Tychy: Google Calendar feed with one-off events, weekly series, holidays left out, school classes closed', async () => {
  const { parse, meta } = await import('../src/sources/bibliotekaTychy.js');
  assert.deepEqual(meta.cities, ['tychy']);
  assert.deepEqual(parse(''), []);
  const events = parse(loadFixture('bibliotekaTychy.ics'), '2026-12-12');
  assertEvents(events, { city: 'Tychy' });
  // UTC time in the feed (20261216T170000Z) is 18:00 in Warsaw
  const cyrwus = events.find((e) => e.title === 'Tury Kultury: Piotr Cyrwus');
  assert.equal(cyrwus.date, '2026-12-16');
  assert.equal(cyrwus.time, '18:00');
  assert.equal(cyrwus.stage, 'Mediateka');
  assert.equal(cyrwus.address, 'Marszałka Józefa Piłsudskiego 16');
  assert.equal(cyrwus.category, 'spotkanie');
  // a weekly series without end, with Christmas and New Year's Day excluded
  const games = events.filter((e) => e.title === 'Spotkania Planszówkowe').map((e) => e.date);
  assert.deepEqual(games.slice(0, 3), ['2026-12-18', '2027-01-08', '2027-01-15']);
  assert.ok(games.every((d) => d <= '2027-02-10'), 'series stop 60 days ahead');
  const school = events.find((e) => /^SP 36/.test(e.title));
  assert.equal(school.closed, true);
  assert.equal(cyrwus.closed, false);
});

test('MBP Tychy: a moved occurrence replaces its series date; COUNT and INTERVAL are kept', async () => {
  const { parse } = await import('../src/sources/bibliotekaTychy.js');
  const ev = (lines) => ['BEGIN:VEVENT', ...lines, 'LOCATION:Mediateka\\, Piłsudskiego 16\\, 43-100 Tychy', 'END:VEVENT'].join('\r\n');
  const ics = ['BEGIN:VCALENDAR',
    ev(['DTSTART;TZID=Europe/Warsaw:20261201T170000', 'RRULE:FREQ=WEEKLY;BYDAY=TU', 'UID:a', 'SUMMARY:Klub']),
    ev(['DTSTART;TZID=Europe/Warsaw:20261216T180000', 'RECURRENCE-ID;TZID=Europe/Warsaw:20261215T170000', 'UID:a', 'SUMMARY:Klub']),
    ev(['DTSTART;TZID=Europe/Warsaw:20261214T100000', 'RRULE:FREQ=WEEKLY;COUNT=3;INTERVAL=2;BYDAY=MO', 'UID:b', 'SUMMARY:Co dwa tygodnie']),
    ev(['DTSTART;VALUE=DATE:20261220', 'UID:c', 'SUMMARY:Kiermasz']),
    'END:VCALENDAR'].join('\r\n');
  const at = (title) => parse(ics, '2026-12-12').filter((e) => e.title === title).map((e) => `${e.date} ${e.time}`).sort();
  assert.deepEqual(at('Klub').slice(0, 3), ['2026-12-16 18:00', '2026-12-22 17:00', '2026-12-29 17:00']);
  assert.deepEqual(at('Co dwa tygodnie'), ['2026-12-14 10:00', '2026-12-28 10:00', '2027-01-11 10:00']);
  assert.deepEqual(at('Kiermasz'), ['2026-12-20 null']);
});
