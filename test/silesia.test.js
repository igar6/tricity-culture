// Readers of the Silesian sources: NOSPR, Teatr Śląski, Spodek, Opera Śląska, Teatr Rozrywki, ultramaryna.pl.
// Pages recorded 2026-12-07 in test/fixtures; no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadFixture, assertEvents } from './helpers/readers.js';
import * as nospr from '../src/sources/nospr.js';
import * as teatrSlaski from '../src/sources/teatrSlaski.js';
import * as spodek from '../src/sources/spodek.js';
import * as operaSlaska from '../src/sources/operaSlaska.js';
import * as teatrRozrywki from '../src/sources/teatrRozrywki.js';
import * as ultramaryna from '../src/sources/ultramaryna.js';

const TODAY = '2026-12-07';

test('NOSPR: concerts with date, hour, hall and city Katowice', () => {
  const events = nospr.parse(loadFixture('nospr.html'));
  assertEvents(events, { city: 'Katowice' });
  const wasik = events.find((e) => e.date === '2026-12-10' && e.time === '19:30');
  assert.ok(wasik, 'no concert on 10 Dec 19:30');
  assert.equal(wasik.stage, 'Sala kameralna');
  assert.equal(wasik.url, 'https://nospr.org.pl/pl/kalendarz/bartek-wasik');
  assert.match(wasik.ticketUrl, /^https:\/\/nospr\.org\.pl\/sklep\//);
  assert.ok(events.some((e) => e.kids), 'no educational event marked for kids');
  assert.deepEqual(nospr.meta.cities, ['katowice']);
});

test('Teatr Śląski: month from the block, day from "5.12", stage and link', () => {
  const events = teatrSlaski.parse(loadFixture('teatrSlaski.html'));
  assertEvents(events, { city: 'Katowice' });
  assert.ok(events.every((e) => e.date.startsWith('2026-12')), 'wrong month');
  const lena = events.find((e) => e.date === '2026-12-01' && e.title.startsWith('Między nogami Leny'));
  assert.ok(lena, 'no performance on 1 Dec');
  assert.equal(lena.time, '19:00');
  assert.equal(lena.stage, 'Duża Scena');
  assert.equal(lena.url, 'https://teatrslaski.art.pl/repertuar/caravaggio-agata-duda-gracz/');
});

test('Opera Śląska: Polish date, hour, town from the place, ticket link', () => {
  const events = operaSlaska.parse(loadFixture('operaSlaska.html'));
  assertEvents(events); // guest performances name their own town (e.g. Bielsko-Biała)
  assert.ok(events.some((e) => e.city === 'Bytom') && events.some((e) => e.city !== 'Bytom'), 'town not taken from the place');
  const taniec = events.find((e) => e.date === '2026-12-04' && e.time === '10:00');
  assert.ok(taniec, 'no performance on 4 Dec 10:00');
  assert.equal(taniec.title, 'Magiczny świat Opery Śląskiej TANIEC');
  assert.equal(taniec.city, 'Bytom');
  assert.equal(taniec.url, 'https://opera-slaska.pl/spektakle/event/208/magiczny-swiat-opery-slaskiej-taniec');
  assert.equal(taniec.stage, 'Duża Scena Opery Śląskiej');
  assert.ok(events.some((e) => /^https:\/\/bilety\.opera-slaska\.pl\//.test(e.ticketUrl)), 'no ticket link');
  assert.deepEqual(operaSlaska.meta.cities, ['bytom']);
});

test('Teatr Rozrywki: date and hour spans, stage without the theatre name, ticket link', () => {
  const events = teatrRozrywki.parse(loadFixture('teatrRozrywki.html'));
  assertEvents(events, { city: 'Chorzów' });
  const gwiazdka = events.find((e) => e.title === 'Gwiazdka na kartkę');
  assert.ok(gwiazdka, 'no "Gwiazdka na kartkę"');
  assert.equal(gwiazdka.date, '2026-12-18');
  assert.equal(gwiazdka.time, '18:00');
  assert.equal(gwiazdka.stage, 'Mała Scena');
  assert.equal(gwiazdka.url, 'https://teatr-rozrywki.pl/repertuar/954.html?view=event');
  assert.equal(gwiazdka.ticketUrl, 'https://teatr-rozrywki.pl/system.html?id=5333');
  assert.deepEqual(teatrRozrywki.meta.cities, ['chorzow']);
});

test('Spodek: list gives dates and prices, ranges give one event per day, hour is read from the event page', () => {
  const events = spodek.parse(loadFixture('spodek.html'));
  assertEvents(events, { city: 'Katowice' });
  const magic = events.find((e) => e.date === '2026-12-27' && e.title === 'Magic Christmas Concert');
  assert.ok(magic, 'no Magic Christmas Concert');
  assert.equal(magic.time, null, 'the list has no hours');
  assert.equal(magic.price, 133);
  const ehf = events.filter((e) => e.title.startsWith('Mistrzostwa Europy'));
  assert.equal(ehf.length, 18); // 3-20 Dec
  assert.ok(ehf.every((e) => e.multiDay && e.startDate === '2026-12-03' && e.endDate === '2026-12-20'));

  assert.equal(spodek.pageTime('<h3>Informacje</h3><p>Czas trwania koncertu: 1h 45m.</p>\n<p>Start koncertu: 18.00</p>'), '18:00');
  assert.equal(spodek.pageTime('<p>14 lutego 2027 godz. 18.00<br />Czas trwania 150 min</p>'), '18:00');
  assert.equal(spodek.pageTime('<p>Spodek, Katowice<br /> Otwarcie bram: 19:00</p>'), '19:00');
  assert.equal(spodek.pageTime('<p>Bez godziny</p>'), null);
});

test('Spodek: pageTime ignores ticket-sale and broadcast hours', () => {
  const sale = '<p>Bilety na festiwal trafią do sprzedaży w piątek, 27 listopada, o godz. 10:00.</p>';
  assert.equal(spodek.pageTime(sale), null);
  assert.equal(spodek.pageTime('<p>Start sprzedaży: 12.12</p>'), null);
  assert.equal(spodek.pageTime('<p>Transmisja w TVP2 od godz. 19:50.</p>'), null);
  // the organiser block wins over hours earlier on the page
  assert.equal(
    spodek.pageTime(`<p>Koncert o godz. 21.00 w TV.</p>${sale}<h3>Informacje organizacyjne</h3><p>Start koncertu – godzina 18:30</p>`),
    '18:30',
  );
});

test('Spodek: fetchAll opens at most 25 event pages and fills the hour', async (t) => {
  const item = (n) => `<li class=" "><a href="https://www.spodekkatowice.pl/pl/wydarzenia/e${n},${n}.html"><small>${String((n % 28) + 1).padStart(2, '0')} grudnia 2027</small><h3>Koncert ${n}</h3><strong>50 zł</strong></a></li>`;
  const list = `<ul>${Array.from({ length: 40 }, (_, n) => item(n)).join('')}</ul>`;
  const opened = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    const u = String(url);
    if (u.endsWith('/wydarzenia/61/')) return new Response(list);
    opened.push(u);
    return new Response('<p>Start koncertu: 20.30</p>');
  });
  const events = await spodek.fetchAll();
  assert.equal(events.length, 40);
  assert.ok(opened.length <= 25 && opened.length > 0, `pages opened: ${opened.length}`);
  assert.equal(events.filter((e) => e.time === '20:30').length, opened.length);
});

test('ultramaryna: dated events from GraphQL, links on ultramaryna.pl, multi-day events listed from today', () => {
  const events = ultramaryna.parse(JSON.parse(loadFixture('ultramaryna.json')), TODAY);
  assertEvents(events);
  assert.ok(events.every((e) => e.date >= TODAY), 'past event');
  assert.ok(events.every((e) => e.url.startsWith('https://ultramaryna.pl/wydarzenie/')), 'link not rewritten');
  assert.ok(!events.some((e) => e.title === 'Ewa Koc'), 'a past day (6 Dec) must not be listed');
  const tychy = events.filter((e) => e.title === 'OZ. Opowieść wielu');
  assert.equal(tychy.length, 10); // 7-16 Dec
  assert.equal(tychy[0].city, 'Tychy');
  assert.equal(tychy[0].date, TODAY);
  assert.equal(tychy[0].startDate, '2026-12-03');
  const festival = events.filter((e) => e.title.startsWith('10. Śląski Festiwal Nauki'));
  assert.deepEqual(festival.map((e) => e.date), [TODAY]);
  assert.equal(ultramaryna.publicLink('https://admin.ultramaryna.pl/wydarzenie/x/'), 'https://ultramaryna.pl/wydarzenie/x/');
});
