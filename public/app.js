'use strict';

const I18N = globalThis.kulturaI18n; // z i18n.js, ładowanego przed app.js
const DATES = globalThis.kulturaDates; // z dates.js, ładowanego przed app.js
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const CATS = ['teatr', 'standup', 'koncert', 'wystawa', 'film', 'dzieci', 'spotkanie', 'warsztaty', 'rozrywka', 'okolicznościowe', 'festiwal', 'kulinaria', 'targi', 'sport', 'inne'];
const PARTS = { all: ['', ''], morning: ['', '12:00'], afternoon: ['12:00', '17:00'], evening: ['17:00', ''] };
const GROUPS = ['gdynia', 'gdansk', 'sopot', 'slask', 'service'];
// regions of the page (the server's REGIONS in src/region.js, same keys and names): chip cities, default city, Okolice towns
const REGIONS = {
  trojmiasto: {
    cities: { gdynia: 'Gdynia', sopot: 'Sopot', gdansk: 'Gdańsk' },
    defaultCity: 'gdynia',
    okolice: ['Rumia', 'Reda', 'Wejherowo', 'Pruszcz Gdański', 'Kosakowo', 'Żukowo'],
  },
  slask: {
    cities: { katowice: 'Katowice', gliwice: 'Gliwice', zabrze: 'Zabrze', bytom: 'Bytom', chorzow: 'Chorzów', sosnowiec: 'Sosnowiec', tychy: 'Tychy' },
    defaultCity: 'katowice',
    okolice: ['Ruda Śląska', 'Dąbrowa Górnicza', 'Siemianowice Śląskie', 'Mysłowice', 'Piekary Śląskie', 'Świętochłowice', 'Jaworzno', 'Mikołów'],
  },
};
const regionDef = (id) => (Object.hasOwn(REGIONS, id) ? REGIONS[id] : REGIONS.trojmiasto);
const POLL_MS = 2000;
const POLL_LIMIT_MS = 90_000;

/**
 * stored preferences -> { region, lang, cats, regions: { <region>: { cities, okolice } } }.
 * Each region keeps its own cities and Okolice; before regions existed they were stored at the top level
 * and belong to Trójmiasto. Unknown cities and regions are dropped.
 */
function readPrefs(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const stored = r.regions && typeof r.regions === 'object' ? r.regions : { trojmiasto: { cities: r.cities, okolice: r.okolice } };
  const regions = {};
  for (const id of Object.keys(REGIONS)) {
    const def = REGIONS[id];
    const p = stored[id] && typeof stored[id] === 'object' ? stored[id] : {};
    const cities = (Array.isArray(p.cities) ? p.cities : []).filter((c) => Object.hasOwn(def.cities, c));
    regions[id] = { cities: cities.length ? cities : [def.defaultCity], okolice: p.okolice === true };
  }
  return {
    region: Object.hasOwn(REGIONS, r.region) ? r.region : 'trojmiasto',
    lang: r.lang === 'en' ? 'en' : 'pl',
    cats: Array.isArray(r.cats) ? r.cats : [],
    regions,
  };
}

let saved = {};
try { saved = typeof localStorage === 'undefined' ? {} : JSON.parse(localStorage.getItem('kultura-prefs') || '{}'); } catch { saved = {}; }
const prefs = readPrefs(saved);
const state = {
  region: prefs.region,
  regions: prefs.regions, // stored cities and Okolice of the regions that are not shown now
  when: 'today',
  from: null,
  to: null,
  tFrom: '',
  tTo: '',
  part: 'all',
  cities: new Set(prefs.regions[prefs.region].cities),
  cats: new Set(prefs.cats),
  okolice: prefs.regions[prefs.region].okolice,
  lang: prefs.lang,
  cityFilter: '', // '' – every chosen city, a city key, or 'okolice'
  q: '',
  kids: false,
  tickets: false,
  hideClosed: true,
};
let data = null;
let reqId = 0;
let phase = 'loading'; // 'loading' – czekamy na pierwszą odpowiedź, 'ready', 'error'
let loadError = '';
let polling = false; // odpowiedź niepełna, dopytujemy co 2 s
let pollTimer = null;
let refreshTimer = null;

const t = (key, params) => I18N.t(state.lang, key, params);
const plural = (n, forms, params) => I18N.plural(state.lang, n, forms, params);

// ---------- daty ----------
const todayIso = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw' }).format(new Date());
const nowHM = () => new Intl.DateTimeFormat('pl-PL', { timeZone: 'Europe/Warsaw', hour: '2-digit', minute: '2-digit' }).format(new Date());
function addDays(iso, n) {
  const d = new Date(iso + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
const weekday = (iso) => new Date(iso + 'T12:00:00Z').getUTCDay(); // 0 = niedziela
const fmtDay = (iso) =>
  new Date(iso + 'T12:00:00Z').toLocaleDateString(I18N.locale(state.lang), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const fmtShort = (iso) =>
  new Date(iso + 'T12:00:00Z').toLocaleDateString(I18N.locale(state.lang), { day: 'numeric', month: 'long', timeZone: 'UTC' });
const fmtHM = (isoDateTime, lang) =>
  new Intl.DateTimeFormat(I18N.locale(lang), { timeZone: 'Europe/Warsaw', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(isoDateTime));

function rangeFor(when) {
  const t = todayIso();
  switch (when) {
    case 'now':
    case 'today': return [t, t];
    case 'tomorrow': return [addDays(t, 1), addDays(t, 1)];
    case 'weekend': {
      const wd = weekday(t); // pt–nd; w weekend: od dziś do niedzieli
      if (wd === 0) return [t, t];
      if (wd >= 5) return [t, addDays(t, 7 - wd)];
      return [addDays(t, 5 - wd), addDays(t, 7 - wd)];
    }
    case 'week': return [t, addDays(t, 6)];
    default: return [state.from || t, state.to || addDays(t, 6)];
  }
}

function minusMinutes(hm, m) {
  const [h, mm] = hm.split(':').map(Number);
  const tot = Math.max(0, h * 60 + mm - m);
  return `${String(Math.floor(tot / 60)).padStart(2, '0')}:${String(tot % 60).padStart(2, '0')}`;
}

// ---------- czyste pomocnicze (testowane w test/client.test.js) ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** lowercase, ł -> l, strip diacritics ("Łódź" -> "lodz") */
function fold(s) {
  return String(s ?? '').toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[̀-ͯ]/g, '');
}

// Polish inflection endings, longest first; applied to folded words
const SEARCH_SUFFIXES = ['owego', 'owymi', 'owych', 'owej', 'owym', 'ego', 'emu', 'ich', 'ych', 'imi', 'ymi', 'ami', 'ach', 'owi', 'owy', 'owa', 'owe',
  'om', 'em', 'ej', 'ym', 'im', 'ow', 'ie', 'a', 'e', 'i', 'o', 'u', 'y'];

/** strips the first matching ending that leaves at least 4 letters; otherwise returns the word unchanged */
function searchStem(w) {
  const suffix = SEARCH_SUFFIXES.find((x) => w.endsWith(x) && w.length - x.length >= 4);
  return suffix ? w.slice(0, -suffix.length) : w;
}

/** filtry poza porą dnia; st – stan filtrów */
function matches(e, st) {
  if (e.nearby && !st.okolice) return false;
  if (st.cats.size && !st.cats.has(e.category) && !(st.cats.has('dzieci') && e.kids)) return false;
  if (st.kids && !e.kids && e.category !== 'dzieci') return false;
  if (st.tickets && !e.ticketUrl) return false;
  if (st.hideClosed && e.closed) return false;
  const cityName = regionDef(st.region).cities;
  const wanted = [...st.cities].map((c) => cityName[c]);
  if (e.city && Object.values(cityName).includes(e.city) && !wanted.includes(e.city)) return false;
  // the city list beside the search box: one chosen city, or the Okolice towns
  if (st.cityFilter === 'okolice') { if (!e.nearby) return false; }
  else if (st.cityFilter && e.city !== cityName[st.cityFilter]) return false;
  if (st.q) {
    const hay = fold(`${e.title} ${e.venue} ${e.city} ${e.note || ''} ${e.stage || ''}`);
    const words = fold(st.q).split(/\s+/).filter(Boolean);
    // every typed word (reduced to its stem) must occur somewhere in the event text
    if (!words.every((w) => hay.includes(searchStem(w)))) return false;
  }
  return true;
}

/** komunikat o pustej liście; q – szukany tekst (pusty, gdy nie ma wyszukiwania) */
function emptyHtml(q, lang) {
  if (!q) return `<div class="empty">${esc(I18N.t(lang, 'empty'))}</div>`;
  return `<div class="empty">${esc(I18N.t(lang, 'empty.search', { q }))}<br><button class="ghost" data-clear-search>${esc(I18N.t(lang, 'search.clear'))}</button></div>`;
}

/** link do /api/ics z polami wydarzenia (puste pomijane) */
function calendarHref(e) {
  const fields = {
    title: e.title,
    date: e.date,
    time: e.time,
    endTime: e.endTime,
    endDate: e.multiDay && e.endDate && e.endDate > e.date ? e.endDate : '',
    venue: [e.venue, e.stage].filter(Boolean).join(', '),
    address: e.address,
    city: e.city,
    url: e.url || e.links?.[0]?.url,
  };
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(fields)) if (v) params.set(k, v);
  return '/api/ics?' + params;
}

/** znaczek stanu źródła w stopce: { cls, text, title } */
function sourceStatus(s, lang) {
  if (s.pending) return { cls: '', text: '…', title: '' };
  if (s.ok === false) return { cls: 'err', text: I18N.t(lang, 'status.err'), title: s.error || '' };
  if (s.count === 0) return { cls: 'warn', text: I18N.t(lang, 'status.empty'), title: I18N.t(lang, 'status.emptyTitle') };
  return { cls: 'ok', text: '✓', title: '' };
}

/** stopka: grupy źródeł (Gdynia, Gdańsk, Sopot, serwisy); grupa bez źródeł w odpowiedzi znika */
function footerHtml(sources, lang) {
  return GROUPS.map((g) => {
    const list = sources.filter((s) => s.group === g);
    if (!list.length) return '';
    const items = list.map((s) => {
      const st = sourceStatus(s, lang);
      const link = `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`;
      if (!st.cls) return `${link} ${st.text}`;
      return `${link} <span class="${st.cls}"${st.title ? ` title="${esc(st.title)}"` : ''}>${esc(st.text)}</span>`;
    });
    return `<span class="grp"><b>${esc(I18N.t(lang, 'grp.' + g))}</b> ${items.join(' · ')}</span>`;
  }).join('');
}

/** przycisk odświeżania: zablokowany w trakcie wczytywania i do refresh.nextAt */
function refreshLabel({ loading, refresh, dataAt }, lang, now = Date.now()) {
  if (loading) return { disabled: true, text: I18N.t(lang, 'refresh.loading') };
  const next = Date.parse(refresh?.nextAt || '');
  if (next > now) return { disabled: true, text: I18N.t(lang, 'refresh.throttled', { n: Math.ceil((next - now) / 60_000) }) };
  return { disabled: false, text: dataAt ? I18N.t(lang, 'refresh.dataAt', { time: fmtHM(dataAt, lang) }) : '' };
}

globalThis.kulturaApp = { readPrefs, matches, fold, searchStem, emptyHtml, calendarHref, sourceStatus, footerHtml, refreshLabel };

// ---------- pobieranie ----------
function load(refresh = false) {
  const [from, to] = rangeFor(state.when);
  state.from = from; state.to = to;
  const id = ++reqId;
  clearTimeout(pollTimer);
  phase = 'loading';
  polling = false;
  render();
  const params = new URLSearchParams({ region: state.region, from, to, cities: [...state.cities].join(',') });
  if (state.okolice) params.set('okolice', '1');
  fetchEvents(id, params, refresh, Date.now(), false);
}

// isPoll: kolejne zapytanie o te same dane, póki serwer nie odda wszystkich źródeł
async function fetchEvents(id, params, refresh, started, isPoll) {
  const q = new URLSearchParams(params);
  if (refresh) q.set('refresh', '1');
  const again = () => { pollTimer = setTimeout(() => fetchEvents(id, params, false, started, true), POLL_MS); };
  try {
    const res = await fetch('/api/events?' + q);
    const json = await res.json();
    if (id !== reqId) return; // w międzyczasie przyszło nowsze zapytanie
    if (!res.ok) throw new Error(json.error || res.statusText);
    if (json.region && json.region !== state.region) return; // a late answer of the other region
    data = json;
    phase = 'ready';
    loadError = '';
    polling = !json.complete && Date.now() - started < POLL_LIMIT_MS;
    if (isPoll) {
      const y = window.scrollY; // lista się uzupełnia – bez przeskakiwania
      render();
      window.scrollTo(0, y);
    } else render();
    if (polling) again();
  } catch (err) {
    if (id !== reqId) return;
    if (isPoll && Date.now() - started < POLL_LIMIT_MS) return again(); // dane już są, próbujemy dalej
    polling = false;
    if (!isPoll) { phase = 'error'; loadError = err.message; }
    render();
  }
}

// ---------- renderowanie ----------
const isOngoing = (e) => !e.time || (e.multiDay && e.category === 'wystawa');

function timeOk(e) {
  if (!e.time) return true;
  if (state.tFrom && e.time < state.tFrom) return false;
  if (state.tTo && e.time >= state.tTo) return false;
  return true;
}

const catLabel = (c) => (t('cat.' + c) === 'cat.' + c ? c : t('cat.' + c));
const sourceName = (id) => data?.sources.find((s) => s.id === id)?.name || id;

function card(e, { showTime = true } = {}) {
  const where = [e.venue, e.stage, e.city].filter(Boolean).join(' · ');
  const range = e.multiDay && e.endDate ? t('card.until', { date: fmtShort(e.endDate) }) : '';
  const price = e.price === 0 ? t('price.free') : e.price ? t('price.from', { price: e.price }) : '';
  const tags = [
    `<span class="tag">${esc(catLabel(e.category))}</span>`,
    e.nearby ? `<span class="tag kid">${esc(t('tag.okolice'))}</span>` : '',
    e.kids && e.category !== 'dzieci' ? `<span class="tag kid">${esc(t('tag.kids'))}</span>` : '',
    e.closed ? `<span class="tag kid">${esc(t('tag.closed'))}</span>` : '',
    e.cancelled ? `<span class="tag kid">${esc(t('tag.cancelled'))}</span>` : '',
    ...e.links.map((l) => `<a class="tag src" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(sourceName(l.source))} ↗</a>`),
  ].join('');
  return `<li class="ev${e.cancelled ? ' cancelled' : ''}">
    ${showTime ? `<div class="time">${esc(e.time || '—')}${e.endTime ? `<small>${esc(t('card.endTime', { time: e.endTime }))}</small>` : ''}</div>` : ''}
    <div>
      <a class="title" href="${esc(e.links[0].url)}" target="_blank" rel="noopener">${esc(e.title)}</a>
      <div class="meta">${esc(where)}${range ? ' · ' + esc(range) : ''}${e.note && !e.closed ? ' · ' + esc(e.note) : ''}</div>
      <div class="tags">${tags}</div>
    </div>
    <div class="side">
      ${price ? `<span class="price">${esc(price)}</span>` : ''}
      ${e.ticketUrl ? `<a class="buy" href="${esc(e.ticketUrl)}" target="_blank" rel="noopener">${esc(t('buy'))}</a>` : ''}
      ${e.cancelled ? '' : `<a class="cal" href="${esc(calendarHref(e))}" title="${esc(t('cal.title'))}">${esc(t('cal'))}</a>`}
    </div>
  </li>`;
}

function renderRefresh() {
  clearTimeout(refreshTimer);
  const r = refreshLabel({ loading: phase === 'loading' || polling, refresh: data?.refresh, dataAt: data?.dataAt }, state.lang);
  $('#refresh').disabled = r.disabled;
  $('#refreshNote').textContent = r.text;
  // odblokowanie po upływie nextAt (i odliczanie minut po drodze)
  const left = Date.parse(data?.refresh?.nextAt || '') - Date.now();
  if (left > 0) refreshTimer = setTimeout(renderRefresh, Math.min(left + 100, 30_000));
}

function render() {
  renderRefresh();
  const sum = $('#summary');
  sum.classList.toggle('loading', phase === 'loading');
  if (phase === 'loading') sum.textContent = t('loading');
  if (phase === 'error') sum.textContent = t('error', { error: loadError });
  $('#partial').hidden = true;
  if (!data) return;
  const base = data.events.filter((e) => matches(e, state));

  // liczniki kategorii (na podstawie pozostałych filtrów)
  const counts = {};
  for (const e of data.events) if (timeOk(e)) counts[e.category] = (counts[e.category] || 0) + 1;
  $('#cats').innerHTML = CATS.filter((id) => counts[id] || state.cats.has(id))
    .map((id) => `<button data-cat="${id}" class="${state.cats.has(id) ? 'on' : ''}">${esc(t('cat.' + id))}<span class="n">${counts[id] || 0}</span></button>`)
    .join('');

  // wydarzenia trwające (wystawy, iluminacje…) – raz, bez powtarzania na każdy dzień
  const ongoingMap = new Map();
  for (const e of base.filter(isOngoing)) {
    const k = e.url || e.title + e.venue;
    if (!ongoingMap.has(k)) ongoingMap.set(k, e);
  }
  const ongoing = [...ongoingMap.values()].sort((a, b) => a.title.localeCompare(b.title, 'pl'));
  const box = $('#ongoingBox');
  box.hidden = !ongoing.length;
  box.querySelector('summary').textContent = t('ongoing.fold', { n: ongoing.length });
  $('#ongoing').innerHTML = ongoing.map((e) => card(e, { showTime: false })).join('');

  // wydarzenia o konkretnej godzinie, pogrupowane po dniach
  const timed = base.filter((e) => !isOngoing(e) && timeOk(e));
  const byDay = new Map();
  for (const e of timed) (byDay.get(e.date) || byDay.set(e.date, []).get(e.date)).push(e);
  const today = todayIso();
  const soFar = data.complete ? '' : ' ' + t('soFar');
  let html = '';
  for (const [day, evs] of byDay) {
    const label = day === today ? t('day.today') : day === addDays(today, 1) ? t('day.tomorrow') : '';
    html += `<h2 class="day">${esc(label ? label + ', ' : '')}${esc(fmtDay(day))}<small>${esc(plural(evs.length, 'events') + soFar)}</small></h2>`;
    html += `<ul class="list">${evs.map((e) => card(e)).join('')}</ul>`;
  }
  $('#results').innerHTML = html || emptyHtml(state.q, state.lang);

  if (phase === 'ready') {
    const span = data.from === data.to ? fmtDay(data.from) : `${fmtShort(data.from)} – ${fmtShort(data.to)}`;
    sum.textContent = t('summary', { timed: plural(timed.length, 'timed'), ongoing: plural(ongoing.length, 'ongoing'), span });
  }

  // pasek „Wczytuję dalej…” ze źródłami, na które jeszcze czekamy
  const pend = data.pending || [];
  const bar = $('#partial');
  bar.hidden = !(phase === 'ready' && polling && pend.length);
  bar.innerHTML = `${esc(t('partial'))} <span class="pend">${esc(pend.map(sourceName).join(', '))}</span>`;

  $('#sources').innerHTML = footerHtml(data.sources, state.lang);
  document.documentElement.style.setProperty('--controls-h', $('.controls').offsetHeight + 'px');
}

// ---------- UI ----------
/** teksty statyczne strony (data-i18n, data-i18n-attr="atrybut:klucz;…") */
function applyLang() {
  document.documentElement.lang = state.lang;
  for (const el of $$('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const el of $$('[data-i18n-attr]')) {
    for (const pair of el.dataset.i18nAttr.split(';')) {
      const [attr, key] = pair.split(':');
      el.setAttribute(attr.trim(), t(key.trim()));
    }
  }
  $$('#lang button').forEach((b) => {
    b.classList.toggle('on', b.dataset.lang === state.lang);
    b.setAttribute('aria-pressed', String(b.dataset.lang === state.lang));
  });
  applyRegion();
}

/** everything that depends on the region and the language: theme, brand, title, switch, chips, city list */
function applyRegion() {
  const def = regionDef(state.region);
  document.documentElement.dataset.region = state.region;
  document.title = t('page.title.' + state.region);
  $('#brand').textContent = t('brand.' + state.region);
  $$('#region button').forEach((b) => {
    b.classList.toggle('on', b.dataset.region === state.region);
    b.setAttribute('aria-pressed', String(b.dataset.region === state.region));
  });
  const towns = def.okolice.join(', ');
  $('#cities').innerHTML = Object.entries(def.cities).map(([key, name]) => `<button data-city="${key}">${esc(name)}</button>`).join('')
    + `<span class="sep"></span><button id="okolice" class="okolice" title="${esc(t('okolice.title', { towns }))}">${esc(t('okolice.chip'))}</button>`;
  renderCityFilter();
}

/** the city list beside the search box: every chosen city, the chosen cities, then Okolice when on */
function renderCityFilter() {
  const names = regionDef(state.region).cities;
  const chosen = Object.keys(names).filter((k) => state.cities.has(k));
  if (state.cityFilter && !chosen.includes(state.cityFilter) && !(state.cityFilter === 'okolice' && state.okolice)) state.cityFilter = '';
  const opts = [['', t('city.all')], ...chosen.map((k) => [k, names[k]]), ...(state.okolice ? [['okolice', t('city.okolice')]] : [])];
  const el = $('#cityFilter');
  el.innerHTML = opts.map(([v, label]) => `<option value="${esc(v)}">${esc(label)}</option>`).join('');
  el.value = state.cityFilter;
}

function syncButtons() {
  $$('#when button').forEach((b) => b.classList.toggle('on', b.dataset.when === state.when));
  $$('#daypart button').forEach((b) => b.classList.toggle('on', b.dataset.part === state.part));
  $$('#cities button[data-city]').forEach((b) => b.classList.toggle('on', state.cities.has(b.dataset.city)));
  $('#okolice').classList.toggle('on', state.okolice);
  const chip = $('#when [data-when="custom"]');
  chip.textContent = state.when === 'custom' && state.from && state.to ? DATES.rangeLabel(state.lang, state.from, state.to) : t('when.custom');
  for (const [id, key, value] of [['#hFrom', 'range.from', state.tFrom], ['#hTo', 'range.to', state.tTo]]) {
    const el = $(id); // "od 18:00" lit when set, "od —:—" when not
    el.innerHTML = `<span class="k">${esc(t(key))}</span>${value ? esc(value) : '—:—'}`;
    el.classList.toggle('on', Boolean(value));
  }
}
const savePrefs = () => localStorage.setItem('kultura-prefs', JSON.stringify({
  region: state.region,
  regions: { ...state.regions, [state.region]: { cities: [...state.cities], okolice: state.okolice } },
  cats: [...state.cats],
  lang: state.lang,
}));

let picker = { repaint() {}, close() {} };
let hourPicker = { close() {} };

function init() {
  picker = DATES.createPicker({
    chip: $('#when [data-when="custom"]'),
    root: $('#picker'),
    t,
    lang: () => state.lang,
    today: todayIso,
    range: () => ({ from: state.from, to: state.to }),
    onApply: (from, to) => {
      state.when = 'custom'; state.from = from; state.to = to;
      if (state.part === 'custom' && state.tFrom && !state.tTo) { state.part = 'all'; state.tFrom = ''; }
      syncButtons(); load();
    },
  });
  hourPicker = DATES.createHourPicker({
    chips: { from: $('#hFrom'), to: $('#hTo') },
    root: $('#hourPicker'),
    t,
    get: () => ({ from: state.tFrom, to: state.tTo }),
    onApply: (from, to) => {
      [state.tFrom, state.tTo] = DATES.orderTimes(from, to); // an end before the start swaps the two
      state.part = 'custom'; syncButtons(); render();
    },
  });
  // opening one popover closes the other
  $('#when [data-when="custom"]').addEventListener('click', () => hourPicker.close(false));
  for (const id of ['#hFrom', '#hTo']) $(id).addEventListener('click', () => picker.close(false));
  $('#lang').addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b || b.dataset.lang === state.lang) return;
    state.lang = b.dataset.lang;
    savePrefs(); applyLang(); syncButtons(); picker.repaint(); render(); // te same dane, bez nowego zapytania
  });
  $('#region').addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b || b.dataset.region === state.region) return;
    state.regions[state.region] = { cities: [...state.cities], okolice: state.okolice }; // remember the region we leave
    state.region = b.dataset.region;
    const next = state.regions[state.region];
    state.cities = new Set(next.cities);
    state.okolice = next.okolice;
    state.cityFilter = '';
    data = null; // no event of the other region stays on the page
    for (const id of ['#results', '#ongoing', '#cats', '#sources']) $(id).innerHTML = '';
    $('#ongoingBox').hidden = true;
    savePrefs(); applyRegion(); syncButtons(); load();
  });
  $('#cityFilter').addEventListener('change', (ev) => { state.cityFilter = ev.target.value; render(); });
  $('#when').addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.when === 'custom') return; // opens the picker (its own listener); the range loads on pick
    state.when = b.dataset.when;
    if (state.when === 'now') { state.part = 'custom'; state.tFrom = minusMinutes(nowHM(), 30); state.tTo = ''; }
    else if (state.part === 'custom' && state.tFrom && !state.tTo) { state.part = 'all'; state.tFrom = ''; }
    syncButtons();
    load();
  });
  $('#daypart').addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    state.part = b.dataset.part;
    [state.tFrom, state.tTo] = PARTS[state.part];
    syncButtons(); render();
  });
  $('#cities').addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.id === 'okolice') state.okolice = !state.okolice;
    else {
      const c = b.dataset.city;
      if (state.cities.has(c) && state.cities.size > 1) state.cities.delete(c); else state.cities.add(c);
    }
    savePrefs(); renderCityFilter(); syncButtons(); load();
  });
  $('#cats').addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    const c = b.dataset.cat;
    state.cats.has(c) ? state.cats.delete(c) : state.cats.add(c);
    savePrefs(); render();
  });
  let qTimer;
  $('#q').addEventListener('input', (ev) => { clearTimeout(qTimer); qTimer = setTimeout(() => { state.q = ev.target.value.trim(); render(); }, 150); });
  // przycisk „Wyczyść wyszukiwanie” w pustej liście; #results jest przerysowywane, więc nasłuch jest na kontenerze
  $('#results').addEventListener('click', (ev) => {
    if (!ev.target.closest('[data-clear-search]')) return;
    clearTimeout(qTimer);
    $('#q').value = '';
    state.q = '';
    render();
    $('#q').focus();
  });
  for (const id of ['kids', 'tickets', 'hideClosed']) {
    $('#' + id).addEventListener('change', (ev) => { state[id] = ev.target.checked; render(); });
  }
  $('#refresh').addEventListener('click', () => load(true));

  applyLang();
  syncButtons();
  load();
}

if (typeof document !== 'undefined') init();
