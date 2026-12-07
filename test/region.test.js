import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  canonicalCity, cityKey, inRegion, isNearby, REGIONS, TROJMIASTO, REGION_TOWNS, DEFAULT_REGION, regionOf, regionTowns,
} from '../src/region.js';

test('canonicalCity zamienia pisownię serwisów na nazwy kanoniczne', () => {
  assert.equal(canonicalCity('Gdynia'), 'Gdynia');
  assert.equal(canonicalCity('GDANSK'), 'Gdańsk');
  assert.equal(canonicalCity(' gdańsk '), 'Gdańsk');
  assert.equal(canonicalCity('Pruszcz Gdański'), 'Pruszcz Gdański');
  assert.equal(canonicalCity('Pruszcz Gd.'), 'Pruszcz Gdański');
  assert.equal(canonicalCity('ZUKOWO'), 'Żukowo');
  assert.equal(canonicalCity('Gdańsk-Oliwa'), 'Gdańsk');
  assert.equal(canonicalCity('Kartuzy'), null);
  assert.equal(canonicalCity(''), null);
  assert.equal(canonicalCity(null), null);
  assert.equal(cityKey('GDANSK'), 'gdansk');
  assert.equal(cityKey('Rumia'), null);
});

test('inRegion i isNearby: Trójmiasto i Okolice w regionie, reszta odrzucona', () => {
  assert.equal(inRegion('Gdynia'), true);
  assert.equal(isNearby('Gdynia'), false);
  assert.equal(inRegion('GDANSK'), true);
  assert.equal(inRegion('Pruszcz Gdański'), true);
  assert.equal(isNearby('Pruszcz Gdański'), true);
  assert.equal(isNearby('Pruszcz Gd.'), true);
  assert.equal(inRegion('Kartuzy'), false);
  assert.equal(isNearby('Kartuzy'), false);
  assert.equal(inRegion(''), false);
});

test('Silesia: service spellings map to canonical names of the Silesian region only', () => {
  assert.equal(canonicalCity('KATOWICE', 'slask'), 'Katowice');
  assert.equal(canonicalCity('Ruda Sl.', 'slask'), 'Ruda Śląska');
  assert.equal(canonicalCity('Ruda Slaska', 'slask'), 'Ruda Śląska');
  assert.equal(canonicalCity('Chorzow', 'slask'), 'Chorzów');
  assert.equal(canonicalCity('Katowice-Szopienice', 'slask'), 'Katowice');
  assert.equal(canonicalCity('Siemianowice Sl.', 'slask'), 'Siemianowice Śląskie');
  assert.equal(canonicalCity('Dąbrowa Górn.', 'slask'), 'Dąbrowa Górnicza');
  assert.equal(cityKey('CHORZÓW', 'slask'), 'chorzow');
  assert.equal(cityKey('Mikołów', 'slask'), null);
  assert.equal(isNearby('Ruda Śl.', 'slask'), true);
  assert.equal(isNearby('Katowice', 'slask'), false);
  assert.equal(inRegion('Tychy', 'slask'), true);
  // regions never mix: Gdynia is not Silesian, Katowice is not in Trójmiasto
  assert.equal(canonicalCity('Gdynia', 'slask'), null);
  assert.equal(canonicalCity('Katowice'), null);
  assert.equal(cityKey('Katowice'), null);
});

test('REGIONS: Silesian chips in order, Katowice default, eight Okolice towns, ticket-site ids; unknown region is Trójmiasto', () => {
  const s = REGIONS.slask;
  assert.deepEqual(Object.keys(s.cities), ['katowice', 'gliwice', 'zabrze', 'bytom', 'chorzow', 'sosnowiec', 'tychy']);
  assert.equal(s.defaultCity, 'katowice');
  assert.deepEqual(s.okolice, [
    'Ruda Śląska', 'Dąbrowa Górnicza', 'Siemianowice Śląskie', 'Mysłowice', 'Piekary Śląskie', 'Świętochłowice', 'Jaworzno', 'Mikołów',
  ]);
  assert.deepEqual(Object.keys(s.biletyna).sort(), [...regionTowns('slask')].sort());
  assert.equal(s.biletyna['Chorzów'], 54);
  assert.equal(s.kupbilecik['Mikołów'], undefined);
  assert.ok(Object.keys(s.kupbilecik).every((t) => regionTowns('slask').includes(t)));
  // today's exports stay Trójmiasto
  assert.deepEqual(REGIONS.trojmiasto.cities, TROJMIASTO);
  assert.deepEqual(regionTowns(), REGION_TOWNS);
  assert.equal(regionOf('mars').id, 'trojmiasto');
  assert.equal(regionOf('constructor').id, 'trojmiasto');
  assert.equal(regionOf('slask').id, 'slask');
  assert.equal(DEFAULT_REGION, 'trojmiasto');
});
