import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SOURCES, SOURCE_GROUPS } from '../src/aggregate.js';

// Rejestr źródeł: same importy modułów, bez sieci.
const byGroup = (g) => SOURCES.filter((s) => s.group === g).map((s) => s.id);

test('rejestr: 28 źródeł o unikalnych id, 8 Gdynia, 9 Gdańsk, 5 Sopot, 6 serwisów', () => {
  assert.equal(SOURCES.length, 28);
  assert.equal(new Set(SOURCES.map((s) => s.id)).size, 28);
  assert.deepEqual(byGroup('gdynia').sort(), [
    'gck', 'gcf', 'gdyniaArena', 'gdyniaGlowna', 'miejski', 'muzeumEmigracji', 'muzeumGdyni', 'muzyczny',
  ].sort());
  assert.deepEqual(byGroup('gdansk').sort(), [
    'b90', 'filharmonia', 'miniatura', 'nck', 'operaBaltycka', 'staryManez', 'szekspirowski', 'wybrzeze', 'zak',
  ].sort());
  assert.deepEqual(byGroup('sopot').sort(), ['atelier', 'dworekSierakowskich', 'muzeumSopotu', 'operaLesna', 'pgs'].sort());
  // trojmiasto.pl pierwszy, potem serwisy biletowe
  assert.deepEqual(byGroup('service'), ['trojmiasto', 'ebilet', 'biletyna', 'eventim', 'kupbilecik', 'alebilet']);
});

test('rejestr: miejsca w Gdańsku i Sopocie podają meta.cities ze swoim miastem; każde miejsce ma miasta', () => {
  for (const s of SOURCES.filter((x) => x.group !== 'service')) {
    // Gdynia może polegać na domyślnym ['gdynia'] rejestru; Gdańsk i Sopot – ściśle własne meta.cities
    if (s.group !== 'gdynia') {
      assert.ok(Array.isArray(s.source.meta.cities), `${s.id}: brak meta.cities`);
      assert.ok(s.source.meta.cities.includes(s.group), `${s.id}: meta.cities bez ${s.group}`);
    }
    assert.ok(s.cities.length > 0, `${s.id}: brak miast`);
    assert.equal(s.rank, 0, `${s.id}: miejsce ma rangę 0`);
  }
  for (const s of SOURCES.filter((x) => x.group === 'service')) assert.equal(s.cities, null);
});

test('rejestr: każdy moduł ma meta (id, name, url), parse i fetchAll; trojmiasto.pl ma fetchRange', () => {
  for (const s of SOURCES) {
    const { meta } = s.source;
    assert.ok(meta && meta.id && meta.name && /^https?:\/\//.test(meta.url), `${s.id}: niepełne meta`);
    if (s.id === 'trojmiasto') {
      assert.equal(typeof s.source.fetchRange, 'function');
      assert.equal(s.rank, 2);
      continue;
    }
    assert.equal(typeof s.source.parse, 'function', `${s.id}: brak parse`);
    assert.equal(typeof s.source.fetchAll, 'function', `${s.id}: brak fetchAll`);
  }
  for (const s of SOURCES.filter((x) => x.group === 'service' && x.id !== 'trojmiasto')) assert.equal(s.rank, 1);
  assert.deepEqual(Object.keys(SOURCE_GROUPS).sort(), ['gdansk', 'gdynia', 'service', 'sopot']);
});
