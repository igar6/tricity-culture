const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

// Statuses that mean "slow down / try again later" (trojmiasto.pl rate-limits bursts with 429).
const RETRY_STATUSES = new Set([429, 503]);
const RETRY_DELAYS_MS = [1000, 2000, 4000];
const MAX_RETRY_AFTER_MS = 10000;

/** Wait time from the Retry-After header (seconds), capped; fallback when missing or not a number. */
function retryDelay(res, fallbackMs) {
  const sec = Number(res.headers.get('retry-after'));
  return res.headers.has('retry-after') && Number.isFinite(sec) && sec >= 0
    ? Math.min(sec * 1000, MAX_RETRY_AFTER_MS)
    : fallbackMs;
}

export async function fetchText(url) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, {
      headers: { 'User-Agent': UA, 'Accept-Language': 'pl-PL,pl;q=0.9' },
      signal: AbortSignal.timeout(25000),
    });
    if (res.ok) return res.text();
    if (!RETRY_STATUSES.has(res.status) || attempt >= RETRY_DELAYS_MS.length) {
      throw new Error(`HTTP ${res.status} dla ${url}`);
    }
    await res.body?.cancel();
    await new Promise((resolve) => setTimeout(resolve, retryDelay(res, RETRY_DELAYS_MS[attempt])));
  }
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…', bdquo: '„', rdquo: '”', ldquo: '“', oacute: 'ó', Oacute: 'Ó' };

export function decodeEntities(s = '') {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n] ?? m);
}

export function stripTags(s = '') {
  return decodeEntities(s.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

export const pad = (n) => String(n).padStart(2, '0');

/** Dzisiejsza data w strefie Europe/Warsaw jako YYYY-MM-DD. */
export function todayWarsaw() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw' }).format(new Date());
}

export function addDays(iso, n) {
  const d = new Date(iso + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function daysBetween(from, to) {
  const out = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
}

export const MONTHS_GEN = {
  stycznia: 1, lutego: 2, marca: 3, kwietnia: 4, maja: 5, czerwca: 6,
  lipca: 7, sierpnia: 8, września: 9, października: 10, listopada: 11, grudnia: 12,
};
export const MONTHS_NOM = {
  styczeń: 1, luty: 2, marzec: 3, kwiecień: 4, maj: 5, czerwiec: 6,
  lipiec: 7, sierpień: 8, wrzesień: 9, październik: 10, listopad: 11, grudzień: 12,
};

/** Dla dat bez roku (np. "06.12") wybiera rok najbliższy dzisiejszej dacie. */
export function inferYear(month, day, today = todayWarsaw()) {
  const y = +today.slice(0, 4);
  let best = null;
  for (const cand of [y - 1, y, y + 1]) {
    const iso = `${cand}-${pad(month)}-${pad(day)}`;
    const diff = Math.abs(new Date(iso) - new Date(today));
    if (!best || diff < best.diff) best = { iso, diff };
  }
  return best.iso;
}

/** "19.00" / "19:00" -> "19:00" */
export function normTime(t) {
  const m = /(\d{1,2})[.:](\d{2})/.exec(t || '');
  return m ? `${pad(m[1])}:${m[2]}` : null;
}

export function normTitle(t = '') {
  return t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ł/g, 'l')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Zamienia "SKRZYPEK NA DACHU" na "Skrzypek na dachu", zostawia tytuły pisane normalnie. */
export function prettyTitle(t) {
  const letters = t.replace(/[^\p{L}]/gu, '');
  if (letters && letters === letters.toUpperCase() && letters.length > 3) {
    const s = t.toLowerCase();
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  return t;
}

/** Stand-up and open mic shows – their own category (a kabaret stays under theatre). */
export const STANDUP_RE = /stand[\s-]?up|open[\s-]?mic/i;

/** Proste mapowanie kategorii z różnych źródeł na wspólny zestaw. */
export function mapCategory(raw = '', title = '') {
  const s = (raw + ' ' + title).toLowerCase();
  if (/dzieci|rodzin|malucha|bajk/.test(raw.toLowerCase())) return 'dzieci';
  if (STANDUP_RE.test(s)) return 'standup';
  if (/spektak|teatr|kabaret|musical|opera|balet|przedstaw/.test(s)) return 'teatr';
  if (/koncert|muzyk|jazz|rock|recital|filharmon|dj|potańc|potanc/.test(s)) return 'koncert';
  if (/wystaw|galeri|sztuk|muze|ekspozyc/.test(s)) return 'wystawa';
  if (/film|kino|seans|imax/.test(s)) return 'film';
  if (/warsztat|kurs|zajęci|zajeci|lekcj/.test(s)) return 'warsztaty';
  if (/spotkan|wykład|wyklad|debat|dyskusj|literat|poezj|ksiaz|książ|autor/.test(s)) return 'spotkanie';
  if (/sport|mecz|koszyk|siatk|bieg|boks/.test(s)) return 'sport';
  if (/festiwal|jarmark|targi|iluminac|plener/.test(s)) return 'festiwal';
  return 'inne';
}

/** Category of a library event: one that fits no category is a meeting. */
export function libraryCategory(title) {
  const cat = mapCategory('', title);
  return cat === 'inne' ? 'spotkanie' : cat;
}

/** Days an exhibition from start to end is listed on: from today, at most windowDays ahead. */
export function exhibitionDays(start, end, today = todayWarsaw(), windowDays = 60) {
  const from = start > today ? start : today;
  const last = addDays(today, windowDays);
  const to = end < last ? end : last;
  return from <= to ? daysBetween(from, to) : [];
}

/** Ogranicza liczbę równoległych zadań. */
export async function pool(items, limit, fn) {
  const results = new Array(items.length);
  let i = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      results[idx] = await fn(items[idx], idx);
    }
  });
  await Promise.all(workers);
  return results;
}
