// Luki znalezione przy przeglądzie testów: łączenie prawdziwych tytułów z zapisanych stron,
// koniec odpytywania w kliencie, Okolice bez miasta Trójmiasta, Teatr Wybrzeże przy samym Sopocie.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createAggregator, createCache } from '../src/aggregate.js';
import { loadFixture } from './helpers/readers.js';
import * as ebilet from '../src/sources/ebilet.js';
import * as biletyna from '../src/sources/biletyna.js';
import * as eventim from '../src/sources/eventim.js';
import * as kupbilecik from '../src/sources/kupbilecik.js';
import * as alebilet from '../src/sources/alebilet.js';
import * as gdyniaArena from '../src/sources/gdyniaArena.js';
import * as gdyniaGlowna from '../src/sources/gdyniaGlowna.js';
import * as gck from '../src/sources/gck.js';
import * as wybrzeze from '../src/sources/wybrzeze.js';
import * as szekspirowski from '../src/sources/szekspirowski.js';
import '../public/i18n.js';
import '../public/app.js';

/** źródło czytające zapisaną stronę zamiast sieci; calls – ile razy je czytano */
function saved(mod, fixture) {
  const events = mod.parse(loadFixture(fixture));
  const src = { meta: mod.meta, calls: 0, async fetchAll() { src.calls++; return events; } };
  return src;
}

function aggregator(groups) {
  return createAggregator({
    groups: { gdynia: [], gdansk: [], sopot: [], service: [], ...groups },
    cache: createCache({ file: null }),
    log: () => {},
  });
}

let gdyniaCache = null;
/** Gdynia z miejscami i pięcioma serwisami biletowymi, wszystko z zapisanych stron */
async function gdyniaEvents() {
  gdyniaCache ??= aggregator({
    gdynia: [saved(gdyniaArena, 'gdyniaArena.html'), saved(gdyniaGlowna, 'gdyniaGlowna.html'), saved(gck, 'gck.html')],
    service: [saved(ebilet, 'ebilet.json'), saved(biletyna, 'biletyna.json'), saved(eventim, 'eventim.json'),
      saved(kupbilecik, 'kupbilecik.html'), saved(alebilet, 'alebilet.html')],
  }).getEvents({ from: '2026-12-06', to: '2027-02-28', cities: ['gdynia'] });
  return (await gdyniaCache).events;
}
const at = (events, date, time) => events.filter((e) => e.date === date && e.time === time);

test('łączenie prawdziwych tytułów: miejsce i serwisy biletowe z inną wielkością liter i dopiskami to jedna karta', async () => {
  const events = await gdyniaEvents();

  // Polsat Plus Arena "Magic Christmas Concert" + Biletyna, Eventim ("Magic christmas concert 2026"), Alebilet
  const [magic, ...restMagic] = at(events, '2026-12-06', '18:00');
  assert.equal(restMagic.length, 0);
  assert.equal(magic.title, 'Magic Christmas Concert');
  assert.deepEqual(magic.sources, ['gdyniaArena', 'biletyna', 'eventim', 'alebilet']);
  assert.equal(magic.links.length, 4);
  assert.ok(magic.ticketUrl, 'najlepszy link do biletów z serwisu');

  // Arena "K-POP Fever" + eBilet "K-pop fever": tytuł miejsca zostaje
  const [kpop] = at(events, '2027-01-26', '19:00');
  assert.equal(kpop.title, 'K-POP Fever');
  assert.deepEqual(kpop.sources, ['gdyniaArena', 'ebilet']);

  // Teatr Gdynia Główna "Latarnik i latarnia" + Biletyna "Teatr Gdynia Główna - Latarnik i Latarnia"
  const latarnik = at(events, '2026-12-12', '18:00');
  assert.equal(latarnik.length, 1);
  assert.equal(latarnik[0].title, 'Latarnik i latarnia');
  assert.deepEqual(latarnik[0].sources, ['gdyniaGlowna', 'biletyna']);

  // Arena "Kuba Badach" + Eventim "Kuba Badach: Jazzy Christmas"
  assert.deepEqual(at(events, '2027-01-06', '20:00').map((e) => e.sources), [['gdyniaArena', 'eventim']]);
});

test('łączenie prawdziwych tytułów: dwa serwisy z inną interpunkcją razem, różne spektakle o tej samej porze osobno', async () => {
  const events = await gdyniaEvents();

  // eBilet "Klimakterium 2, czyli menopauzy szał" + Eventim "Klimakterium 2 czyli Menopauzy Szał"
  const klim = at(events, '2027-02-16', '17:00');
  assert.equal(klim.length, 1);
  assert.deepEqual(klim[0].sources, ['ebilet', 'eventim']);
  assert.equal(klim[0].title, 'Klimakterium 2, czyli menopauzy szał');

  // 9 grudnia 19:00 w Gdyni: stand-up i "Skrzypek na dachu" nie łączą się z niczym
  const dec9 = at(events, '2026-12-09', '19:00');
  assert.deepEqual(dec9.find((e) => e.title === 'Stand-up: Sebastian Rejent').sources, ['kupbilecik']);
  assert.deepEqual(dec9.find((e) => e.title === 'Skrzypek na dachu').sources, ['alebilet']);
});

test('łączenie prawdziwych tytułów: ten sam spektakl z nazwą teatru przed i po tytule to jedna karta', { todo: 'duplikat zostaje – titlesMatch wymaga, by jeden tytuł zawierał cały drugi' }, async () => {
  const events = await gdyniaEvents();
  // GCK "Spektakl impresaryjny „Między nami psami. Osiecka wyszczekana” | Teatr Czwarte Miasto"
  // Biletyna "Teatr Czwarte Miasto - Między nami psami. Osiecka wyszczekana"
  const psy = at(events, '2026-12-09', '19:00').filter((e) => /psami/i.test(e.title));
  assert.equal(psy.length, 1);
});

test('Okolice bez miasta Trójmiasta: tylko wydarzenia z okolic, miejsca nieczytane', async () => {
  const place = saved(gdyniaGlowna, 'gdyniaGlowna.html');
  const tickets = saved(biletyna, 'biletyna.json'); // ma koncert w Rumi 8 stycznia
  const agg = aggregator({ gdynia: [place], service: [tickets] });
  const range = { from: '2026-12-06', to: '2027-02-28' };

  const on = await agg.getEvents({ ...range, cities: [], okolice: true });
  assert.equal(place.calls, 0, 'miejsca w Gdyni nie są czytane');
  assert.deepEqual(on.sources.map((s) => s.id), ['biletyna']);
  assert.ok(on.events.length > 0);
  for (const e of on.events) {
    assert.equal(e.nearby, true, `${e.title} (${e.city})`);
  }
  assert.ok(on.events.some((e) => e.city === 'Rumia'));
  assert.equal(on.complete, true);

  const off = await agg.getEvents({ ...range, cities: [], okolice: false });
  assert.deepEqual(off.events, []);

  // klient: bez miast Trójmiasta i z Okolicami pokazuje okolice, a nie Gdynię
  const st = { cats: new Set(), cities: new Set(), okolice: true, q: '', kids: false, tickets: false, hideClosed: true };
  assert.equal(globalThis.kulturaApp.matches({ title: 'Kabaret', venue: 'MDK', city: 'Rumia', nearby: true }, st), true);
  assert.equal(globalThis.kulturaApp.matches({ title: 'Dziady', venue: 'Teatr Miejski', city: 'Gdynia' }, st), false);
});

test('Teatr Wybrzeże przy samym Sopocie: tylko Scena Kameralna, sceny w Gdańsku i inne miejsca Gdańska nie', async () => {
  const wyb = saved(wybrzeze, 'wybrzeze.html');
  const szek = saved(szekspirowski, 'szekspirowski.html');
  const agg = aggregator({ gdansk: [wyb, szek] });
  const range = { from: '2026-11-01', to: '2027-03-31' };

  const sopot = await agg.getEvents({ ...range, cities: ['sopot'] });
  assert.equal(szek.calls, 0, 'Szekspirowski czytany tylko dla Gdańska');
  assert.deepEqual(sopot.sources.map((s) => s.id), ['wybrzeze']);
  assert.ok(sopot.events.length > 0, 'są przedstawienia na Scenie Kameralnej');
  for (const e of sopot.events) {
    assert.equal(e.city, 'Sopot');
    assert.equal(e.stage, 'Scena Kameralna');
  }

  const gdansk = await agg.getEvents({ ...range, cities: ['gdansk'] });
  assert.ok(gdansk.events.length > 0);
  assert.ok(gdansk.events.every((e) => e.city === 'Gdańsk' && e.stage !== 'Scena Kameralna'));
});

// ---------- odpytywanie w kliencie: app.js w piaskownicy z atrapą DOM, fetch i zegara ----------

/** element-atrapa: każda właściwość i wywołanie daje kolejną atrapę, zapis jest pamiętany */
function fakeEl() {
  const store = {};
  return new Proxy(function () {}, {
    get(_, k) {
      if (k in store) return store[k];
      if (k === Symbol.toPrimitive) return () => '';
      if (k === Symbol.iterator) return [][Symbol.iterator];
      if (k === 'then') return undefined;
      return (store[k] = fakeEl());
    },
    set(_, k, v) { store[k] = v; return true; },
    apply: () => fakeEl(),
  });
}

/** uruchamia klienta; answers(n) – odpowiedź serwera na n-te zapytanie (od 0) */
function bootClient(answers) {
  const clock = { t: Date.parse('2026-12-06T12:00:00Z') };
  const polls = []; // odłożone zapytania co 2 s
  const requests = [];
  const ctx = {
    document: { querySelector: () => fakeEl(), querySelectorAll: () => [], documentElement: fakeEl(), title: '' },
    window: { scrollY: 0, scrollTo() {} },
    URLSearchParams,
    console,
    __clock: clock,
    setTimeout: (fn, ms) => { if (ms === 2000) polls.push(fn); return 0; },
    clearTimeout: () => {},
    fetch: async (url) => {
      const n = requests.push(url) - 1;
      return { ok: true, statusText: 'OK', json: async () => answers(n) };
    },
  };
  vm.createContext(ctx);
  vm.runInContext('Date.now = () => globalThis.__clock.t;', ctx);
  for (const f of ['i18n.js', 'dates.js', 'app.js']) {
    vm.runInContext(fs.readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8'), ctx, { filename: f });
  }
  return { clock, polls, requests };
}

const answer = (complete) => ({
  from: '2026-12-06', to: '2026-12-06', cities: ['gdynia'], okolice: false, events: [],
  sources: [], pending: complete ? [] : ['ebilet'], complete, refresh: { lastAt: null, nextAt: null }, dataAt: null,
});
const tick = () => new Promise((r) => setImmediate(r));

test('odpytywanie: niepełna odpowiedź → zapytanie co 2 s; complete:true kończy odpytywanie', async () => {
  const c = bootClient((n) => answer(n >= 2));
  await tick();
  assert.equal(c.requests.length, 1);
  assert.equal(c.polls.length, 1, 'po niepełnej odpowiedzi zaplanowane kolejne zapytanie');
  for (let i = 0; i < 2; i++) {
    c.clock.t += 2000;
    c.polls.shift()();
    await tick();
  }
  assert.equal(c.requests.length, 3);
  assert.equal(c.polls.length, 0, 'po complete:true nic więcej nie jest planowane');
  assert.equal(new URLSearchParams(c.requests[1].split('?')[1]).has('refresh'), false, 'ponowne zapytanie bez refresh');
  assert.equal(c.requests[1], c.requests[0], 'te same parametry');
});

test('odpytywanie: kończy się po 90 s, nawet gdy serwer wciąż odpowiada complete:false', async () => {
  const c = bootClient(() => answer(false));
  await tick();
  let rounds = 0;
  while (c.polls.length && rounds < 100) {
    c.clock.t += 2000;
    c.polls.shift()();
    await tick();
    rounds++;
  }
  assert.equal(c.polls.length, 0, 'odpytywanie zatrzymane');
  assert.equal(rounds, 45, 'ostatnie zapytanie przed upływem 90 s (co 2 s)');
});

// ---------- region in the client ----------
test('client: every events request names the region (Trójmiasto by default)', async () => {
  const c = bootClient(() => answer(true));
  await tick();
  assert.equal(new URLSearchParams(c.requests[0].split('?')[1]).get('region'), 'trojmiasto');
});

test('client: an answer of another region is dropped (no polling is planned for it)', async () => {
  const c = bootClient(() => ({ ...answer(false), region: 'slask' }));
  await tick();
  assert.equal(c.requests.length, 1);
  assert.equal(c.polls.length, 0, 'the late answer of the other region starts nothing');
});

test('readPrefs: garbage in storage falls back to the defaults', async () => {
  const { readPrefs } = bootClientApp();
  for (const raw of [null, 'x', 5, [], { regions: 'x', region: 5 }, { regions: { slask: { cities: 'katowice' } } }]) {
    const p = JSON.parse(JSON.stringify(readPrefs(raw))); // plain objects: the sandbox has its own Array
    assert.equal(p.region, 'trojmiasto');
    assert.deepEqual(p.regions.slask, { cities: ['katowice'], okolice: false });
    assert.deepEqual(p.regions.trojmiasto.cities, ['gdynia']);
  }
});

/** the client's pure helpers, loaded in a sandbox without a page */
function bootClientApp() {
  const ctx = { document: undefined, console };
  vm.createContext(ctx);
  for (const f of ['i18n.js', 'dates.js', 'app.js']) {
    vm.runInContext(fs.readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8'), ctx, { filename: f });
  }
  return ctx.kulturaApp;
}
