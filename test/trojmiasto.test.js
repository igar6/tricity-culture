import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchRange, CITY_SLUGS } from '../src/sources/trojmiasto.js';
import { loadFixture, assertEvents } from './helpers/readers.js';

const DAY = '2026-12-06'; // dzień zapisanej strony test/fixtures/trojmiasto-day.html
const BAD_DAY = '2026-12-07';
const page = loadFixture('trojmiasto-day.html');

function memoryCache() {
  const m = new Map();
  return { get: (k) => m.get(k) ?? null, set: (k, v) => m.set(k, v), keys: () => [...m.keys()] };
}

/** podmienia fetch: strona z fixture dla DAY, błąd 500 dla BAD_DAY; bez sieci */
function stubFetch(t, { failAll = false } = {}) {
  t.mock.method(console, 'error', () => {});
  t.mock.method(globalThis, 'fetch', async (url) => {
    const u = String(url);
    if (failAll || u.includes(`dzien,${BAD_DAY},`)) return new Response('błąd', { status: 500 });
    if (u.includes('strona=')) return new Response('<html></html>');
    return new Response(page);
  });
}

test('trojmiasto.pl: nieudany dzień nie usuwa udanego, nie trafia do cache', async (t) => {
  stubFetch(t);
  const cache = memoryCache();
  const events = await fetchRange([DAY, BAD_DAY], ['gdynia'], cache);
  assertEvents(events);
  assert.ok(events.every((e) => e.date === DAY));
  assert.deepEqual(cache.keys(), [`trojmiasto:gdynia:${DAY}`]);
});

test('trojmiasto.pl: błąd źródła tylko gdy wszystkie dni zawiodły', async (t) => {
  stubFetch(t, { failAll: true });
  const cache = memoryCache();
  await assert.rejects(fetchRange([DAY, BAD_DAY], ['gdynia'], cache), /HTTP 500/);
  assert.deepEqual(cache.keys(), []);
});

test('trojmiasto.pl: klucze miast to Trójmiasto z modułu regionu', () => {
  assert.deepEqual(Object.keys(CITY_SLUGS).sort(), ['gdansk', 'gdynia', 'sopot']);
  assert.equal(CITY_SLUGS.gdansk, 'gda%C5%84sk');
});
