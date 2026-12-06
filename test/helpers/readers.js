// Wspólne narzędzia testów czytników źródeł: zapisane strony (fixtures) i sprawdzanie kształtu wydarzenia.
import fs from 'node:fs';
import assert from 'node:assert/strict';

const FIXTURES = new URL('../fixtures/', import.meta.url);

/** Treść zapisanej strony z test/fixtures/ (UTF-8). */
export function loadFixture(name) {
  return fs.readFileSync(new URL(name, FIXTURES), 'utf8');
}

/**
 * Sprawdza znormalizowane wydarzenie: data YYYY-MM-DD, godzina HH:MM albo null,
 * niepusty tytuł, adres http(s), miasto – równe `city`, gdy podane, inaczej niepuste.
 */
export function assertEvent(ev, { city } = {}) {
  const label = JSON.stringify({ title: ev?.title, date: ev?.date, url: ev?.url });
  assert.match(String(ev.date), /^\d{4}-\d{2}-\d{2}$/, `data: ${label}`);
  assert.ok(ev.time === null || /^\d{2}:\d{2}$/.test(ev.time), `godzina "${ev.time}": ${label}`);
  assert.ok(typeof ev.title === 'string' && ev.title.trim(), `tytuł: ${label}`);
  assert.match(String(ev.url), /^https?:\/\//, `url: ${label}`);
  if (city !== undefined) assert.equal(ev.city, city, `miasto: ${label}`);
  else assert.ok(typeof ev.city === 'string' && ev.city.trim(), `miasto: ${label}`);
}

/** Sprawdza, że lista nie jest pusta i każde wydarzenie ma poprawny kształt. */
export function assertEvents(events, opts) {
  assert.ok(Array.isArray(events) && events.length > 0, 'brak wydarzeń');
  for (const ev of events) assertEvent(ev, opts);
}
