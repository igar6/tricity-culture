import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../public/i18n.js';

const I = globalThis.kulturaI18n;
const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');

test('słowniki pl i en mają te same klucze (także formy liczby mnogiej)', () => {
  assert.deepEqual(Object.keys(I.en).sort(), Object.keys(I.pl).sort());
  for (const [key, value] of Object.entries(I.pl)) {
    assert.equal(typeof I.en[key], typeof value, key);
    if (typeof value === 'object') assert.ok(value.one && I.en[key].one && I.en[key].other, key);
  }
});

test('t wstawia {placeholdery} i wraca do polskiego tekstu, gdy brak klucza', () => {
  assert.equal(I.t('pl', 'refresh.dataAt', { time: '14:20' }), 'Dane z 14:20');
  assert.equal(I.t('en', 'refresh.dataAt', { time: '14:20' }), 'Data from 14:20');
  assert.equal(I.t('pl', 'error', { error: 'Failed to fetch' }), 'Nie udało się pobrać danych: Failed to fetch');
  const saved = I.en['tag.okolice'];
  delete I.en['tag.okolice'];
  try {
    assert.equal(I.t('en', 'tag.okolice'), 'okolice');
  } finally {
    I.en['tag.okolice'] = saved;
  }
  assert.equal(I.t('xx', 'buy'), 'Bilety'); // nieznany język → polski
  assert.equal(I.t('pl', 'nie.ma.takiego'), 'nie.ma.takiego');
});

test('plural daje polskie i angielskie formy; locale zwraca pl-PL / en-GB', () => {
  assert.equal(I.plural('pl', 1, 'events'), '1 wydarzenie');
  assert.equal(I.plural('pl', 2, 'events'), '2 wydarzenia');
  assert.equal(I.plural('pl', 5, 'events'), '5 wydarzeń');
  assert.equal(I.plural('pl', 22, 'events'), '22 wydarzenia');
  assert.equal(I.plural('pl', 12, 'events'), '12 wydarzeń');
  assert.equal(I.plural('en', 1, 'events'), '1 event');
  assert.equal(I.plural('en', 5, 'events'), '5 events');
  assert.equal(I.locale('pl'), 'pl-PL');
  assert.equal(I.locale('en'), 'en-GB');
});

test('hour picker labels exist in both languages and range.clear is gone', () => {
  for (const key of ['range.from', 'range.to', 'hp.label', 'hp.fromHead', 'hp.toHead', 'hp.any', 'hp.fromList', 'hp.toList', 'hp.hint']) {
    assert.equal(typeof I.pl[key], 'string', key);
    assert.equal(typeof I.en[key], 'string', key);
  }
  assert.equal('range.clear' in I.pl, false);
  assert.equal('range.clear' in I.en, false);
});

test('index.html: two hour chips (od, do) and a picker root, no time inputs', () => {
  assert.match(html, /<button[^>]*id="hFrom"/);
  assert.match(html, /<button[^>]*id="hTo"/);
  assert.match(html, /<div class="hp" id="hourPicker"[^>]*hidden/);
  assert.doesNotMatch(html, /type="time"/);
  assert.doesNotMatch(html, /id="tFrom"|id="tTo"/);
});

test('index.html: no .range block and no clear-hours button', () => {
  assert.doesNotMatch(html, /class="range/);
  assert.doesNotMatch(html, /clearHours/);
});

test('index.html: row order is daypart chips, then od chip, then do chip', () => {
  const at = (needle) => html.indexOf(needle);
  assert.ok(at('id="daypart"') > 0);
  assert.ok(at('id="daypart"') < at('id="hFrom"'));
  assert.ok(at('id="hFrom"') < at('id="hTo"'));
});

test('date picker labels exist in both languages', () => {
  for (const key of ['picker.label', 'picker.prev', 'picker.next', 'picker.days14', 'picker.weekend', 'picker.monthEnd', 'picker.hint', 'picker.close']) {
    assert.equal(typeof I.pl[key], 'string', key);
    assert.equal(typeof I.en[key], 'string', key);
  }
});
