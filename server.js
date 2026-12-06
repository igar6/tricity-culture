import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getEvents } from './src/aggregate.js';
import { todayWarsaw, addDays } from './src/util.js';
import { TROJMIASTO } from './src/region.js';
import { toIcs, icsInputError, icsFileName } from './src/ics.js';

const PORT = +process.env.PORT || 3000;
// względem kodu, nie katalogu roboczego
const PUBLIC = fileURLToPath(new URL('./public', import.meta.url));
const MAX_DAYS = 31;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '');

function send(res, code, body, type = 'application/json; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

/** "gdynia,sopot" -> ['gdynia', 'sopot']; tylko własne klucze miast (nie "constructor" itp.), domyślnie Gdynia */
export function parseCities(param) {
  const cities = (param || 'gdynia').split(',').filter((c) => Object.hasOwn(TROJMIASTO, c));
  return cities.length ? cities : ['gdynia'];
}

const digest = (s) => crypto.createHash('sha256').update(s).digest();

/** Basic Auth z APP_USER / APP_PASSWORD (zmienne środowiskowe, nie w repo). Bez nich – brak ochrony (testy). */
function authorized(req) {
  const user = process.env.APP_USER, pass = process.env.APP_PASSWORD;
  if (!user || !pass) return true;
  const m = /^Basic (.+)$/.exec(req.headers.authorization || '');
  if (!m) return false;
  const given = Buffer.from(m[1], 'base64').toString('utf8');
  return crypto.timingSafeEqual(digest(given), digest(`${user}:${pass}`));
}

/** Obsługa żądań; publicDir – katalog plików statycznych (testy podają własny). */
export function createHandler(publicDir = PUBLIC) {
  const root = path.resolve(publicDir);
  return async (req, res) => {
    if (!authorized(req)) {
      res.writeHead(401, { 'WWW-Authenticate': 'Basic realm="Kultura", charset="UTF-8"', 'Cache-Control': 'no-store' });
      return res.end('Wymagane logowanie');
    }
    const url = new URL(req.url, `http://${req.headers.host}`);
    try {
      if (url.pathname === '/api/events') {
        const today = todayWarsaw();
        let from = isDate(url.searchParams.get('from')) ? url.searchParams.get('from') : today;
        let to = isDate(url.searchParams.get('to')) ? url.searchParams.get('to') : addDays(from, 6);
        if (to < from) [from, to] = [to, from];
        if (to > addDays(from, MAX_DAYS - 1)) to = addDays(from, MAX_DAYS - 1);
        const cities = parseCities(url.searchParams.get('cities'));
        const data = await getEvents({
          from,
          to,
          cities,
          okolice: url.searchParams.get('okolice') === '1',
          refresh: url.searchParams.get('refresh') === '1',
        });
        return send(res, 200, { today, ...data });
      }
      if (url.pathname === '/api/ics') {
        const q = Object.fromEntries(
          ['title', 'date', 'time', 'endTime', 'endDate', 'venue', 'address', 'city', 'url'].map((k) => [k, url.searchParams.get(k) || '']),
        );
        const error = icsInputError(q);
        if (error) return send(res, 400, { error });
        res.writeHead(200, {
          'Content-Type': 'text/calendar; charset=utf-8',
          'Content-Disposition': `attachment; filename="${icsFileName(q.title)}"`,
          'Cache-Control': 'no-store',
        });
        return res.end(toIcs(q));
      }
      // pliki statyczne (czytane jako bufory – obrazy muszą zostać binarne)
      const rel = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname).replace(/^\/+/, '');
      const file = path.resolve(root, rel);
      if (!file.startsWith(root + path.sep) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
        return send(res, 404, 'Nie znaleziono', 'text/plain; charset=utf-8');
      }
      send(res, 200, fs.readFileSync(file), TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream');
    } catch (err) {
      console.error(err);
      send(res, 500, { error: String(err.message || err) });
    }
  };
}

export const handler = createHandler();

/** czy plik został uruchomiony bezpośrednio (node server.js), a nie zaimportowany */
function isMain() {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isMain()) {
  if (!process.env.APP_USER || !process.env.APP_PASSWORD) {
    console.error('Brak APP_USER / APP_PASSWORD – ustaw je w zmiennych środowiskowych.');
    process.exit(1);
  }
  http.createServer(handler).listen(PORT, () => {
    console.log(`Kultura Trójmiasto: http://localhost:${PORT}`);
    // rozgrzewamy cache na najbliższy tydzień w Gdyni, żeby pierwsze wejście było szybkie
    const from = todayWarsaw();
    getEvents({ from, to: addDays(from, 6), cities: ['gdynia'] })
      .then((d) => console.log(`Cache gotowy: ${d.events.length} wydarzeń (Gdynia, 7 dni)`))
      .catch((e) => console.error('Rozgrzewanie cache nie powiodło się:', e.message));
  });
}
