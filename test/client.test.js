import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../public/i18n.js';
import '../public/app.js';

const A = globalThis.kulturaApp;

test('calendarHref buduje link /api/ics z polami wydarzenia i pomija puste', () => {
  const href = A.calendarHref({
    title: 'Kwiat Jabłoni – trasa zimowa', date: '2026-12-06', time: '19:00', endTime: '21:30',
    venue: 'Gdynia Arena', stage: '', address: '', city: 'Gdynia', url: 'https://example.pl/e/1',
    links: [{ url: 'https://example.pl/e/1' }],
  });
  assert.ok(href.startsWith('/api/ics?'));
  const q = new URLSearchParams(href.slice('/api/ics?'.length));
  assert.equal(q.get('title'), 'Kwiat Jabłoni – trasa zimowa');
  assert.equal(q.get('date'), '2026-12-06');
  assert.equal(q.get('time'), '19:00');
  assert.equal(q.get('endTime'), '21:30');
  assert.equal(q.get('venue'), 'Gdynia Arena');
  assert.equal(q.get('city'), 'Gdynia');
  assert.equal(q.get('url'), 'https://example.pl/e/1');
  assert.equal(q.has('address'), false);
  assert.equal(q.has('endDate'), false);

  const multi = new URLSearchParams(A.calendarHref({
    title: 'Wystawa', date: '2026-12-06', endDate: '2026-12-31', multiDay: true, links: [{ url: 'https://x.pl' }],
  }).split('?')[1]);
  assert.equal(multi.get('endDate'), '2026-12-31');
  assert.equal(multi.get('url'), 'https://x.pl');
  assert.equal(multi.has('time'), false);
});

test('status źródła: ✓, ⚠ 0 wydarzeń, ✗ błąd, … i grupy w stopce', () => {
  assert.deepEqual(A.sourceStatus({ ok: true, count: 3 }, 'pl'), { cls: 'ok', text: '✓', title: '' });
  assert.deepEqual(A.sourceStatus({ ok: true, count: 0 }, 'pl'),
    { cls: 'warn', text: '⚠ 0 wydarzeń', title: 'Strona odpowiedziała, ale nie znaleziono żadnych wydarzeń' });
  assert.deepEqual(A.sourceStatus({ ok: false, error: 'HTTP 503' }, 'pl'), { cls: 'err', text: '✗ błąd', title: 'HTTP 503' });
  assert.equal(A.sourceStatus({ pending: true }, 'pl').text, '…');
  assert.equal(A.sourceStatus({ ok: true, count: 0 }, 'en').text, '⚠ 0 events');

  const src = (id, group, extra) => ({ id, name: id, url: `https://${id}.pl`, group, pending: false, ok: true, count: 1, ...extra });
  const html = A.footerHtml([src('arena', 'gdynia', { count: 0 }), src('ebilet', 'service', { pending: true, ok: undefined }), src('wybrzeze', 'gdansk')], 'pl');
  const groups = [...html.matchAll(/<b>([^<]+)<\/b>/g)].map((m) => m[1]);
  assert.deepEqual(groups, ['Miejsca w Gdyni:', 'Miejsca w Gdańsku:', 'Serwisy:']);
  assert.match(html, /<span class="warn" title="Strona odpowiedziała[^"]*">⚠ 0 wydarzeń<\/span>/);
  assert.match(html, /ebilet<\/a> …/);
  assert.equal(A.footerHtml([], 'pl'), '');
});

test('refreshLabel: wczytywanie, blokada do nextAt (minuty w górę) i "Dane z HH:MM"', () => {
  const now = Date.parse('2026-12-06T13:21:00Z');
  const refresh = { lastAt: '2026-12-06T13:20:00Z', nextAt: '2026-12-06T13:25:00Z' };
  const dataAt = '2026-12-06T13:20:00Z';
  assert.deepEqual(A.refreshLabel({ loading: true, refresh, dataAt }, 'pl', now), { disabled: true, text: 'Trwa wczytywanie…' });
  assert.deepEqual(A.refreshLabel({ loading: false, refresh, dataAt }, 'pl', now + 10_000),
    { disabled: true, text: 'Odświeżono przed chwilą · ponownie za 4 min' });
  assert.deepEqual(A.refreshLabel({ loading: false, refresh, dataAt }, 'pl', Date.parse(refresh.nextAt)),
    { disabled: false, text: 'Dane z 14:20' });
  assert.deepEqual(A.refreshLabel({ loading: false, refresh: { lastAt: null, nextAt: null }, dataAt }, 'en', now),
    { disabled: false, text: 'Data from 14:20' });
  assert.deepEqual(A.refreshLabel({ loading: false, refresh: null, dataAt: null }, 'pl', now), { disabled: false, text: '' });
});

test('matches: wydarzenia z okolic tylko z włączonymi „Okolicami”, miasta według wyboru', () => {
  const st = (extra) => ({ cats: new Set(), cities: new Set(['gdynia']), okolice: false, q: '', kids: false, tickets: false, hideClosed: true, ...extra });
  const rumia = { title: 'Koncert kolęd', venue: 'Stacja Kultura', city: 'Rumia', category: 'koncert', nearby: true };
  const gdansk = { title: 'Wesele', venue: 'Teatr Wybrzeże', city: 'Gdańsk', category: 'teatr' };
  const gdynia = { title: 'Bankiet', venue: 'Teatr Miejski', city: 'Gdynia', category: 'teatr' };
  assert.equal(A.matches(rumia, st()), false);
  assert.equal(A.matches(rumia, st({ okolice: true })), true);
  assert.equal(A.matches(rumia, st({ okolice: false, cities: new Set(['gdynia', 'gdansk', 'sopot']) })), false);
  assert.equal(A.matches(gdansk, st({ okolice: true })), false);
  assert.equal(A.matches(gdansk, st({ cities: new Set(['gdansk']) })), true);
  assert.equal(A.matches(gdynia, st()), true);
  assert.equal(A.matches(gdynia, st({ cats: new Set(['koncert']) })), false);
});

// ---------- search (non-empty q) ----------
const sst = (q) => ({ cats: new Set(), cities: new Set(['gdynia', 'gdansk', 'sopot']), okolice: true, q, kids: false, tickets: false, hideClosed: true });
const ev = (extra) => ({ title: 'Koncert', venue: 'Sala', city: 'Gdynia', category: 'koncert', ...extra });

test('search: case and Polish letters are ignored (lodz -> Łódź, zak -> Żak)', () => {
  assert.equal(A.matches(ev({ city: 'Łódź' }), sst('lodz')), true);
  assert.equal(A.matches(ev({ venue: 'Klub Żak' }), sst('ZAK')), true);
  assert.equal(A.matches(ev({ venue: 'Klub Żak' }), sst('kino')), false);
});

test('search: inflected forms match in both directions', () => {
  assert.equal(A.matches(ev({ venue: 'Teatr Muzyczny' }), sst('muzyczny')), true);
  assert.equal(A.matches(ev({ venue: 'Teatru Muzycznego' }), sst('muzyczny')), true);
  assert.equal(A.matches(ev({ venue: 'Teatr Muzyczny' }), sst('Muzycznego')), true);
});

test('search: every typed word is required', () => {
  const gdynia = ev({ title: 'Wesele', venue: 'Teatr Miejski', city: 'Gdynia' });
  assert.equal(A.matches(gdynia, sst('teatr gdynia')), true);
  assert.equal(A.matches(gdynia, sst('teatr sopot')), false);
});

test('search: artist is found through note and stage', () => {
  assert.equal(A.matches(ev({ note: 'Koncert Podsiadło i goście' }), sst('podsiadlo')), true);
  assert.equal(A.matches(ev({ stage: 'Scena Kameralna' }), sst('kameralna')), true);
  assert.equal(A.matches(ev({ note: 'Inny wykonawca' }), sst('podsiadlo')), false);
});

test('search: short words are not shortened, so "kino" does not match "Kinga"', () => {
  assert.equal(A.searchStem('kino'), 'kino');
  assert.equal(A.searchStem('muzycznymi'), 'muzyczn');
  assert.equal(A.fold('Łódź Żak'), 'lodz zak');
  assert.equal(A.matches(ev({ title: 'Kinga Rusin' }), sst('kino')), false);
});

// ---------- empty state ----------
test('emptyHtml bez wyszukiwania zostawia dotychczasowy komunikat', () => {
  assert.equal(A.emptyHtml('', 'pl'),
    '<div class="empty">Nic nie pasuje do filtrów. Spróbuj poszerzyć porę dnia, dodać miasto, włączyć „Okolice” albo wyczyścić kategorie.</div>');
});

test('emptyHtml z wyszukiwaniem nazywa szukany tekst i ma przycisk czyszczenia', () => {
  const html = A.emptyHtml('Podsiadło', 'pl');
  assert.match(html, /^<div class="empty">Nic nie pasuje do wyszukiwania „Podsiadło” i filtrów\. Wyczyść wyszukiwanie albo /);
  assert.match(html, /<br><button class="ghost" data-clear-search>Wyczyść wyszukiwanie<\/button><\/div>$/);
});

test('emptyHtml escapuje szukany tekst', () => {
  const html = A.emptyHtml('<img src=x onerror=alert(1)>', 'pl');
  assert.equal(html.includes('<img'), false);
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
});

test('emptyHtml po angielsku: „Clear search” na przycisku i zdanie z szukanym tekstem', () => {
  const html = A.emptyHtml('Podsiadło', 'en');
  assert.match(html, /Nothing matches the search “Podsiadło”/);
  assert.match(html, /data-clear-search>Clear search<\/button>/);
});

// ---------- search gaps ----------
test('search: a stem keeps at least 4 letters ("gala" stays whole, "kinie" becomes "kini")', () => {
  assert.equal(A.searchStem('gala'), 'gala');
  assert.equal(A.searchStem('kinie'), 'kini');
});

test('search: a capitalised inflected adjective with Polish letters matches ("Kolędowy" finds "Koncert kolęd")', () => {
  assert.equal(A.matches(ev({ title: 'Koncert kolęd' }), sst('Kolędowy')), true);
});

// ---------- Silesia: region, city filter, preferences, footer, brands ----------
const slst = (extra) => ({
  region: 'slask', cats: new Set(), cities: new Set(['katowice']), okolice: false, cityFilter: '', q: '', kids: false, tickets: false, hideClosed: true, ...extra,
});
const bytom = { title: 'Straszny dwór', venue: 'Opera Śląska', city: 'Bytom', category: 'teatr' };
const katowice = { title: 'Koncert', venue: 'Spodek', city: 'Katowice', category: 'koncert' };
const mikolow = { title: 'Jarmark', venue: 'Rynek', city: 'Mikołów', category: 'inne', nearby: true };

test('matches (Silesia): only chosen Silesian cities, Okolice only when on', () => {
  assert.equal(A.matches(katowice, slst()), true);
  assert.equal(A.matches(bytom, slst()), false);
  assert.equal(A.matches(bytom, slst({ cities: new Set(['katowice', 'bytom']) })), true);
  assert.equal(A.matches(mikolow, slst()), false);
  assert.equal(A.matches(mikolow, slst({ okolice: true })), true);
});

test('matches: the city filter narrows to one chosen city or to Okolice', () => {
  const both = slst({ cities: new Set(['katowice', 'bytom']), okolice: true });
  assert.equal(A.matches(katowice, { ...both, cityFilter: 'bytom' }), false);
  assert.equal(A.matches(bytom, { ...both, cityFilter: 'bytom' }), true);
  assert.equal(A.matches(mikolow, { ...both, cityFilter: 'bytom' }), false);
  assert.equal(A.matches(mikolow, { ...both, cityFilter: 'okolice' }), true);
  assert.equal(A.matches(bytom, { ...both, cityFilter: 'okolice' }), false);
  // Trójmiasto: the filter works the same
  const tri = { cats: new Set(), cities: new Set(['gdynia', 'sopot']), okolice: false, q: '', kids: false, tickets: false, hideClosed: true };
  assert.equal(A.matches({ title: 'A', city: 'Sopot', category: 'teatr' }, { ...tri, cityFilter: 'gdynia' }), false);
  assert.equal(A.matches({ title: 'A', city: 'Sopot', category: 'teatr' }, { ...tri, cityFilter: 'sopot' }), true);
});

test('matches: search finds Silesian cities and Polish letters (chorzow -> Chorzów)', () => {
  const chorzow = { title: 'Pippi', venue: 'Teatr Rozrywki', city: 'Chorzów', category: 'dzieci' };
  assert.equal(A.matches(chorzow, slst({ cities: new Set(['chorzow']), q: 'chorzow' })), true);
  assert.equal(A.matches(chorzow, slst({ cities: new Set(['chorzow']), q: 'gliwice' })), false);
});

test('readPrefs: each region keeps its own cities and Okolice; old top-level ones move under Trójmiasto', () => {
  const old = A.readPrefs({ cities: ['sopot', 'gdansk'], okolice: true, cats: ['teatr'], lang: 'en' });
  assert.equal(old.region, 'trojmiasto');
  assert.deepEqual(old.regions.trojmiasto, { cities: ['sopot', 'gdansk'], okolice: true });
  assert.deepEqual(old.regions.slask, { cities: ['katowice'], okolice: false });
  assert.deepEqual(old.cats, ['teatr']);
  assert.equal(old.lang, 'en');

  const fresh = A.readPrefs({});
  assert.equal(fresh.region, 'trojmiasto');
  assert.deepEqual(fresh.regions.trojmiasto, { cities: ['gdynia'], okolice: false });

  const both = A.readPrefs({
    region: 'slask',
    regions: { trojmiasto: { cities: ['sopot'], okolice: false }, slask: { cities: ['gliwice', 'zabrze', 'gdynia'], okolice: true } },
  });
  assert.equal(both.region, 'slask');
  assert.deepEqual(both.regions.slask, { cities: ['gliwice', 'zabrze'], okolice: true }, 'a city of another region is dropped');
  assert.deepEqual(both.regions.trojmiasto.cities, ['sopot']);
  assert.equal(A.readPrefs({ region: 'constructor' }).region, 'trojmiasto');
});

test('footerHtml: the Silesian group comes before the services', () => {
  const src = (id, group) => ({ id, name: id, url: `https://${id}.pl`, group, pending: false, ok: true, count: 1 });
  const html = A.footerHtml([src('ebilet', 'service'), src('nospr', 'slask')], 'pl');
  assert.deepEqual([...html.matchAll(/<b>([^<]+)<\/b>/g)].map((m) => m[1]), ['Miejsca na Śląsku:', 'Serwisy:']);
  assert.match(A.footerHtml([src('nospr', 'slask')], 'en'), /<b>Places in Silesia:<\/b>/);
});

test('brands and switch labels exist in Polish and English for both regions', () => {
  const I = globalThis.kulturaI18n;
  assert.equal(I.t('pl', 'brand.trojmiasto'), 'Trójmiasto');
  assert.equal(I.t('pl', 'brand.slask'), 'Śląsk');
  assert.equal(I.t('en', 'brand.trojmiasto'), 'Tricity');
  assert.equal(I.t('en', 'brand.slask'), 'Silesia');
  assert.match(I.t('en', 'page.title.slask'), /^Kultura Silesia/);
  assert.match(I.t('pl', 'page.title.slask'), /^Kultura Śląsk/);
  assert.equal(I.t('en', 'okolice.title', { towns: 'Mikołów' }), 'Nearby towns: Mikołów');
});
