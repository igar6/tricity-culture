// Regions of the app: each has its chip cities (chosen under "Gdzie"), its "Okolice" towns, a default city
// and the city ids of the ticket sites that look events up by id (Biletyna, KupBilecik).
// Trójmiasto is the default region; the exports below the registry keep today's Trójmiasto names.
import { normTitle } from './util.js';

export const DEFAULT_REGION = 'trojmiasto';

export const REGIONS = {
  trojmiasto: {
    id: 'trojmiasto',
    /** city key in the API -> canonical name */
    cities: { gdynia: 'Gdynia', sopot: 'Sopot', gdansk: 'Gdańsk' },
    defaultCity: 'gdynia',
    /** towns shown after "+ Okolice" is switched on */
    okolice: ['Rumia', 'Reda', 'Wejherowo', 'Pruszcz Gdański', 'Kosakowo', 'Żukowo'],
    /** further service spellings (normalized) -> canonical name */
    aliases: { 'pruszcz gd': 'Pruszcz Gdański' },
    /** Biletyna city ids (data-ajax_params of the city pages), checked 2026-12-06 */
    biletyna: {
      Gdynia: 69, Gdańsk: 7, Sopot: 37, Rumia: 32, Reda: 418, Wejherowo: 97, 'Pruszcz Gdański': 92, Kosakowo: 1122, Żukowo: 1732,
    },
    /**
     * KupBilecik city ids (links /pl/city/<id>/…), checked 2026-12-06;
     * Kosakowo and Żukowo have no page there – the radius around Gdynia covers Kosakowo
     */
    kupbilecik: { Gdynia: 113, Gdańsk: 55, Sopot: 64, Rumia: 313, Reda: 208, Wejherowo: 213, 'Pruszcz Gdański': 115 },
  },
  slask: {
    id: 'slask',
    cities: {
      katowice: 'Katowice', gliwice: 'Gliwice', zabrze: 'Zabrze', bytom: 'Bytom', chorzow: 'Chorzów', sosnowiec: 'Sosnowiec', tychy: 'Tychy',
    },
    defaultCity: 'katowice',
    okolice: [
      'Ruda Śląska', 'Dąbrowa Górnicza', 'Siemianowice Śląskie', 'Mysłowice', 'Piekary Śląskie', 'Świętochłowice', 'Jaworzno', 'Mikołów',
    ],
    aliases: {
      'ruda sl': 'Ruda Śląska',
      'siemianowice sl': 'Siemianowice Śląskie',
      'piekary sl': 'Piekary Śląskie',
      'dabrowa gorn': 'Dąbrowa Górnicza',
      'dabrowa g': 'Dąbrowa Górnicza',
    },
    /** Biletyna city ids, checked 2026-12-07 (Chorzów 54 from biletyna.pl/Chorzow, data-ajax_params "ct") */
    biletyna: {
      Katowice: 14, Gliwice: 8, Zabrze: 47, Bytom: 89, Chorzów: 54, Sosnowiec: 79, Tychy: 41,
      'Ruda Śląska': 259, 'Dąbrowa Górnicza': 5, 'Siemianowice Śląskie': 278, Mysłowice: 67, 'Piekary Śląskie': 437,
      Świętochłowice: 263, Jaworzno: 75, Mikołów: 407,
    },
    /** KupBilecik city ids, checked 2026-12-07; Mikołów has no page there */
    kupbilecik: {
      Katowice: 61, Gliwice: 65, Zabrze: 21, Bytom: 79, Chorzów: 62, Sosnowiec: 58, Tychy: 140,
      'Ruda Śląska': 46, 'Dąbrowa Górnicza': 119, 'Siemianowice Śląskie': 296, Mysłowice: 226, 'Piekary Śląskie': 504,
      Świętochłowice: 209, Jaworzno: 312,
    },
  },
};

/** region by id; unknown or missing id (also "constructor" etc.) -> Trójmiasto */
export function regionOf(id) {
  return Object.hasOwn(REGIONS, id ?? '') ? REGIONS[id] : REGIONS[DEFAULT_REGION];
}

/** all towns of a region: chip cities, then Okolice */
export function regionTowns(region = DEFAULT_REGION) {
  const r = regionOf(region);
  return [...Object.values(r.cities), ...r.okolice];
}

// per region: normalized spelling -> canonical name (longer keys first, so "pruszcz gdanski" wins over "gdansk")
const NAMES = new Map(
  Object.values(REGIONS).map((r) => [
    r.id,
    new Map(
      [...regionTowns(r.id).map((t) => [normTitle(t), t]), ...Object.entries(r.aliases)]
        .sort((a, b) => b[0].length - a[0].length),
    ),
  ]),
);

// Trójmiasto names kept as today's exports
export const TROJMIASTO = REGIONS.trojmiasto.cities;
export const OKOLICE = REGIONS.trojmiasto.okolice;
export const REGION_TOWNS = regionTowns(DEFAULT_REGION);

/**
 * "GDYNIA", "Gdansk", "Pruszcz Gd.", "Gdańsk-Oliwa" -> canonical name ("Gdynia", "Gdańsk", "Pruszcz Gdański");
 * "KATOWICE", "Ruda Sl." in region "slask" -> "Katowice", "Ruda Śląska";
 * a town outside the region (or empty) -> null.
 */
export function canonicalCity(raw, region = DEFAULT_REGION) {
  const names = NAMES.get(regionOf(region).id);
  const s = normTitle(String(raw ?? ''));
  if (!s) return null;
  if (names.has(s)) return names.get(s);
  // district after the city name: "gdansk oliwa", "katowice szopienice"
  for (const [key, name] of names) if (s.startsWith(key + ' ')) return name;
  return null;
}

/** city key of the region ('gdynia', 'katowice', …) for a city name, otherwise null */
export function cityKey(city, region = DEFAULT_REGION) {
  const name = canonicalCity(city, region);
  for (const [key, n] of Object.entries(regionOf(region).cities)) if (n === name) return key;
  return null;
}

/** whether a city (any spelling) lies in the region: a chip city or Okolice */
export function inRegion(city, region = DEFAULT_REGION) {
  return canonicalCity(city, region) !== null;
}

/** whether a city (any spelling) is one of the region's Okolice towns */
export function isNearby(city, region = DEFAULT_REGION) {
  return regionOf(region).okolice.includes(canonicalCity(city, region));
}
