# Work Log

## 2026-12-06T15:34:41Z - Implementation Started

**Total Steps**: 88
**Task Groups**: 13 — 1 Test harness, region module and server hardening; 2 Aggregation core; 3 Ticket links for Teatr Gdynia Główna and GCK; 4 Four new Gdynia place readers; 5 Five ticket-site readers; 6 Gdańsk theatre and music readers; 7 Gdańsk club and culture-centre readers; 8 Sopot place readers; 9 Source registration and live check; 10 Calendar file; 11 Page; 12 Render setup and README; 13 Test Review & Gap Analysis
**Mode**: parallel waves (every group declares Files to Modify)

## Standards Reading Log

No .maister/docs/INDEX.md in the project; no standards to load.

### Loaded Per Group

**Warning**: `dispatch-model` cannot run (plugin module lib/dispatch-model.mjs fails to load: "Invalid or unexpected token"); every implementer and the suite runner are dispatched without model and effort fields, on the host default.

## 2026-12-06T15:34:55Z - Wave 1 Started: Group 1

## 2026-12-06T15:39:07Z - Group 1 Complete (wave 1)

**Model**: host default (tier standard, planner: "new pure module plus small server fixes")
**Steps**: 1.1-1.8 done
**Standards Applied**: none (no project standards; existing code conventions followed)
**Tests**: `npm test` (node --test test/*.test.js) — 7 passed, 0 failed; no network
**Files Modified**: package.json, server.js, src/region.js, src/aggregate.js, src/sources/trojmiasto.js, test/helpers/readers.js, test/region.test.js, test/server.test.js, test/trojmiasto.test.js, test/fixtures/trojmiasto-day.html, test/fixtures/static/pixel.png (extra, outside declared list: static-serving test image)
**Docs Changed**: none
**Standard Candidates**:
- Resolve every file a module reads or serves from `import.meta.url`, never from `path.resolve('relative')` — why: relative paths follow the working directory, so the server served nothing and the cache landed elsewhere when started from another folder; where: any module reading data, templates or static files (scripts/, src/, server.js); shown by: `public/` and `data/cache.json`.
- Check user-supplied keys against lookup objects with `Object.hasOwn`, never `in` or a truthy lookup — why: `constructor`, `toString`, `__proto__` exist on every plain object; where: every query parameter or JSON field matched against a plain-object table; shown by: `cities=constructor` in /api/events.
**Notes**: test script uses explicit glob `test/*.test.js` (default discovery would pick up test/helpers). region.js exports TROJMIASTO, OKOLICE, REGION_TOWNS, canonicalCity, cityKey, inRegion, isNearby; helper exports loadFixture, assertEvent, assertEvents; server.js exports parseCities, createHandler, handler. Malformed percent-encoded path still answers 500 (pre-existing).

## 2026-12-06T15:39:13Z - Wave 2 Started: Groups 2, 3, 4, 5, 6, 7, 8

## 2026-12-06T15:45:12Z - Group 2 Complete (wave 2)

**Model**: host default (tier deep, planner: "in-flight job sharing, time budget and throttle are concurrency-sensitive")
**Steps**: 2.1-2.8 done
**Standards Applied**: none (no project standards; existing conventions, CRLF kept)
**Tests**: `node --test test/aggregate.test.js` — 8 passed, 0 failed; test/server.test.js re-run, 2 passed
**Files Modified**: src/aggregate.js, server.js, test/aggregate.test.js
**Docs Changed**: none
**Standard Candidates**:
- Share in-flight work per key, and keep a failed result for a short retry window instead of relying on the cache alone — why: a page polling every 2 s would otherwise start the same slow site read on every poll, and a failing site would be hit on every poll because failures are not cached; where: any server code that puts polling or concurrent callers in front of slow external reads (calendar export, check script, future endpoints); shown by: `startJob` in src/aggregate.js.
**Notes**: exports SOURCE_GROUPS, GROUP_IDS, registerSources, SOURCES, createCache, createAggregator, getEvents, cache. Group 9 registers a source by importing it and appending to its group in SOURCE_GROUPS (gdansk/sopot modules must set meta.cities). /api/events now returns pending, complete, refresh {lastAt,nextAt}, dataAt and per-source group/pending. A refresh inside the 5-minute window is ignored silently; failed jobs are retried after 60 s.

## 2026-12-06T15:45:38Z - Group 3 Complete (wave 2)

**Model**: host default (tier light, planner: "copies the ticket-link extraction of the Teatr Muzyczny reader")
**Steps**: 3.1-3.5 done
**Standards Applied**: none (no project standards; muzyczny.js ticket-link pattern and existing conventions)
**Tests**: `node --test test/existing-readers.test.js` — 6 passed, 0 failed; no network
**Files Modified**: src/sources/gdyniaGlowna.js, src/sources/gck.js, test/existing-readers.test.js, test/fixtures/gdyniaGlowna.html, test/fixtures/gck.html
**Docs Changed**: none
**Standard Candidates**:
- Before writing a reader that expects a per-event field from a listing page, probe the live page for that field — why: a listing can hold only a site-wide link, with the per-event link on the detail page or in a script widget; the plan assumed both listings had Muzyczny-style ticket links and neither does; where: any reader in src/sources/.
**Notes**: Neither listing carries per-event ticket links. Gdynia Główna: rows marked "BILETY W SPRZEDAŻY" link to the theatre's /bilety/ page (Biletyna widget, no per-event URLs), others null; depends on that exact wording. GCK: fetchAll reads each upcoming event page (up to 4 at a time) for its gck.tixsel.pl link — live read now ~9 s instead of ~1 s, so GCK will often be pending in the first 4-second answer after a wake-up (then cached 3 h). Live: GCK 25 of 76 events with tickets, Gdynia Główna 11 of 48.

## 2026-12-06T15:46:15Z - Group 6 Complete (wave 2)

**Model**: host default (tier standard, planner: "five parsers of one pattern, plus a per-stage city rule")
**Steps**: 6.1-6.8 done
**Standards Applied**: none (no project standards; muzyczny.js reader pattern)
**Tests**: `node --test test/gdansk-stages.test.js` — 6 passed, 0 failed; no network
**Files Modified**: src/sources/wybrzeze.js, src/sources/szekspirowski.js, src/sources/operaBaltycka.js, src/sources/filharmonia.js, src/sources/miniatura.js, test/gdansk-stages.test.js, test/fixtures/wybrzeze.html, test/fixtures/szekspirowski.html, test/fixtures/operaBaltycka.html, test/fixtures/filharmonia.html, test/fixtures/miniatura.html (admin-ajax fragment)
**Docs Changed**: none
**Standard Candidates**:
- When a reader splits markup on a class-name prefix, include the character that follows the class name (a space or closing quote) — why: a bare prefix also matches longer class names and the reader returns no events without error; where: every HTML reader in src/sources/ splitting on `<div class="…`; shown by: Miniatura `repertoire__day` vs `repertoire__dayname`.
**Notes**: all five readable live (Wybrzeże 91 events, 18 in Sopot at Scena Kameralna; Szekspirowski 39 via /kalendarium/, /repertuar/ is 404; Opera Bałtycka 36; Filharmonia 37, out-of-Gdańsk concerts dropped; Miniatura 99 via POST to admin-ajax.php). None deferred. Wybrzeże covers gdansk and sopot; its footer group is the Gdańsk group it is registered in.

## 2026-12-06T15:47:29Z - Group 7 Complete (wave 2)

**Model**: host default (tier standard, planner: "four new parsers following the shared pattern")
**Steps**: 7.1-7.7 done
**Standards Applied**: none (no project standards; muzyczny.js reader pattern)
**Tests**: `node --test test/gdansk-clubs.test.js` — 7 passed, 0 failed; no network
**Files Modified**: src/sources/zak.js, src/sources/nck.js, src/sources/b90.js, src/sources/staryManez.js, test/gdansk-clubs.test.js, test/fixtures/zak.html, test/fixtures/nck.html, test/fixtures/b90.html, test/fixtures/staryManez.html
**Docs Changed**: none
**Standard Candidates**:
- When a site prints dates without a year, the reader's `parse` takes "today" as an option instead of reading the clock — why: `inferYear` picks the year nearest today, so a saved page tested months later gives different dates; where: every reader for a site with "DD Mmm" or "DD.MM" dates; shown by: `zak.parse(html, { today })`.
**Notes**: all four readable live (Żak at klubzak.com.pl — zak.gda.pl no longer resolves — 389 day entries from 31 events; NCK at nck.org.pl, 21; B90, 12, no times and no ticket links on the list; Stary Maneż, 62, with cancelled flag). None deferred. Known miscategories from util.js `mapCategory` (Stary Maneż fair as "wystawa", Żak RAVE workshop as "koncert", many Maneż shows "inne").

## 2026-12-06T15:50:12Z - Group 4 Complete (wave 2)

**Model**: host default (tier standard, planner: "new parsers, the cinema needs a hidden JSON endpoint")
**Steps**: 4.1-4.7 done
**Standards Applied**: none (no project standards; muzyczny.js reader pattern, trojmiasto.js multi-day shape)
**Tests**: `node --test test/venues.test.js` — 6 passed, 0 failed; no network
**Files Modified**: src/sources/gcf.js, src/sources/muzeumGdyni.js, src/sources/muzeumEmigracji.js, src/sources/gdyniaArena.js, test/venues.test.js, test/fixtures/gcf.html (instead of planned gcf.json: no JSON endpoint), test/fixtures/muzeumGdyni.html, test/fixtures/muzeumGdyni-events.json (extra), test/fixtures/muzeumEmigracji.html, test/fixtures/gdyniaArena.html
**Docs Changed**: none
**Standard Candidates**:
- Readers without a date range write an ongoing item as one entry per day, from the later of start and today to the earlier of end and a fixed horizon, keeping startDate/endDate/multiDay — why: the aggregator keeps an event only when its `date` falls inside the requested range, so an exhibition dated by its past start day never shows; where: every reader with exhibitions, festivals or multi-day runs.
- Don't trust a time-zone suffix from a site's API until the event page confirms it — why: Muzeum Miasta Gdyni's API sends local time with a wrong `+00:00`, shifting events by 1-2 hours if converted; where: any reader taking ISO date-times from WordPress or custom JSON.
**Notes**: all four readable (gcf 60 screenings from HTML repertoire; muzeumGdyni events from /wp-json/custom/v1/events plus exhibitions HTML; muzeumEmigracji list + JSON-LD, only next ~12 items; Gdynia Arena now Polsat Plus Arena Gdynia, ticket links from up to 20 event pages, ~4.7 s live — may miss the 4-second first answer). None deferred.

## 2026-12-06T15:50:20Z - Group 8 Complete (wave 2)

**Model**: host default (tier standard, planner: "five new parsers following the shared pattern")
**Steps**: 8.1-8.8 done
**Standards Applied**: none (no project standards; muzyczny.js reader pattern)
**Tests**: `node --test test/sopot.test.js` — 6 passed, 0 failed; no network
**Files Modified**: src/sources/atelier.js, src/sources/pgs.js, src/sources/operaLesna.js, src/sources/muzeumSopotu.js, src/sources/dworekSierakowskich.js, test/sopot.test.js, test/fixtures/atelier.html, test/fixtures/pgs.json (instead of .html: WordPress REST), test/fixtures/operaLesna.html, test/fixtures/muzeumSopotu.html, test/fixtures/dworekSierakowskich.json (instead of .html: WordPress REST)
**Docs Changed**: none
**Standard Candidates**:
- A reader emits a multi-day event as one event per day, from the later of its start and today up to the earlier of its end and today + 60 days, each with startDate, endDate, multiDay and time null, and `parse` takes `today` as an argument — why: aggregate.js keeps an event only when `e.date` is in the chosen range, so an event dated on its opening day disappears; passing today keeps parse tests deterministic; where: every reader of a site with exhibitions or festivals.
**Notes**: all five readable (Atelier seasonal July-August, 0 from today on — will show "⚠ 0 wydarzeń" off-season; PGS via WP REST; Opera Leśna at operalesna.pl, seasonal; Muzeum Sopotu current month only; Dworek Sierakowskich via tps-dworek.pl WP posts — dworeksierakowskich.pl does not resolve). None deferred. `spanDays` and a Polish date parser are now copied across several readers (helpers allowed only in own files) — a candidate for src/util.js later.

## 2026-12-06T15:56:24Z - Group 5 Complete (wave 2)

**Model**: host default (tier standard, planner: "five parsers of one pattern, each needing a live probe")
**Steps**: 5.1-5.8 done
**Standards Applied**: none (no project standards; muzyczny.js reader pattern)
**Tests**: `node --test test/ticket-sites.test.js` — 8 passed, 0 failed; fetch stubbed, no network
**Files Modified**: src/sources/ebilet.js, src/sources/biletyna.js, src/sources/eventim.js, src/sources/kupbilecik.js, src/sources/alebilet.js, test/ticket-sites.test.js, test/fixtures/ebilet.json (instead of .html), test/fixtures/biletyna.json (instead of .html), test/fixtures/eventim.json, test/fixtures/kupbilecik.html, test/fixtures/alebilet.html
**Docs Changed**: none
**Standard Candidates**:
- A paged reader stops at its own fixed page limit even when the site says more pages exist — why: one town can have hundreds of events and the app runs on a free host; where: every reader in src/sources/ following pages or detail links; shown by: the fetchAll page-cap test.
- A site's "city" page can mean "within N km": ask for an exact city or a small radius, then remove duplicates — why: KupBilecik's Gdynia and Gdańsk pages show the same mixed 50 km list; where: any reader that queries by town.
**Notes**: all five readable live (ebilet 360 via JSON search API; biletyna 236 via /ajax/events with prices; eventim 97 via public JSON API; kupbilecik 188 via HTML search with 5 km radius; alebilet 126, a resale site). None deferred. Max 3 pages per town; fixed city IDs for Biletyna and KupBilecik. A 404 for one town is skipped; other HTTP errors fail the source. eBilet returns long-running events whose start has passed.

## 2026-12-06T15:56:29Z - Wave 3 Started: Groups 9, 10

## 2026-12-06T15:58:48Z - Group 9 Complete (wave 3)

**Model**: host default (tier light, planner: "adds entries to the source lists and loops over them")
**Steps**: 9.1-9.4 done
**Standards Applied**: none (no project standards; existing conventions, CRLF kept)
**Tests**: `node --test test/registration.test.js` — 3 passed, 0 failed; live `npm run check`: all 28 sources OK
**Files Modified**: src/aggregate.js, scripts/check-sources.js, test/registration.test.js
**Docs Changed**: none
**Standard Candidates**: none
**Notes**: 28 sources registered (gdynia 8, gdansk 9 with wybrzeze also covering Sopot, sopot 5, service 6). The meta.cities test is strict for Gdańsk/Sopot readers; Gdynia readers may rely on the default. Teatr Atelier reads the `repertuar-2026/` page, whose 58 events all lie before today (2026-07-02..2026-11-14): it contributes nothing now and the check still reports it OK.

## 2026-12-06T15:58:59Z - Group 10 Complete (wave 3)

**Model**: host default (tier standard, planner: "new module with time-zone conversion")
**Steps**: 10.1-10.5 done
**Standards Applied**: none (no project standards; existing conventions, CRLF kept in server.js)
**Tests**: `node --test test/ics.test.js` — 6 passed, 0 failed; test/server.test.js re-run, 2 passed
**Files Modified**: src/ics.js, server.js, test/ics.test.js
**Docs Changed**: none
**Standard Candidates**:
- Text written into an iCalendar file is escaped (backslash, `;`, `,`, newline) and folded at 75 bytes, not 75 characters — why: a fold inside a multi-byte Polish letter corrupts the line on import; where: any generated line-based format with a byte limit per line (ics, vCard, e-mail headers); shown by: the folding test with "Żółć gęślą jaźń".
**Notes**: `/api/ics` query: title and date required; time, endTime, endDate, venue, address, city, url optional (camelCase). 400 with `{error}` on bad input. No time gives an all-day entry; no endTime gives +2 h. Warsaw-to-UTC via Intl in two passes; file name is an ASCII slug of the title.

## 2026-12-06T15:59:02Z - Wave 4 Started: Groups 11, 12

## 2026-12-06T16:01:14Z - Group 12 Complete (wave 4)

**Model**: host default (tier light, planner: "configuration and documentation following known patterns")
**Steps**: 12.1-12.5 done
**Standards Applied**: none (no project standards; existing conventions)
**Tests**: `node --test test/deploy.test.js` — 2 passed, 0 failed
**Files Modified**: render.yaml, README.md, test/deploy.test.js
**Docs Changed**: none
**Standard Candidates**: none
**Notes**: render.yaml: one free Node web service, `node server.js`, health check `/`, NODE_VERSION 20. README rewritten in Polish: Render deployment (sleep after ~15 min, disk wiped on restart), npm test, Okolice, calendar, refresh limit, progressive loading, PL | EN, 28-source tables (none deferred; Atelier and Opera Leśna seasonal). server.js binds `process.env.PORT` (unchanged). README's page section was written from the spec while group 11 ran in parallel.

## 2026-12-06T16:06:01Z - Group 11 Complete (wave 4)

**Model**: host default (tier deep, planner: "polling with the stale-answer guard and scroll preservation")
**Steps**: 11.1-11.11 done
**Standards Applied**: none (no project standards; existing conventions, CRLF kept in style.css)
**Tests**: `node --test test/client.test.js test/i18n.test.js` — 7 passed, 0 failed; extra no-network stub-DOM smoke check of polling, scroll restore, loading bar, refresh states, EN switch
**Files Modified**: public/i18n.js, public/app.js, public/index.html, public/style.css, test/client.test.js, test/i18n.test.js
**Docs Changed**: none
**Standard Candidates**:
- A browser script that tests import keeps its testable functions free of DOM access, starts page wiring only when `typeof document !== 'undefined'`, and publishes the functions on one `globalThis` object — why: with `"type": "module"` Node imports public/*.js as ES modules, so top-level `document`/`localStorage` access throws before a test runs; where: every script in public/ a test imports; shown by: test/client.test.js importing public/app.js.
**Notes**: every visual-reference acceptance criterion reported met. Deviations: calendar button on every non-cancelled ongoing card (per acceptance text, mockup shows it on some); active language chip white with accent text because the header is accent-coloured; category label "Kino" kept (mockup shows "Film"). Testable helpers on `globalThis.kulturaApp`. Not yet seen in a real browser against the real server. Refresh lock compares the browser clock with server `nextAt`.

## 2026-12-06T16:06:05Z - Wave 5 Started: Group 13

## 2026-12-06T16:17:49Z - Group 13 Skipped (wave 5): stopped by the user, out of credits

**Skipped**: steps 13.0-13.4 marked `[~] SKIPPED` at the user request ("to oznacz"); no report, the gap tests were not reviewed or confirmed.
**Next**: run `npm test` and, if wanted, group 13 again when credits return; full suite and closing entry not done.

## 2026-12-06 - Group 13 Complete (wave 5) — correction

**Correction**: the "Group 13 Skipped" entry above is superseded. The group-13 implementer finished before it was stopped: report at implementation/group-reports/group-13.md, test/gaps.test.js added (7 tests).
**Full suite** (`npm test`, run in the main session): 79 tests, 78 pass, 0 fail, 1 todo (known limitation: titlesMatch misses duplicates whose ticket-site title adds a company name).
**Not done**: verification (reviews) and a browser check — resume the run to continue.
