# Work Log: Wersja Śląsk – przełącznik regionu

## 2026-12-07T19:17:01Z - Implementation Started

**Total Steps**: 26
**Task Groups**: 1 (Region registry and server), 2 (Date range picker and time order), 3 (Silesian sources), 4 (Region switch, theme and city filter)

## Standards Reading Log

No `.maister/docs/INDEX.md` in the project; the plan lists no standards for any group.

### Loaded Per Group

## 2026-12-07T19:17:08Z - Wave 1 Started: Groups 1, 2

## 2026-12-07T19:20:13Z - Group 2 Complete (wave 1)

**Model**: sonnet (tier standard, planner: "new UI component in one layer")
**Steps**: 2.1-2.6 complete
**Standards Applied**: none from plan or INDEX.md (no INDEX.md); project memory rule — English comments, PL/EN UI text
**Tests**: `node --test test/dates.test.js test/i18n.test.js test/client.test.js` — 25 passed, 0 failed (6 new in test/dates.test.js; i18n checks every `picker.*` key in PL and EN)
**Files Modified**: public/dates.js (new), test/dates.test.js (new), public/index.html, public/app.js, public/i18n.js, public/style.css, test/i18n.test.js
**Docs Changed**: none
**Standard Candidates**: A plain script that touches the DOM should reach `document` through an element it was given (`el.ownerDocument`), not the global. Why: client tests boot app.js in a vm with a stub DOM lacking `document.addEventListener`. Where: any `public/*.js` script loaded by `gaps.test.js`-style harnesses. Shown by: the gaps polling tests.
**Notes**: Reported PARTIAL only for an edit outside its file set: `test/gaps.test.js` (~line 182) boots the client with `['i18n.js', 'app.js']` and must add `dates.js`, else two polling tests fail ("Cannot read properties of undefined (reading 'createPicker')"). The implementer's edit there was refused by the permission classifier; left open for a person to decide. Not opened in a browser. Visual: "Zakres…" stays last chip of "Kiedy"; popover absolutely positioned under the row.

## 2026-12-07T19:23:34Z - Group 1 Complete (wave 1)

**Model**: opus (tier deep, planner: "cross-cutting change of the cache keys and every region constant")
**Steps**: 1.1-1.7 complete
**Standards Applied**: none from plan or INDEX.md (no INDEX.md); project memory rule — English comments and logs
**Tests**: `node --test test/region.test.js test/server.test.js test/aggregate.test.js test/registration.test.js test/ticket-sites.test.js test/trojmiasto.test.js` — 36 passed, 0 failed (9 new). Full suite: 104 passed, 2 failed (test/gaps.test.js polling, caused by Group 2's `DATES.createPicker` with the sandbox not loading dates.js), 1 todo
**Files Modified**: src/region.js, src/aggregate.js, server.js, src/sources/ebilet.js, src/sources/eventim.js, src/sources/alebilet.js, src/sources/biletyna.js, src/sources/kupbilecik.js, test/region.test.js, test/server.test.js, test/aggregate.test.js, test/registration.test.js, test/ticket-sites.test.js
**Docs Changed**: none
**Standard Candidates**: A cache shared by several scopes (regions, languages, users) keys every entry by its scope and clears only its own scope — why: an unscoped key served one region's events to the other, and a global clear on one region's refresh wiped the other's warm data; where: every store keyed by source id that more than one scope uses, such as the persisted source cache, a reader's own per-day keys and any future per-language cache; shown by: the Silesian refresh test, where Trójmiasto's entry had to survive
**Notes**: Chorzów Biletyna id 54 (looked up live); Mikołów has no KupBilecik id. Cache keys now `<region>:venue:<id>`; old unprefixed entries expire. Group 3 hook: add the venue group before `service` in `REGION_GROUPS.slask`; venues set `meta.cities` (default `['katowice']`). Open: ticket readers' `meta.url` still links Gdynia pages, so the Silesian footer would point at Gdynia listings; `scripts/check-sources.js` covers only Trójmiasto (Group 3 step 3.5).

## 2026-12-07T19:23:39Z - Wave 2 Started: Group 3

## 2026-12-07T19:30:15Z - Group 3 Complete (wave 2)

**Model**: sonnet (tier standard, planner: "new readers copying the venue reader pattern")
**Steps**: 3.1-3.6 complete
**Standards Applied**: none from plan or INDEX.md (no INDEX.md); project memory rule — English comments, logs and errors
**Tests**: `node --test test/silesia.test.js test/registration.test.js test/aggregate.test.js test/server.test.js` — 26 passed, 0 failed (7 new in test/silesia.test.js). Full suite 111 of 114 pass; the 2 failures are the known test/gaps.test.js polling tests. `npm run check`: NOSPR 78, Teatr Śląski 239, Spodek 44, Opera Śląska 29, Teatr Rozrywki 58, Ultramaryna 118 events; the ticket sites read Silesian towns; Trójmiasto sources still OK
**Files Modified**: src/sources/{nospr,teatrSlaski,spodek,operaSlaska,teatrRozrywki,ultramaryna}.js (new), test/silesia.test.js (new), test/fixtures/{nospr,teatrSlaski,spodek,operaSlaska,teatrRozrywki}.html and ultramaryna.json (new), src/aggregate.js, test/registration.test.js, scripts/check-sources.js
**Docs Changed**: none
**Standard Candidates**:
- A reader of a site that lists many months in one page, or keeps past days, can leave range filtering to the aggregator (`inRange` trims it). Where: any new venue reader. Shown by: `npm run check` date ranges (Teatr Śląski serves the whole season).
- Multi-day events are emitted as one event per day, capped at 31 days and starting at max(start, today); the date filter works on `date`. Where: any reader of date ranges (Spodek, ultramaryna). Shown by: their tests.
**Notes**: Spodek opens at most 25 event pages (5 at a time) for hours; 19 of 44 got an hour live. Opera Śląska guest performances keep their own town. Ultramaryna is last in `service`, so a ticket-site card wins a duplicate. Katowice first wait covers NOSPR, Teatr Śląski, Spodek. Venues carry `group: 'slask'` for the footer.

## 2026-12-07T19:39:00Z - Wave 3 Started: Group 4

## 2026-12-07T19:42:58Z - Group 4 Complete (wave 3)

**Model**: sonnet (tier standard, planner: "front-end behaviour in one layer")
**Steps**: 4.1-4.7 complete, plus the operator's two additions (test/gaps.test.js loads dates.js; footer ticket-site links follow the region)
**Standards Applied**: none from plan or INDEX.md (no INDEX.md); project memory rule — English comments, PL/EN UI text via i18n
**Tests**: `npm test` — 124 tests, 123 passed, 0 failed, 1 todo (pre-existing). Feature files (client, gaps, i18n, ticket-sites): 42 pass; the 2 gaps.test.js polling tests pass again
**Files Modified**: public/index.html, public/app.js, public/i18n.js, public/style.css, src/sources/{ebilet,eventim,biletyna,kupbilecik,alebilet}.js (`meta.urls.slask`), src/aggregate.js (one line outside the file list: `url: source.meta.urls?.[region] ?? source.meta.url` in `registerSources`), test/client.test.js, test/gaps.test.js, test/ticket-sites.test.js
**Docs Changed**: none
**Standard Candidates**: A client that keeps a stored-preferences object must read it through one validating function that also moves older formats, and tests must feed it old and garbage shapes. Why: a format change (top-level cities to per-region) otherwise throws or silently loses the user's choices. Where: any browser code that reads localStorage. Shown by: the `readPrefs` tests.
**Notes**: Phone layout follows the mockup's CSS: the city select wraps below the search box inside the same row (not literally "one row"); not checked in a browser. Alebilet `/katowice` unverified (site answers 403 to curl), follows the `/gdynia` pattern; Eventim Katowice id 373. The client keeps its own REGIONS table (cities, Okolice) that must stay in step with src/region.js. Late answers of the other region are dropped; answers without `region` are accepted.

## 2026-12-07T19:44:39Z - Implementation Complete

**Total Steps**: 26 of 26 complete; 4 of 4 groups
**Standards**: none from plan or INDEX.md (the project has no INDEX.md); project memory rule applied by every group — English comments, logs and errors, UI text PL/EN
**Test Suite**: `npm test` — 124 tests, 123 passed, 0 failed, 1 todo (pre-existing todo at test/gaps.test.js:90, todo at HEAD). `npm run check`: 33 sources with events (22 Trójmiasto, 11 Silesia). Results: implementation/test-suite-results.md
**Docs Changed**: none by the groups (the .maister/docs/design-context changes in the working tree predate this node)
**Models**: deep 1, standard 3, escalations 0
**Operator decisions (wave 3)**: test/gaps.test.js and the five ticket readers added to Group 4's files; both carried out

### Known open problems
- Phone layout (public/style.css, slask-strona-glowna-telefon.html): the city select wraps below the search box inside the search row, as the mockup's CSS does, not literally one row; not checked in a browser.
- Silesia theme and the whole UI not checked in a real browser (no group ran one).
- Alebilet Silesia footer link https://www.alebilet.pl/katowice unverified (site answers 403 to curl); follows the /gdynia pattern.
- src/aggregate.js changed by Group 4 outside its declared files (one line: region-specific source url in registerSources).
- public/app.js keeps its own REGIONS table (cities, Okolice) that must stay in step with src/region.js.
- `npm run check` depends on live sites; Spodek hours come from at most 25 event pages (19 of 44 had an hour).
- test/gaps.test.js:90 todo (duplicate card for theatre name before/after title) still open, pre-existing.

- Verification fix (cycle 1, #1): Spodek pageTime now reads the hour only from the organiser block, skips ticket-sale and broadcast hours, and leaves the time null when unsure; test added in test/silesia.test.js.
- Standard candidate: when reading an event hour from free page text, ignore hours next to ticket-sale or broadcast wording (sprzedaż, bilety, transmisja) and leave the time empty rather than guess. caught by: code risk review
