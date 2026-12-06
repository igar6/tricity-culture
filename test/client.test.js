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
