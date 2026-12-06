// Region aplikacji: Trójmiasto (wybierane w "Gdzie") i Okolice (sześć pobliskich miejscowości).
import { normTitle } from './util.js';

/** klucz miasta w API -> nazwa kanoniczna */
export const TROJMIASTO = { gdynia: 'Gdynia', sopot: 'Sopot', gdansk: 'Gdańsk' };

/** miejscowości pokazywane po włączeniu "+ Okolice" */
export const OKOLICE = ['Rumia', 'Reda', 'Wejherowo', 'Pruszcz Gdański', 'Kosakowo', 'Żukowo'];

/** wszystkie miejscowości regionu */
export const REGION_TOWNS = [...Object.values(TROJMIASTO), ...OKOLICE];

// znormalizowana pisownia -> nazwa kanoniczna (dłuższe klucze najpierw, żeby "pruszcz gdanski" wygrał z "gdansk")
const NAMES = new Map(
  [
    ...REGION_TOWNS.map((t) => [normTitle(t), t]),
    ['pruszcz gd', 'Pruszcz Gdański'],
  ].sort((a, b) => b[0].length - a[0].length),
);

/**
 * "GDYNIA", "Gdansk", "Pruszcz Gd.", "Gdańsk-Oliwa" -> nazwa kanoniczna ("Gdynia", "Gdańsk", "Pruszcz Gdański");
 * miejscowość spoza regionu (lub pusta) -> null.
 */
export function canonicalCity(raw) {
  const s = normTitle(String(raw ?? ''));
  if (!s) return null;
  if (NAMES.has(s)) return NAMES.get(s);
  // dzielnica po nazwie miasta: "gdansk oliwa", "gdynia orlowo"
  for (const [key, name] of NAMES) if (s.startsWith(key + ' ')) return name;
  return null;
}

/** klucz Trójmiasta ('gdynia' | 'sopot' | 'gdansk') dla nazwy miasta, inaczej null */
export function cityKey(city) {
  const name = canonicalCity(city);
  for (const [key, n] of Object.entries(TROJMIASTO)) if (n === name) return key;
  return null;
}

/** czy miasto (w dowolnej pisowni) leży w regionie: Trójmiasto lub Okolice */
export function inRegion(city) {
  return canonicalCity(city) !== null;
}

/** czy miasto (w dowolnej pisowni) jest jedną z miejscowości Okolic */
export function isNearby(city) {
  return OKOLICE.includes(canonicalCity(city));
}
