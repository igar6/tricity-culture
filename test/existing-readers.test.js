import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as gdyniaGlowna from '../src/sources/gdyniaGlowna.js';
import * as gck from '../src/sources/gck.js';
import { loadFixture, assertEvents } from './helpers/readers.js';

// Zapisane strony z 2026-12-06: test/fixtures/gdyniaGlowna.html i test/fixtures/gck.html; bez sieci.

test('Teatr Gdynia Główna: wydarzenia mają dotychczasowe pola', () => {
  const events = gdyniaGlowna.parse(loadFixture('gdyniaGlowna.html'));
  assertEvents(events, { city: 'Gdynia' });
  const konitz = events.find((e) => e.date === '2026-12-04' && e.time === '19:00');
  assert.ok(konitz, 'brak spektaklu 4 grudnia o 19:00');
  assert.equal(konitz.title, 'Kto zabił w konitzville');
  assert.equal(konitz.url, 'https://www.teatrgdyniaglowna.pl/spektakl/kto-zabil-w-konitzville/');
  assert.equal(konitz.venue, 'Teatr Gdynia Główna');
  assert.equal(konitz.note, 'BILETY W SPRZEDAŻY');
  assert.equal(konitz.closed, false);
});

test('Teatr Gdynia Główna: "bilety w sprzedaży" daje link Bilety, reszta null', () => {
  const events = gdyniaGlowna.parse(loadFixture('gdyniaGlowna.html'));
  const onSale = events.filter((e) => /BILETY W SPRZEDA/i.test(e.note));
  assert.ok(onSale.length > 0, 'brak spektakli z biletami w sprzedaży');
  for (const e of onSale) assert.equal(e.ticketUrl, 'https://www.teatrgdyniaglowna.pl/bilety/');
  const closed = events.filter((e) => e.closed);
  assert.ok(closed.length > 0, 'brak spektakli zamkniętych');
  for (const e of closed) assert.equal(e.ticketUrl, null, e.title);
  for (const e of events.filter((e) => !e.note)) assert.equal(e.ticketUrl, null, e.title);
});

test('Teatr Gdynia Główna: link do serwisu biletowego w wierszu ma pierwszeństwo', () => {
  const html =
    '<h3 class="section-repertuar-month-slider-title">GRUDZIEŃ 2026</h3>' +
    '<span class="day wow fadeInUp">12</span>' +
    '<span class="hour">19:00</span>\n<a href="https://www.teatrgdyniaglowna.pl/spektakl/x/">\n<span class="title">X</span>\n</a>' +
    '<div class="description"><p><a href="https://biletyna.pl/teatr/x?a=1&amp;b=2">BILETY W SPRZEDAŻY</a></p></div>';
  const [ev] = gdyniaGlowna.parse(html);
  assert.equal(ev.date, '2026-12-12');
  assert.equal(ev.ticketUrl, 'https://biletyna.pl/teatr/x?a=1&b=2');
});

test('GCK: wydarzenia z listy mają dotychczasowe pola i ticketUrl null', () => {
  const events = gck.parse(loadFixture('gck.html'));
  assertEvents(events, { city: 'Gdynia' });
  const psy = events.find((e) => e.date === '2026-12-09' && e.time === '16:00');
  assert.ok(psy, 'brak spektaklu 9 grudnia o 16:00');
  assert.equal(psy.url, 'https://www.gck.gdynia.pl/teatr/spektakl-impresaryjny-miedzy-nami-psami-osiecka-wyszczekana/');
  assert.equal(psy.venue, 'Konsulat Kultury');
  // lista GCK nie ma linków do biletów – dociąga je fetchAll ze stron wydarzeń
  for (const e of events) assert.equal(e.ticketUrl, null, e.title);
});

// fragmenty stron wydarzeń GCK (2026-12-06): przyciski "Bilety online" prowadzą do gck.tixsel.pl
const DETAIL_TWO_DATES =
  '<li class="menu-item"><a title="Kup Bilet" href="https://gck.tixsel.pl/repertuar" class="dropdown-item">Kup Bilet</a></li>' +
  '<a class="btn btn-light h4 my-3" href="https://gck.tixsel.pl/wydarzenie/teatr-czwarte-miasto---miedzy-nami-psami--osiecka-wyszczekana-konsulat-kultury-09-12-2026-16-00" target="_blank" role="button"> <i class="fa fa-arrow-right h5"></i> Bilety online </a>' +
  '<a class="btn btn-light h4 my-3" href="https://gck.tixsel.pl/wydarzenie/teatr-czwarte-miasto---miedzy-nami-psami--osiecka-wyszczekana-konsulat-kultury-09-12-2026-19-00" target="_blank" role="button"> <i class="fa fa-arrow-right h5"></i> Bilety online </a>';
const DETAIL_REPERTUAR =
  '<a title="Kup Bilet" href="https://gck.tixsel.pl/repertuar" class="dropdown-item">Kup Bilet</a>' +
  '<a class="btn btn-light h4 my-3" href="https://gck.tixsel.pl/repertuar/majka-z-kajtkiem-jada-trajtkiem" target="_blank" role="button">';
const DETAIL_NONE = '<a title="Kup Bilet" href="https://gck.tixsel.pl/repertuar" class="dropdown-item">Kup Bilet</a>';

test('GCK: link biletu ze strony wydarzenia – termin z datą i godziną, inaczej pierwszy, bez niego null', () => {
  const two = gck.parseTicketLinks(DETAIL_TWO_DATES);
  assert.equal(two.length, 2);
  assert.match(gck.pickTicket(two, { date: '2026-12-09', time: '19:00' }), /09-12-2026-19-00$/);
  assert.match(gck.pickTicket(two, { date: '2026-12-09', time: '16:00' }), /09-12-2026-16-00$/);
  assert.equal(gck.pickTicket(gck.parseTicketLinks(DETAIL_REPERTUAR), { date: '2026-12-07', time: '09:00' }),
    'https://gck.tixsel.pl/repertuar/majka-z-kajtkiem-jada-trajtkiem');
  assert.deepEqual(gck.parseTicketLinks(DETAIL_NONE), []);
  assert.equal(gck.pickTicket([], { date: '2026-12-07', time: '09:00' }), null);
});

test('GCK: fetchAll uzupełnia ticketUrl ze stron wydarzeń, błąd strony zostawia null', async (t) => {
  const listing = loadFixture('gck.html');
  const asked = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    const u = String(url);
    asked.push(u);
    if (u === gck.meta.url) return new Response(listing);
    if (u.includes('miedzy-nami-psami')) return new Response(DETAIL_TWO_DATES);
    if (u.includes('majka-z-kajtkiem')) return new Response(DETAIL_REPERTUAR);
    if (u.includes('crash-mondays')) return new Response('błąd', { status: 500 });
    return new Response(DETAIL_NONE);
  });
  const events = await gck.fetchAll({ today: '2026-12-06' });
  assertEvents(events, { city: 'Gdynia' });
  const psy19 = events.find((e) => e.date === '2026-12-09' && e.time === '19:00');
  assert.match(psy19.ticketUrl, /09-12-2026-19-00$/);
  const majka = events.find((e) => e.date === '2026-12-07' && e.time === '09:00');
  assert.equal(majka.ticketUrl, 'https://gck.tixsel.pl/repertuar/majka-z-kajtkiem-jada-trajtkiem');
  for (const e of events.filter((e) => e.url.includes('crash-mondays'))) assert.equal(e.ticketUrl, null);
  // strony wydarzeń czytane raz na adres i tylko dla terminów od dziś
  const details = asked.filter((u) => u !== gck.meta.url);
  assert.equal(new Set(details).size, details.length, 'strona wydarzenia czytana dwa razy');
  const past = events.filter((e) => e.date < '2026-12-06');
  assert.ok(past.length > 0);
  for (const e of past) assert.equal(e.ticketUrl, null);
  const futureUrls = new Set(events.filter((e) => e.date >= '2026-12-06').map((e) => e.url));
  for (const u of details) assert.ok(futureUrls.has(u), `czytano stronę tylko z przeszłości: ${u}`);
});
