## Group 1 Execution Report

### Status: SUCCESS

### Steps Completed
- [x] 1.1 - 7 focused tests in test/region.test.js (2), test/server.test.js (2), test/trojmiasto.test.js (3); run before implementation: 2 failed for the expected reasons (server exports missing; one failed day emptied fetchRange)
- [x] 1.2 - `"test": "node --test test/*.test.js"` in package.json (explicit glob: Node's default discovery would also run test/helpers/readers.js via its `**/test/**/*.js` pattern and could reach `.maister/`)
- [x] 1.3 - src/region.js created; trojmiasto.js takes its town list (`REGION_TOWNS`) and `CITY_SLUGS` keys/names (`TROJMIASTO`) from it
- [x] 1.4 - server.js: `parseCities` with `Object.hasOwn`; static files read as buffers; MIME table extended; `public/` from `import.meta.url`; exports `createHandler`, `handler`, `parseCities`; listens only when run directly
- [x] 1.5 - aggregate.js: `CACHE_FILE` from `import.meta.url`
- [x] 1.6 - trojmiasto.js `fetchRange`: each day/city job isolated in try/catch, failure logged and not cached, throws only when every job failed; fixture test/fixtures/trojmiasto-day.html saved (koncerty, 2026-12-06, Gdynia, 4 events)
- [x] 1.7 - test/helpers/readers.js created (no test cases of its own)
- [x] 1.8 - group tests pass

### Standards Applied

None. The project has no `.maister/docs/INDEX.md` or standards; the existing code's conventions were followed (ES modules, zero dependencies, 2-space indent, semicolons, single quotes, English identifiers, Polish comments; CRLF kept in the files that had it: server.js, src/aggregate.js, src/sources/trojmiasto.js).

### Test Results

**Command**: `npm test` (runs `node --test test/*.test.js`)
**Result**: 7 passed, 0 failed, 0 skipped
**Output**:
```
✔ canonicalCity zamienia pisownię serwisów na nazwy kanoniczne
✔ inRegion i isNearby: Trójmiasto i Okolice w regionie, reszta odrzucona
✔ parseCities przyjmuje tylko własne klucze miast
✔ pliki statyczne: obraz binarnie z typem image/png, ścieżki spoza katalogu odrzucone
✔ trojmiasto.pl: nieudany dzień nie usuwa udanego, nie trafia do cache
✔ trojmiasto.pl: błąd źródła tylko gdy wszystkie dni zawiodły
✔ trojmiasto.pl: klucze miast to Trójmiasto z modułu regionu
ℹ tests 7  pass 7  fail 0
```
No test touches the network (`globalThis.fetch` is mocked in trojmiasto tests; the server test uses a local server on port 0 and never calls `/api/events`).

Manual check: `PORT=3917 node kultura-trojmiasto/server.js` started from the parent directory served `/` (200, text/html), `/style.css` (200, text/css), `/nope.png` (404); the process was then stopped (port 3917 no longer answers). No process left running.

### Files Modified

| File | Action | Description |
|------|--------|-------------|
| package.json | Modified | `test` script |
| server.js | Modified | `parseCities`, `createHandler(publicDir)`, `handler`, buffer static serving, MIME table, statSync isFile check, `isMain()` guard around listen |
| src/region.js | Created | region town lists, normaliser, region tests |
| src/aggregate.js | Modified | cache file path relative to the code |
| src/sources/trojmiasto.js | Modified | town list and CITY_SLUGS from region.js; `CITY_NAMES` replaced by `TROJMIASTO`; isolated jobs in `fetchRange` |
| test/helpers/readers.js | Created | fixture loader and event-shape assertions |
| test/region.test.js | Created | region tests |
| test/server.test.js | Created | parseCities and static-serving tests |
| test/trojmiasto.test.js | Created | partial-failure tests with stubbed fetch |
| test/fixtures/trojmiasto-day.html | Created | saved trojmiasto.pl day page (118 KB) |
| test/fixtures/static/pixel.png | Created | 70-byte 1x1 PNG for the static-serving test (not in the declared list; needed because public/ has no image and is outside this group's files) |

### Docs Changed
None.

### Standard Candidates
- Resolve every file a module reads or serves from `import.meta.url`, never from `path.resolve('relative')` — why: relative paths follow the process's working directory, so the server served nothing and the cache landed elsewhere when started from another folder (a host's start command does exactly that); where: any module that reads data, templates or static files, scripts/ as well as src/ and server.js; shown by: `public/` and `data/cache.json` in this group; no check catches it yet.
- Check user-supplied keys against lookup objects with `Object.hasOwn`, never `in` or a truthy lookup — why: `constructor`, `toString` and `__proto__` are found on every plain object, so a query value passed the filter and became a URL fragment; where: every query parameter or JSON field matched against a plain-object table (API params, category maps, source registries); shown by: `cities=constructor` in /api/events and `CITY_SLUGS[c]` in trojmiasto.js; caught by test/server.test.js only for cities.

### Implementation Notes

**API of src/region.js** (for later groups):
- `TROJMIASTO` — `{ gdynia: 'Gdynia', sopot: 'Sopot', gdansk: 'Gdańsk' }` (API key -> canonical name)
- `OKOLICE` — `['Rumia', 'Reda', 'Wejherowo', 'Pruszcz Gdański', 'Kosakowo', 'Żukowo']`
- `REGION_TOWNS` — the 9 canonical names (Trójmiasto then Okolice)
- `canonicalCity(raw)` — any spelling (case, diacritics, `'Pruszcz Gd.'`, district suffix like `'Gdańsk-Oliwa'` / `'Gdynia Orłowo'`) -> canonical name; outside the region, empty or null -> `null`. Readers should write `city: canonicalCity(raw) || raw` if they want to keep an unknown town's name (the server filter then drops it).
- `cityKey(city)` — `'gdynia' | 'sopot' | 'gdansk'` for a Trójmiasto city in any spelling, else `null` (for the server's "chosen city" filter)
- `inRegion(city)` — true for Trójmiasto or Okolice in any spelling
- `isNearby(city)` — true only for the six Okolice towns in any spelling (use for `nearby: true`)

**API of test/helpers/readers.js**:
- `loadFixture(name)` -> string; reads `test/fixtures/<name>` as UTF-8 (JSON fixtures: `JSON.parse(loadFixture('x.json'))`)
- `assertEvent(ev, { city } = {})` — asserts `date` YYYY-MM-DD, `time` null or HH:MM, non-empty string `title`, `url` http(s); `city` equal to the given value when passed, otherwise a non-empty string
- `assertEvents(events, opts)` — asserts a non-empty array and runs `assertEvent(ev, opts)` on each

**API of server.js**: `parseCities(param)` -> array of own TROJMIASTO keys, default `['gdynia']`; `createHandler(publicDir = <repo>/public)` -> async `(req, res)` handler; `handler` = `createHandler()`. Tests start it with `http.createServer(handler).listen(0)`. Importing server.js does not listen (guard compares realpaths of `process.argv[1]` and the module file). Group 10 (`/api/ics`) adds its route inside `createHandler`.

**Other decisions**:
- `fetchRange` error when all jobs fail: `wszystkie dni nieudane (<n>): <first error>`; cache hits count as successes. Partial failures are only logged (`[trojmiasto] <city> <day>: <msg>`), not reported in source status — the spec asks for nothing more.
- Static serving now 404s for directories (previously `existsSync` + read would have answered 500 for a directory path) and matches extensions case-insensitively.
- `cityOf` in trojmiasto.js keeps its existing exact-match behaviour against `REGION_TOWNS`; it does not use `canonicalCity` (not asked in this group).

### Issues Encountered
- A first scripted string replacement in trojmiasto.js did nothing because the file uses CRLF; redone with the Edit tool. No other issues.

### Recommendations for Main Agent
- `test/fixtures/static/pixel.png` sits outside the declared Files to Modify; record it in the plan's file list.
- `decodeURIComponent` on a malformed path (e.g. `/%E0`) still answers 500 rather than 400/404 — unchanged existing behaviour, worth a later look.
- README still says nothing about `npm test` — covered by the README group per the spec.
