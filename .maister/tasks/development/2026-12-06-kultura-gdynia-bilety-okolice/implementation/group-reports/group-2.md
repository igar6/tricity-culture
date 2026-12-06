## Group 2 Execution Report

### Status: SUCCESS

### Steps Completed
- [x] 2.1 - 8 tests in test/aggregate.test.js with injected stub sources and an in-memory cache; run before implementation they failed (missing `createAggregator` / `createCache` exports)
- [x] 2.2 - `SOURCE_GROUPS` (gdynia, gdansk, sopot, service) + `registerSources(groups)`; place readers start only when one of their `meta.cities` (default `['gdynia']`) is chosen and unchosen places are left out of the answer; tables injectable via `createAggregator({ groups })`
- [x] 2.3 - per-event region filter via src/region.js (canonical city, chosen Trójmiasto keys, Okolice only with `okolice`), `nearby: true` on Okolice events; old "venues only with Gdynia" rule removed
- [x] 2.4 - merge order by rank (place 0, ticket 1, trojmiasto.pl 2), all links kept, first non-empty ticket link wins (`||=`)
- [x] 2.5 - one in-flight job per source and request key; Gdynia places start first; first answer waits for Gdynia places (or all jobs without Gdynia) or 4 s; `pending`, `complete`, per-source `pending`
- [x] 2.6 - refresh throttle (5 min window), `refresh: { lastAt, nextAt }`, `dataAt`
- [x] 2.7 - server.js passes `okolice=1`; new fields reach `/api/events` through the existing `{ today, ...data }`
- [x] 2.8 - group tests pass

### Standards Applied

None. The project has no `.maister/docs/INDEX.md` or standards; existing code conventions were followed (ES modules, zero deps, 2-space indent, semicolons, single quotes, English identifiers, Polish comments, CRLF kept in src/aggregate.js and server.js).

### Test Results

**Command**: `node --test test/aggregate.test.js`
**Result**: 8 passed, 0 failed, 0 skipped
**Output**:
```
✔ filtr regionu: tylko wybrane miasta, Okolice z flagą nearby, reszta odrzucona
✔ łączenie: miejsce > serwis biletowy > trojmiasto.pl, tytuł miejsca i pierwszy link do biletów
✔ źródło bez wydarzeń: ok:true, count:0; grupy w statusie źródeł
✔ odświeżanie: drugie w ciągu 5 minut nie czyści cache; refresh i dataAt w odpowiedzi
✔ ładowanie stopniowe: pierwsza odpowiedź czeka tylko na miejsca w Gdyni, wolne źródło jako pending
✔ bez Gdyni pierwsza odpowiedź czeka na wszystko, najwyżej budżet czasu
✔ Gdynia: miejsca z Gdańska i Sopotu nie są czytane ani pokazywane w statusie
✔ rejestr źródeł: grupa, miasta i ranga każdego źródła
ℹ tests 8  pass 8  fail 0
```
Also re-ran `node --test test/server.test.js` (imports server.js -> aggregate.js): 2 pass. No network used; no process started.

### Files Modified

| File | Action | Description |
|------|--------|-------------|
| src/aggregate.js | Modified | source groups + registry, `createCache`, `createAggregator` (jobs, budget, throttle, region filter, ranked merge), default `getEvents`/`SOURCES`/`cache` exports |
| server.js | Modified | passes `okolice` to `getEvents` |
| test/aggregate.test.js | Created | 8 aggregation tests with stub sources |

### Docs Changed
None.

### Standard Candidates
- Share in-flight work per key and keep a failed result for a short retry window, never only the cache — why: a client polling every 2 s would otherwise start the same slow site read on every poll, and a failing site would be hit on every poll because failures are not cached; where: any server code that fronts slow external reads with polling or concurrent callers (ICS export, check script, future ticket endpoints); shown by: `startJob` in src/aggregate.js and the "drugie żądanie w trakcie korzysta z tego samego zadania" test; caught by test/aggregate.test.js only for aggregation.

### Implementation Notes

**Exports of src/aggregate.js**
- `SOURCE_GROUPS` — `{ gdynia: [...modules], gdansk: [], sopot: [], service: [trojmiasto] }`
- `GROUP_IDS` — `['gdynia', 'gdansk', 'sopot', 'service']`
- `registerSources(groups)` -> `[{ id, name, url, group, cities, rank, source }]` (order: gdynia, gdansk, sopot, service; `cities` null for services; `rank` 0 place, 1 service with `fetchAll`, 2 service with `fetchRange` i.e. trojmiasto.pl; `source` is the module)
- `SOURCES` — `registerSources(SOURCE_GROUPS)` for the default aggregator (use it in scripts/check-sources.js: `s.source.fetchRange ? s.source.fetchRange([today], ['gdynia'], memCache) : s.source.fetchAll()`)
- `createCache({ file = data/cache.json, ttlMs = 3h, now = Date.now })` -> `{ entry(key), get(key), set(key, v), clear() }`; `file: null` = memory only
- `createAggregator({ groups, cache, now, budgetMs = 4000, refreshWindowMs = 300000, failRetryMs = 60000, log })` -> `{ getEvents, sources }`
- `getEvents({ from, to, cities = ['gdynia'], okolice = false, refresh = false })`, `cache` — the default aggregator's

**How group 9 registers a source** (only src/aggregate.js):
1. Add an import next to the existing ones: `import * as gcf from './sources/gcf.js';`
2. Add the module to its group list in `SOURCE_GROUPS`:
   - Gdynia place -> `gdynia: [muzyczny, miejski, gdyniaGlowna, gck, gcf, ...]` (`meta.cities` optional, default `['gdynia']`)
   - Gdańsk place -> `gdansk: [...]` — the module MUST set `meta.cities = ['gdansk']` (default would be `['gdynia']`); wybrzeze sets `['gdansk', 'sopot']`
   - Sopot place -> `sopot: [...]` with `meta.cities = ['sopot']`
   - Ticket site -> `service: [trojmiasto, ebilet, biletyna, ...]` (keep trojmiasto first; any `fetchAll` service gets rank 1 automatically)
   Module shape: `export const meta = { id, name, url, cities? }`, `export function parse(text)`, `export async function fetchAll()` returning events `{ source, title, date, time, venue, city, url, ticketUrl, ... }`. The group a module sits in is its footer group, not `meta.cities`.

**`/api/events` response shape (for group 11)**
```
{
  today: 'YYYY-MM-DD',
  from, to: 'YYYY-MM-DD',
  cities: ['gdynia', ...],
  okolice: boolean,
  events: [{ id, source, title, date, time, venue, stage?, city /* canonical */, category, kids, url, ticketUrl,
             image?, price?, sources: [id...], links: [{ source, url, ticketUrl }], nearby?: true }],
  sources: [{ id, name, url, group: 'gdynia'|'gdansk'|'sopot'|'service', pending: boolean,
              // when settled ok:   ok: true, count, ms, at (ISO)
              // when settled fail: ok: false, error, at (ISO)
              // when pending: no ok/count fields
           }],
  pending: [sourceId...],          // still loading
  complete: boolean,               // pending.length === 0
  refresh: { lastAt: ISO|null, nextAt: ISO|null },  // nextAt = lastAt + 5 min; null before any accepted refresh
  dataAt: ISO|null                 // oldest read time among sources that settled ok
}
```
Query: `from`, `to`, `cities`, `okolice=1`, `refresh=1`. Place sources whose cities are not chosen are absent from `sources`. `count` is the source's total events read (before the date/region filter), as before. `refresh=1` inside the window is ignored silently; the page can tell from `refresh.nextAt > now`.

**Decisions**
- Events are canonicalised (`canonicalCity(e.city) || e.city`) before merge so "GDYNIA" and "Gdynia" group together; the region filter runs after merge, as the spec says.
- Successful jobs leave the job table as soon as they settle (their data is in the cache, so the next poll re-reads from cache in microtasks); failed jobs stay for 60 s so polling does not hammer a broken site. A refresh clears the cache and settled failures, not jobs still running.
- After the wait, `getEvents` yields one `setImmediate` turn so jobs answered from cache count as settled.
- trojmiasto.pl job key: `trojmiasto|from|to|cities`; `fetchAll` sources: their id (they ignore the range). trojmiasto.pl is passed a tracking wrapper of the cache (`get`/`set`) to learn its data time.
- The old module-level `status` map is gone: status comes from the jobs of the current request.

### Issues Encountered
None. (Write produced LF; src/aggregate.js converted back to CRLF.)

### Recommendations for Main Agent
- Group 9: Gdańsk/Sopot place modules must declare `meta.cities`, or they will be read only for Gdynia; worth asserting in test/registration.test.js.
- scripts/check-sources.js still imports sources by hand; group 9 switches it to `SOURCES`.
- The server warm-up at listen now returns once the Gdynia places settle; trojmiasto.pl keeps loading in the background into the cache (intended).
