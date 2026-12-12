import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SOURCES, SOURCE_GROUPS, REGION_SOURCES, REGION_GROUPS } from '../src/aggregate.js';

// Rejestr źródeł: same importy modułów, bez sieci.
const byGroup = (g) => SOURCES.filter((s) => s.group === g).map((s) => s.id);

test('rejestr: 30 źródeł o unikalnych id, 9 Gdynia, 10 Gdańsk, 5 Sopot, 6 serwisów', () => {
  assert.equal(SOURCES.length, 30);
  assert.equal(new Set(SOURCES.map((s) => s.id)).size, 30);
  assert.deepEqual(byGroup('gdynia').sort(), [
    'bibliotekaGdynia', 'gck', 'gcf', 'gdyniaArena', 'gdyniaGlowna', 'miejski', 'muzeumEmigracji', 'muzeumGdyni', 'muzyczny',
  ].sort());
  assert.deepEqual(byGroup('gdansk').sort(), [
    'b90', 'bibliotekaGdansk', 'filharmonia', 'miniatura', 'nck', 'operaBaltycka', 'staryManez', 'szekspirowski', 'wybrzeze', 'zak',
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

test('regions: Silesia registers its eight venues and six services, no Trójmiasto source', () => {
  const slask = REGION_SOURCES.slask;
  const ids = (g) => slask.filter((s) => s.group === g).map((s) => s.id);
  assert.equal(slask.length, 14);
  assert.equal(new Set(slask.map((s) => s.id)).size, 14);
  assert.deepEqual(ids('slask'), ['nospr', 'teatrSlaski', 'spodek', 'operaSlaska', 'teatrRozrywki', 'bibliotekaKatowice', 'bibliotekaZabrze', 'bibliotekaTychy']);
  assert.deepEqual(ids('service'), ['ebilet', 'biletyna', 'eventim', 'kupbilecik', 'alebilet', 'ultramaryna']);
  assert.deepEqual(Object.keys(REGION_GROUPS.slask), ['slask', 'service']);
  // venues name their cities; the first wait (Katowice) covers NOSPR, Teatr Śląski and Spodek
  const cities = Object.fromEntries(slask.filter((s) => s.group === 'slask').map((s) => [s.id, s.cities]));
  assert.deepEqual(cities, {
    nospr: ['katowice'], teatrSlaski: ['katowice'], spodek: ['katowice'], operaSlaska: ['bytom'], teatrRozrywki: ['chorzow'],
    bibliotekaKatowice: ['katowice'], bibliotekaZabrze: ['zabrze'], bibliotekaTychy: ['tychy'],
  });
  for (const s of slask.filter((x) => x.group === 'slask')) assert.equal(s.rank, 0, s.id);
  for (const s of slask.filter((x) => x.group === 'service')) assert.equal(s.rank, 1, s.id);
  const tm = new Set(SOURCES.map((s) => s.id));
  for (const s of slask) {
    assert.ok(s.source.meta.id && /^https?:\/\//.test(s.source.meta.url), `${s.id}: incomplete meta`);
    assert.equal(typeof s.source.parse, 'function', `${s.id}: no parse`);
    assert.equal(typeof s.source.fetchAll, 'function', `${s.id}: no fetchAll`);
    // only the five ticket sites are shared with Trójmiasto
    if (tm.has(s.id)) assert.ok(['ebilet', 'biletyna', 'eventim', 'kupbilecik', 'alebilet'].includes(s.id), `slask reads ${s.id}`);
  }
  assert.equal(REGION_SOURCES.trojmiasto, SOURCES);
});
