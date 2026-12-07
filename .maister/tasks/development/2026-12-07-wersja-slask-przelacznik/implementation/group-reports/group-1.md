## Group 1 Execution Report

### Status: SUCCESS

### Steps Completed
- [x] 1.1 - Tests first (8 new): Silesian spelling ("KATOWICE", "Ruda Sl.", "Dąbrowa Górn.", districts); REGIONS registry and unknown-region fallback; parseRegion / region-checked parseCities; /api/events passes and echoes region (Trójmiasto when absent); per-region warm-up order; Silesia never reads a Trójmiasto cache entry and its refresh keeps Trójmiasto's; Silesian first wait on Katowice venues; Silesian registry holds only Silesian sources; ticket readers' fetchAll('slask') asks only Silesian towns/ids
- [x] 1.2 - `REGIONS` in src/region.js (cities, default city, Okolice, spelling aliases, Biletyna/KupBilecik ids); `DEFAULT_REGION`, `regionOf`, `regionTowns`; spelling helpers take a region; `TROJMIASTO`, `OKOLICE`, `REGION_TOWNS` kept for Trójmiasto
- [x] 1.3 - ebilet, eventim, alebilet, biletyna, kupbilecik: `fetchAll(region)` reads the region's towns or ids, Trójmiasto by default; `CITY_IDS` kept as Trójmiasto's ids from the registry
- [x] 1.4 - One aggregator per region on a shared cache; region prefix on cache keys and running-read keys; `cache.clear(prefix)` so a region's refresh clears only its own data; first wait on venues covering the region's default city; `REGION_GROUPS` / `REGION_SOURCES`; answer carries `region`
- [x] 1.5 - `/api/events` takes `region`; `parseRegion`, `parseCities(param, region)`; answer echoes `region`; `createHandler(publicDir, { getEvents })` injectable for tests
- [x] 1.6 - `warmUp()` runs Trójmiasto then Silesia, each waiting for all its sources (cap 60 s), logs in English; English start log naming both regions; single-region tests updated
- [x] 1.7 - Group tests and touched existing tests pass

### Standards Applied

None. The project has no `.maister/docs/INDEX.md` or standards files. The project rule from the user's memory (code comments, logs and errors in English) shaped the new start and warm-up logs and every comment written or rewritten in the touched files; untouched Polish comments were left as they were.

### Test Results

**Command**: `node --test test/region.test.js test/server.test.js test/aggregate.test.js test/registration.test.js test/ticket-sites.test.js test/trojmiasto.test.js`
**Result**: 36 passed, 0 failed, 0 skipped

**Full suite** (`npm test`): 107 tests, 104 passed, 2 failed, 1 todo.
```
✖ odpytywanie: niepełna odpowiedź → zapytanie co 2 s; complete:true kończy odpytywanie
✖ odpytywanie: kończy się po 90 s, nawet gdy serwer wciąż odpowiada complete:false
  TypeError: Cannot read properties of undefined (reading 'createPicker')
```

**Analysis**: Both failures are in test/gaps.test.js's client-polling tests. They are not caused by this group. Sibling Group 2's in-flight public/app.js now calls `DATES.createPicker` (public/app.js:360), but the gaps.test.js sandbox loads i18n.js and app.js without public/dates.js. The aggregator tests in gaps.test.js pass. At baseline, before this group started, the suite had one failure, Group 2's in-progress i18n test.

### Files Modified

| File | Action | Description |
|------|--------|-------------|
| src/region.js | Modified | `REGIONS` registry (trojmiasto, slask), `DEFAULT_REGION`, `regionOf`, `regionTowns`; `canonicalCity`/`cityKey`/`inRegion`/`isNearby` take a region (default Trójmiasto); old exports derived from the registry |
| src/aggregate.js | Modified | `REGION_GROUPS` (slask: the five ticket sites for now), `registerSources(groups, region)` iterating the table's groups with service last, region-prefixed cache and job keys, `cache.clear(prefix)`, default-city first wait, `waitAll` for warm-up, `region` in the answer, one aggregator per region, `REGION_SOURCES`, routing `getEvents({ region })`; removed now-unused `GROUP_IDS` |
| server.js | Modified | `parseRegion`, `parseCities(param, region)`, `warmUp()`, injectable `getEvents` in `createHandler`, `region` in `/api/events` and its answer, English start log |
| src/sources/ebilet.js | Modified | `fetchAll(region)` over `regionTowns(region)` |
| src/sources/eventim.js | Modified | same |
| src/sources/alebilet.js | Modified | same |
| src/sources/biletyna.js | Modified | ids from the registry; `fetchAll(region)`; `CITY_IDS` = Trójmiasto ids |
| src/sources/kupbilecik.js | Modified | same |
| test/region.test.js | Modified | 2 new tests (Silesian spelling, registry) |
| test/server.test.js | Modified | 3 new tests (parseRegion/parseCities, /api/events region, warm-up order) |
| test/aggregate.test.js | Modified | 2 new tests (cache separation, Silesian first wait) |
| test/registration.test.js | Modified | 1 new test (Silesia registers only its own sources) |
| test/ticket-sites.test.js | Modified | 1 new test (fetchAll('slask') towns and ids) |

test/trojmiasto.test.js needed no change: trojmiasto.pl stays Trójmiasto-only, and its cache keys now carry the region prefix through the aggregator's tracking cache.

### Docs Changed

None.

### Standard Candidates

- A cache shared by several scopes (regions, languages, users) keys every entry by its scope and clears only its own scope — why: an unscoped key served one region's events to the other, and a global clear on one region's refresh wiped the other's warm data; where: every store keyed by source id that more than one scope uses, such as the persisted source cache, a reader's own per-day keys and any future per-language cache; shown by: the Silesian refresh test, where Trójmiasto's entry had to survive

### Implementation Notes

- **Chorzów's Biletyna id**: looked up live as the spec asked. `biletyna.pl/Chorzow` gives `data-ajax_params` `ct: 54`, and `/ajax/events?params[ct]=54` returned 35 events, all in Chorzów. All other ids come from the requirements' source check. Mikołów has no KupBilecik id.
- **Spelling aliases for Silesia**: "Ruda Sl.", "Siemianowice Sl.", "Piekary Sl.", "Dąbrowa Górn."/"Dąbrowa G.". District prefixes such as "Katowice-Szopienice" work as they do for Gdańsk.
- **City names in readers**: the readers' `parse` still uses the Trójmiasto `canonicalCity`, falling back to the raw city. The aggregator canonicalises every event again with its own region, so Silesian spellings resolve there. Events from another region never match a key or Okolice town, so they are dropped.
- **Cache keys**: they are now `<region>:venue:<id>` (and `<region>:trojmiasto:<city>:<day>` for trojmiasto.pl). Old unprefixed entries in data/cache.json are no longer read and expire by TTL. A prefixed refresh does not remove them from the file.
- **First wait**: it now covers sources whose `cities` include the region's default city. For Trójmiasto this is exactly the old `group === 'gdynia'` set, because no Gdańsk or Sopot venue lists gdynia.
- **Warm-up order**: the spec says Trójmiasto, then Silesia. Each region waits for all its sources before the next starts (`waitAll`, at most 60 s), so the free host never reads both regions at once. A failure in one region is logged and the next still runs.
- **Hook for Group 3**: `registerSources` keeps venue groups in table order with `service` last, so adding `slask: [nospr, …]` before `service` in `REGION_GROUPS.slask` is enough. Silesian venues should set `meta.cities`, or they default to `['katowice']`.

### Issues Encountered

- `npm test` has 2 failures in test/gaps.test.js, explained under Test Results. They are caused by sibling Group 2's app.js change, not by this group.
- No process was left running. The server tests use ephemeral `http.createServer` instances that close in `finally`.

### Recommendations for Main Agent

- **gaps.test.js**: its client sandbox must also load public/dates.js now that app.js calls `DATES.createPicker`. test/gaps.test.js is in neither Group 1's nor Group 2's file list, so assign that fix.
- **Footer links**: the ticket readers' `meta.url` still points at Gdynia pages (e.g. `ebilet.pl/miasto/gdynia`), so a Silesian footer would link Gdynia listings. This is a later group's concern (footer/sources) if it matters.
- **Front end**: Group 4 must send `region` in `/api/events`. The server defaults to Trójmiasto when it is absent, and the answer's `region` lets the client drop a late answer from the other region.
- **check-sources.js**: scripts/check-sources.js checks only Trójmiasto `SOURCES`. Extend it to `REGION_SOURCES` if a live Silesia check is wanted.
