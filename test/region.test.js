import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canonicalCity, cityKey, inRegion, isNearby } from '../src/region.js';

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
