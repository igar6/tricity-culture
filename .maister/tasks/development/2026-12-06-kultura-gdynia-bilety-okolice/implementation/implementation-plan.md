# Implementation Plan: Kultura Trójmiasto – Gdynia, Gdańsk and Sopot places, ticket sites, Okolice and going online

## TL;DR
Thirteen groups in five waves: first the test setup and server fixes, then the server logic and all new readers (Gdynia, Gdańsk, Sopot, ticket sites) side by side.
Then sources are registered and the calendar file added, then the page (now with a PL | EN switch) and the Render setup together, and a final test review.
Readers never touch shared files, so they can be built in parallel.

## Key Decisions
- Readers are written in their own groups and registered later in one small group — keeps the shared aggregation file out of the parallel wave.
- The region lists and the test command come first — every reader, the filter and the merge depend on them.
- Gdańsk readers are split into theatres/music and clubs/culture centres, and Sopot gets its own group — nine readers in one group would be the slowest of the wave.
- A shared reader-test helper comes in the first group — all twenty-three new readers test against it.
- The calendar route waits for the server logic group — both edit the server file.
- The whole page is one group — every page change edits the same client script.
- The English switch goes into the page group as two more steps, not a group of its own — it rewrites the same client script and page markup, so a separate group would collide in the same wave.

## Open Questions / Risks
- A ticket site or the cinema may turn out unreadable when probed, leaving that source empty for visitors → the reader ships returning nothing and the README lists it as deferred.
- The page group grows to eleven steps with the language switch, so it is the longest of the fourth wave and English texts could be missed → the dictionary keeps the same keys in both languages, checked by a test, and missing keys fall back to Polish.
- Seven groups in the second wave run at once; a reader group that also needs a shared helper could collide with the server group → readers may only add helpers inside their own files or the region module created in group 1.

## Overview
Total Steps: 88
Task Groups: 13
Expected Tests: 50-90 (2-8 per group, up to 10 in the review)

## Implementation Steps

### Task Group 1: Test harness, region module and server hardening
**Dependencies:** None
**Files to Modify:** package.json, server.js, src/region.js, src/aggregate.js, src/sources/trojmiasto.js, test/helpers/readers.js, test/region.test.js, test/server.test.js, test/trojmiasto.test.js, test/fixtures/trojmiasto-day.html
**Tier:** standard — new pure module plus small server fixes
**Serves:** 3, 11, 12, 14
**Estimated Steps:** 8

- [x] 1.0 Complete test harness, region module and server hardening
  - [x] 1.1 Write 2-8 focused tests: region normaliser and in-region check (Gdynia, "GDANSK", Pruszcz Gdański, Kartuzy rejected); static file served as binary with image type; `cities=constructor` rejected; trojmiasto.pl partial results kept when one job fails (stubbed fetch)
  - [x] 1.2 Add `"test": "node --test"` to package.json; confirm discovery picks up only `test/*.test.js` (if files under `.maister` are picked up, list the test directory explicitly); fixtures must not be `.js`
  - [x] 1.3 Create `src/region.js`: Trójmiasto towns with keys, six Okolice towns, `canonicalCity(raw)`, `inRegion(city)`, `isNearby(city)`; make trojmiasto.js take its town list and `CITY_SLUGS` keys from it
  - [x] 1.4 server.js: `Object.hasOwn` for cities; read static files as buffers; extend MIME table (png, jpg, jpeg, gif, webp, ico, svg, json, webmanifest); `public/` resolved from `import.meta.url`; export the request handler and listen only when run directly
  - [x] 1.5 aggregate.js: cache file resolved from `import.meta.url`
  - [x] 1.6 trojmiasto.js `fetchRange`: each day/city job isolated; failures logged, not cached; throw only when all jobs fail; save one day page as fixture
  - [x] 1.7 Create `test/helpers/readers.js`: load a fixture by name; check the normalised event shape (date format, time or null, title, url, city as given); no test cases of its own
  - [x] 1.8 Ensure the tests from 1.1 pass (run only them)

**Acceptance Criteria:**
- The 2-8 tests pass and `npm test` runs them
- The server starts from any working directory and serves `public/` correctly
- One failed trojmiasto.pl day no longer empties the source

### Task Group 2: Aggregation core – filtering, merge, status, refresh, progressive loading
**Dependencies:** 1
**Files to Modify:** src/aggregate.js, server.js, test/aggregate.test.js
**Tier:** deep — in-flight job sharing, time budget and throttle are concurrency-sensitive
**Serves:** 3, 4, 7, 9, 10, 19
**Estimated Steps:** 8

- [x] 2.0 Complete aggregation core
  - [x] 2.1 Write 2-8 focused tests with stub sources: region filter (Okolice on/off, outside town dropped, `nearby` flag); merge priority place > ticket > trojmiasto.pl keeps place title and first ticket link; zero-event source reports `ok:true,count:0`; second refresh within 5 min does not clear cache; slow stub source returns as `pending` with `complete:false`, then settles; a Gdynia-only request never calls a Gdańsk or Sopot stub; the first answer waits for Gdynia places only
  - [x] 2.2 Split sources into groups gdynia, gdansk, sopot and service (trojmiasto.pl first); expose a registered-source list with `group`; place readers start only when one of their `meta.cities` (default `['gdynia']`) is chosen, and unchosen place sources are left out of the answer; source tables accept injection for tests
  - [x] 2.3 Replace the "venues only with Gdynia" rule with per-event filtering via `src/region.js`; accept `okolice`; set `nearby: true` on Okolice events
  - [x] 2.4 Merge: rank place 0, ticket site 1, trojmiasto.pl 2 before grouping; keep links of all sources
  - [x] 2.5 Progressive loading: one in-flight promise per source and request key; Gdynia places start first; the first answer waits for the Gdynia places (or all jobs when Gdynia is not chosen) or 4 s; return `pending`, `complete`, per-source `pending`
  - [x] 2.6 Refresh throttle: last accepted refresh time; 5-minute window; response `refresh: { lastAt, nextAt }` and `dataAt` (oldest data time among shown sources)
  - [x] 2.7 server.js: pass `okolice=1`; include the new fields in the `/api/events` answer
  - [x] 2.8 Ensure the tests from 2.1 pass (run only them)

**Acceptance Criteria:**
- The 2-8 tests pass
- `/api/events` returns `pending`, `complete`, `refresh`, `dataAt` and grouped source status
- No event outside the chosen cities (plus Okolice when on) is returned

### Task Group 3: Ticket links for Teatr Gdynia Główna and GCK
**Dependencies:** 1
**Files to Modify:** src/sources/gdyniaGlowna.js, src/sources/gck.js, test/existing-readers.test.js, test/fixtures/gdyniaGlowna.html, test/fixtures/gck.html
**Tier:** light — copies the ticket-link extraction of the Teatr Muzyczny reader
**Serves:** 6
**Estimated Steps:** 5

- [x] 3.0 Complete ticket links for existing readers
  - [x] 3.1 Probe both live sites, save their listing pages as fixtures, note where ticket links appear
  - [x] 3.2 Write 2-8 focused tests: parsed events keep current fields; events with a link get `ticketUrl`; events without one keep `null`
  - [x] 3.3 Extract the ticket link in `gdyniaGlowna.js` (reuse: `muzyczny.js` pattern)
  - [x] 3.4 Extract the ticket link in `gck.js`
  - [x] 3.5 Ensure the tests from 3.2 pass (run only them)

**Acceptance Criteria:**
- The 2-8 tests pass
- Cards from both theatres get a Bilety link where the site gives one

### Task Group 4: Four new Gdynia place readers
**Dependencies:** 1
**Files to Modify:** src/sources/gcf.js, src/sources/muzeumGdyni.js, src/sources/muzeumEmigracji.js, src/sources/gdyniaArena.js, test/venues.test.js, test/fixtures/gcf.json, test/fixtures/muzeumGdyni.html, test/fixtures/muzeumEmigracji.html, test/fixtures/gdyniaArena.html
**Tier:** standard — new parsers, the cinema needs a hidden JSON endpoint
**Serves:** 1, 16
**Estimated Steps:** 7

- [x] 4.0 Complete new Gdynia place readers
  - [x] 4.1 Probe each live site for JSON-LD or an internal JSON endpoint (cinema programme especially); save responses as fixtures (fixture extension matches content)
  - [x] 4.2 Write 2-8 focused tests: each parser returns events with date, time or ongoing range, venue, city Gdynia, category (film, wystawa, koncert/sport), url; an unreadable site's reader returns an empty list
  - [x] 4.3 `gcf.js` (Gdyńskie Centrum Filmowe): screenings from the JSON endpoint, category film
  - [x] 4.4 `muzeumGdyni.js`: events and exhibitions; exhibitions as multi-day with `startDate`/`endDate`
  - [x] 4.5 `muzeumEmigracji.js`: same shape as 4.4
  - [x] 4.6 `gdyniaArena.js`: concerts and sports with ticket links; any site found unreadable returns `[]` with a comment naming why
  - [x] 4.7 Ensure the tests from 4.2 pass (run only them)

**Acceptance Criteria:**
- The 2-8 tests pass with no network
- Each reader follows `meta`/`parse`/`fetchAll`; probe result per site recorded in the group report (readable or deferred)

### Task Group 5: Five ticket-site readers
**Dependencies:** 1
**Files to Modify:** src/sources/ebilet.js, src/sources/biletyna.js, src/sources/eventim.js, src/sources/kupbilecik.js, src/sources/alebilet.js, test/ticket-sites.test.js, test/fixtures/ebilet.html, test/fixtures/biletyna.html, test/fixtures/eventim.json, test/fixtures/kupbilecik.html, test/fixtures/alebilet.html
**Tier:** standard — five parsers of one pattern, each needing a live probe
**Serves:** 2, 16
**Estimated Steps:** 8

- [x] 5.0 Complete ticket-site readers
  - [x] 5.1 Probe each live site for region or town listings with JSON-LD or a JSON endpoint; save fixtures; note blocking (403, bot challenge)
  - [x] 5.2 Write 2-8 focused tests: each parser yields title, date, time, venue, canonical `city` via `src/region.js`, `ticketUrl`, price where given; outside-region events still parsed (dropped later by group 2); a blocked site's reader returns `[]`
  - [x] 5.3 `ebilet.js`
  - [x] 5.4 `biletyna.js`
  - [x] 5.5 `eventim.js`
  - [x] 5.6 `kupbilecik.js`
  - [x] 5.7 `alebilet.js`; every reader caps its page count and reads only region towns
  - [x] 5.8 Ensure the tests from 5.2 pass (run only them)

**Acceptance Criteria:**
- The 2-8 tests pass with no network
- Every event carries a canonical city; readable/deferred status per site in the group report

### Task Group 6: Gdańsk theatre and music readers
**Dependencies:** 1
**Files to Modify:** src/sources/wybrzeze.js, src/sources/szekspirowski.js, src/sources/operaBaltycka.js, src/sources/filharmonia.js, src/sources/miniatura.js, test/gdansk-stages.test.js, test/fixtures/wybrzeze.html, test/fixtures/szekspirowski.html, test/fixtures/operaBaltycka.html, test/fixtures/filharmonia.html, test/fixtures/miniatura.html
**Tier:** standard — five parsers of one pattern, plus a per-stage city rule
**Serves:** 17, 18, 16
**Estimated Steps:** 8

- [x] 6.0 Complete Gdańsk theatre and music readers
  - [x] 6.1 Probe each live site for its repertoire (HTML, JSON-LD or internal JSON); save fixtures; note blocking
  - [x] 6.2 Write 2-8 focused tests with the shared reader helper: each parser yields events with date, time, venue, stage, category, url, ticketUrl where given, city Gdańsk; Teatr Wybrzeże's Scena Kameralna events carry city Sopot; an unreadable site's reader returns `[]`
  - [x] 6.3 `wybrzeze.js` (Teatr Wybrzeże): `meta.cities = ['gdansk', 'sopot']`; city per stage
  - [x] 6.4 `szekspirowski.js` (Gdański Teatr Szekspirowski)
  - [x] 6.5 `operaBaltycka.js` (Opera Bałtycka)
  - [x] 6.6 `filharmonia.js` (Polska Filharmonia Bałtycka)
  - [x] 6.7 `miniatura.js` (Teatr Miniatura, children's theatre: `kids` true); every Gdańsk reader sets `meta.cities = ['gdansk']` except Wybrzeże
  - [x] 6.8 Ensure the tests from 6.2 pass (run only them)

**Acceptance Criteria:**
- The 2-8 tests pass with no network
- Readable/deferred status per site in the group report

### Task Group 7: Gdańsk club and culture-centre readers
**Dependencies:** 1
**Files to Modify:** src/sources/zak.js, src/sources/nck.js, src/sources/b90.js, src/sources/staryManez.js, test/gdansk-clubs.test.js, test/fixtures/zak.html, test/fixtures/nck.html, test/fixtures/b90.html, test/fixtures/staryManez.html
**Tier:** standard — four new parsers following the shared pattern
**Serves:** 17, 16
**Estimated Steps:** 7

- [x] 7.0 Complete Gdańsk club and culture-centre readers
  - [x] 7.1 Probe each live site; save fixtures; note blocking
  - [x] 7.2 Write 2-8 focused tests with the shared reader helper: events with date, time, venue, category (koncert, spotkanie, film…), url, ticketUrl where given, city Gdańsk; an unreadable site's reader returns `[]`
  - [x] 7.3 `zak.js` (Klub Żak)
  - [x] 7.4 `nck.js` (Nadbałtyckie Centrum Kultury)
  - [x] 7.5 `b90.js` (B90)
  - [x] 7.6 `staryManez.js` (Stary Maneż); each with `meta.cities = ['gdansk']`
  - [x] 7.7 Ensure the tests from 7.2 pass (run only them)

**Acceptance Criteria:**
- The 2-8 tests pass with no network
- Readable/deferred status per site in the group report

### Task Group 8: Sopot place readers
**Dependencies:** 1
**Files to Modify:** src/sources/atelier.js, src/sources/pgs.js, src/sources/operaLesna.js, src/sources/muzeumSopotu.js, src/sources/dworekSierakowskich.js, test/sopot.test.js, test/fixtures/atelier.html, test/fixtures/pgs.html, test/fixtures/operaLesna.html, test/fixtures/muzeumSopotu.html, test/fixtures/dworekSierakowskich.html
**Tier:** standard — five new parsers following the shared pattern
**Serves:** 18, 16
**Estimated Steps:** 8

- [x] 8.0 Complete Sopot place readers
  - [x] 8.1 Probe each live site; save fixtures; note blocking
  - [x] 8.2 Write 2-8 focused tests with the shared reader helper: events with date, time or exhibition range, venue, category, url, city Sopot; an unreadable site's reader returns `[]`
  - [x] 8.3 `atelier.js` (Teatr Atelier)
  - [x] 8.4 `pgs.js` (Państwowa Galeria Sztuki; exhibitions as multi-day)
  - [x] 8.5 `operaLesna.js` (Opera Leśna; seasonal, an empty off-season list is valid)
  - [x] 8.6 `muzeumSopotu.js` (Muzeum Sopotu)
  - [x] 8.7 `dworekSierakowskich.js` (Dworek Sierakowskich); each with `meta.cities = ['sopot']`
  - [x] 8.8 Ensure the tests from 8.2 pass (run only them)

**Acceptance Criteria:**
- The 2-8 tests pass with no network
- Readable/deferred status per site in the group report

### Task Group 9: Source registration and live check
**Dependencies:** 2, 4, 5, 6, 7, 8
**Files to Modify:** src/aggregate.js, scripts/check-sources.js, test/registration.test.js
**Tier:** light — adds entries to the source lists and loops over them
**Serves:** 1, 2, 7, 15, 17, 18
**Estimated Steps:** 4

- [x] 9.0 Complete registration
  - [x] 9.1 Write 2-4 focused tests: 28 registered sources with unique ids; 8 in group gdynia, 9 in gdansk, 5 in sopot, 6 in service; every place reader has `meta.cities`; every module exports `meta`, `parse`, `fetchAll`
  - [x] 9.2 Register the four Gdynia, nine Gdańsk and five Sopot place readers in their groups and the five ticket readers in the services group
  - [x] 9.3 check-sources.js iterates the registered list (trojmiasto.pl via `fetchRange` for today/Gdynia, others via `fetchAll`)
  - [x] 9.4 Ensure the tests from 9.1 pass (run only them)

**Acceptance Criteria:**
- The tests pass; `npm run check` names all 28 sources

### Task Group 10: Calendar file
**Dependencies:** 2
**Files to Modify:** src/ics.js, server.js, test/ics.test.js
**Tier:** standard — new module with time-zone conversion
**Serves:** 8
**Estimated Steps:** 5

- [x] 10.0 Complete calendar export
  - [x] 10.1 Write 2-8 focused tests: winter and summer times convert to the right UTC; no end time gives +2 h; no time gives an all-day entry; commas, semicolons and newlines escaped and long lines folded with CRLF; `/api/ics` returns `text/calendar` attachment and 400 without title or date
  - [x] 10.2 `src/ics.js`: `toIcs(event)` per spec (UID from url, date, time; LOCATION from venue, address, city; URL and DESCRIPTION with the link)
  - [x] 10.3 Europe/Warsaw to UTC conversion with `Intl` (no libraries)
  - [x] 10.4 server.js: `GET /api/ics` reading title, date, time, endTime, venue, address, city, url, endDate
  - [x] 10.5 Ensure the tests from 10.1 pass (run only them)

**Acceptance Criteria:**
- The tests pass; the file imports with the correct local time

### Task Group 11: Page – Okolice, calendar button, footer, refresh, progressive loading and PL | EN switch
**Dependencies:** 2, 9, 10
**Files to Modify:** public/index.html, public/app.js, public/style.css, public/i18n.js, test/client.test.js, test/i18n.test.js
**Tier:** deep — polling with the stale-answer guard and scroll preservation
**Serves:** 5, 7, 8, 9, 10, 17, 18, 20
**Visual References:**
- mockup: analysis/design-context/mockups/strona-glowna.html
  element: screen:strona-glowna
  locator: header and controls lines 145-151, results 152-164, footer 168-171
  acceptance: "Gdzie" row reads Gdynia, Sopot, Gdańsk, separator, "+ Okolice"; Okolice-on state shows nearby cards; empty text "Nic nie pasuje do filtrów. Spróbuj poszerzyć porę dnia, dodać miasto, włączyć „Okolice” albo wyczyścić kategorie."; footer two groups and "Dane z HH:MM"
- mockup: analysis/design-context/mockups/strona-glowna.html
  element: component:chip-okolice
  locator: line 148 (off) and line 160 (on); CSS lines 86-88
  acceptance: dashed muted border when off, solid accent when on; title lists the six towns; off by default; saved in `kultura-prefs`
- mockup: analysis/design-context/mockups/strona-glowna.html
  element: component:tag-okolice
  locator: nearby card line 161
  acceptance: warm `tag kid` with text "okolice" after the category tag, before source tags; only on `nearby` events
- mockup: analysis/design-context/mockups/strona-glowna-telefon.html
  element: screen:strona-glowna-telefon
  locator: whole file, phone media rules in the stylesheet block lines 62-144
  acceptance: at 640 px or less the chips wrap, the side column moves under the text, the refresh box aligns left
- mockup: analysis/design-context/mockups/wczytywanie-po-wybudzeniu.html
  element: screen:wczytywanie-po-wybudzeniu
  locator: partial bar line 154, results 155, complete and error states 156-160, footer 161
  acceptance: day counts read "N wydarzeń (na razie)" while pending; pending sources show "…" in the footer; refresh disabled with "Trwa wczytywanie…"; on completion the bar disappears and the list fills without scrolling; fetch error shows "Nie udało się pobrać danych: …"
- mockup: analysis/design-context/mockups/wczytywanie-po-wybudzeniu.html
  element: component:partial-loading-bar
  locator: line 154; CSS `.partial` in the stylesheet block
  acceptance: soft accent bar with spinner, text "Wczytuję dalej…" followed by the pending source names separated by commas in muted colour; hidden when `complete`
- mockup: analysis/design-context/mockups/wczytywanie-po-wybudzeniu-telefon.html
  element: screen:wczytywanie-po-wybudzeniu-telefon
  locator: whole file
  acceptance: same states as the desktop loading screen at phone width; bar wraps under 640 px
- mockup: analysis/design-context/mockups/karta-wydarzenia.html
  element: screen:karta-wydarzenia
  locator: card states lines 147-164
  acceptance: merged card lists every source tag; side column order price, Bilety, calendar; card without ticket shows only the calendar button; cancelled card shows neither; ongoing fold cards keep both buttons
- mockup: analysis/design-context/mockups/karta-wydarzenia.html
  element: component:btn-calendar
  locator: `.cal` link in line 147; CSS `.cal`
  acceptance: outlined button "📅 Do kalendarza", title "Pobierz plik .ics do kalendarza w telefonie", link to `/api/ics` with the event's fields; absent on cancelled events
- mockup: analysis/design-context/mockups/stopka-ze-statusem-zrodel.html
  element: screen:stopka-ze-statusem-zrodel
  locator: lines 146-157 (three footer states)
  acceptance: groups in the order "Miejsca w Gdyni:", "Miejsca w Gdańsku:", "Miejsca w Sopocie:", "Serwisy:" (the Gdańsk and Sopot groups copy the Gdynia group's markup and show only when their sources are in the answer), each on its own line, sources separated by " · "; footer empty before first load
- mockup: analysis/design-context/mockups/stopka-ze-statusem-zrodel.html
  element: component:source-warning
  locator: line 148, Gdynia Arena entry
  acceptance: warm "⚠ 0 wydarzeń" with title "Strona odpowiedziała, ale nie znaleziono żadnych wydarzeń" when `ok` and `count` 0; "✗ błąd" with the error as title; "✓" otherwise
- mockup: analysis/design-context/mockups/stopka-ze-statusem-zrodel.html
  element: component:refresh-throttled
  locator: lines 152-155
  acceptance: button disabled until `refresh.nextAt`, text under it "Odświeżono przed chwilą · ponownie za N min" (N rounded up); otherwise "Dane z HH:MM" from `dataAt`
- Not in mockups v001: the "PL | EN" language switch (requirement 20) — small, right-aligned in the header, existing chip style, active language marked like an active chip; every Polish text in the mockups above is its PL value
**Estimated Steps:** 11

- [x] 11.0 Complete the page
  - [x] 11.1 Write 2-8 focused tests on pure client helpers moved to a testable form (e.g. functions exported when `module` exists or a small shared helper loaded by both): calendar link building, footer status text for ✓/⚠/✗/…, refresh label from `lastAt`/`nextAt`, Okolice filtering in `matches`; from `public/i18n.js` (loaded in the test by a side-effect import): `pl` and `en` have the same keys, `t` fills `{name}` placeholders and falls back to Polish for a missing key, `plural` gives 1 wydarzenie / 2 wydarzenia / 5 wydarzeń / 22 wydarzenia and 1 event / 5 events
  - [x] 11.2 index.html: separator and "+ Okolice" chip in `#cities`; refresh box with status line in the footer
  - [x] 11.3 style.css: add `.sep`, `.okolice`, `.cal`, `.partial`, `.foot .warn`, `.foot .grp`, `.refresh-box`, `.ghost[disabled]` from the mockup stylesheet (reuse existing chips, tags, `.buy`)
  - [x] 11.4 app.js state and prefs: `okolice` (default off) saved with cities and categories; chip toggles and reloads; sends `okolice=1`; `matches` rejects `nearby` events when off
  - [x] 11.5 Card: okolice tag; calendar link after Bilety, absent when cancelled
  - [x] 11.6 Progressive loading: while `complete` is false poll every 2 s (stop after 90 s), guard with `reqId`, re-render without scrolling; partial bar and "(na razie)" counts
  - [x] 11.7 Footer: up to four groups (Gdynia, Gdańsk, Sopot places, Serwisy) with ✓ / ⚠ 0 wydarzeń / ✗ błąd / …
  - [x] 11.8 Refresh: disabled while loading or until `nextAt`, labels per mockup, timer re-enables it
  - [x] 11.9 `public/i18n.js`: a plain script (no import/export) putting one object on `globalThis` with the `pl` and `en` dictionaries, `t(lang, key, params)`, `plural(lang, n, forms)` via `Intl.PluralRules` and `locale(lang)` ('pl-PL' / 'en-GB'); every interface text of steps 11.2-11.8 and the existing page (labels, chips, category labels, toggles, search placeholder, summary and counts, day headings, "(na razie)", loading bar, empty and error states, footer groups and status words, refresh labels, Bilety and calendar buttons and titles, Okolice chip, title and tag, "Trwające…" fold) gets a key
  - [x] 11.10 Language switch: "PL | EN" in the header of `index.html`, `data-i18n` / `data-i18n-attr` keys on static texts, `i18n.js` loaded before `app.js`; in `app.js` `lang` in state and `kultura-prefs` (default 'pl'), one apply function for static texts, built texts through `t`/`plural`, dates through `Intl` with `locale(lang)`, `document.documentElement.lang` updated, switching re-renders the loaded data without a new request; event titles, venues, descriptions, source names and server errors left as received; small switch style in `style.css`
  - [x] 11.11 Ensure the tests from 11.1 pass (run only them)

**Acceptance Criteria:**
- The 2-8 tests pass
- Implementation matches each `acceptance` criterion declared above
- The page works at phone width
- With EN chosen no Polish interface text remains (source content excepted), the choice survives a reload and `<html lang>` follows it; Polish stays the default

### Task Group 12: Render setup and README
**Dependencies:** 1, 9, 10
**Files to Modify:** render.yaml, README.md, test/deploy.test.js
**Tier:** light — configuration and documentation following known patterns
**Serves:** 13, 16
**Estimated Steps:** 5

- [x] 12.0 Complete deployment setup
  - [x] 12.1 Write 2 focused tests: `render.yaml` names a free web service starting `node server.js`; `package.json` has no dependencies and engines node >=20
  - [x] 12.2 `render.yaml`: one free web service, Node runtime, start `node server.js`, health check `/`, `NODE_VERSION` 20
  - [x] 12.3 README: public hosting on Render (steps, sleeping after quiet spells, disk wiped on restart), `npm test`, Okolice, calendar, refresh limit, progressive loading; source table with all 28 sources grouped by city and which are deferred (from the reports of groups 4 to 8); update "Pomysły na dalej"
  - [x] 12.4 Verify the server binds the `PORT` from the environment
  - [x] 12.5 Ensure the tests from 12.1 pass (run only them)

**Acceptance Criteria:**
- The tests pass; the README matches the delivered sources and commands

### Task Group 13: Test Review & Gap Analysis
**Dependencies:** 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12
**Files to Modify:** test/*.test.js, test/fixtures/*
**Tier:** standard — judging gaps across all layers
**Serves:** None
**Estimated Steps:** 4

- [x] 13.0 Review and fill critical gaps
  - [x] 13.1 Review tests from previous groups
  - [x] 13.2 Analyze gaps for this feature only (merge of real ticket-site duplicate titles, poll ending, Okolice with no Trójmiasto city chosen, Teatr Wybrzeże with only Sopot chosen)
  - [x] 13.3 Write up to 10 additional strategic tests
  - [x] 13.4 Run `npm test` for the feature tests

**Acceptance Criteria:**
- All feature tests pass with no network access
- No more than 10 additional tests added

## Execution Order

1. Group 1: Test harness, region module and server hardening (8 steps) — wave 1
2. Group 2: Aggregation core (8 steps, depends on 1) — wave 2
3. Group 3: Ticket links for existing readers (5 steps, depends on 1) — wave 2
4. Group 4: Four new Gdynia place readers (7 steps, depends on 1) — wave 2
5. Group 5: Five ticket-site readers (8 steps, depends on 1) — wave 2
6. Group 6: Gdańsk theatre and music readers (8 steps, depends on 1) — wave 2
7. Group 7: Gdańsk club and culture-centre readers (7 steps, depends on 1) — wave 2
8. Group 8: Sopot place readers (8 steps, depends on 1) — wave 2
9. Group 9: Source registration and live check (4 steps, depends on 2, 4, 5, 6, 7, 8) — wave 3
10. Group 10: Calendar file (5 steps, depends on 2) — wave 3
11. Group 11: Page, with the PL | EN switch (11 steps, depends on 2, 9, 10) — wave 4
12. Group 12: Render setup and README (5 steps, depends on 1, 9, 10) — wave 4
13. Group 13: Test Review & Gap Analysis (4 steps, depends on 1-12) — wave 5

## Standards Compliance

No dev-flow-lite standards found.
- Group 1 (Test harness, region module and server hardening): none matched
- Group 2 (Aggregation core): none matched
- Group 3 (Ticket links): none matched
- Group 4 (Gdynia place readers): none matched
- Group 5 (Ticket-site readers): none matched
- Group 6 (Gdańsk theatre and music readers): none matched
- Group 7 (Gdańsk club and culture-centre readers): none matched
- Group 8 (Sopot place readers): none matched
- Group 9 (Registration): none matched
- Group 10 (Calendar file): none matched
- Group 11 (Page): none matched
- Group 12 (Render and README): none matched
- Group 13 (Test review): none matched

## Notes

- Test-Driven: Each group starts with 2-8 tests
- Run Incrementally: Only new tests after each group
- Mark Progress: Check off steps as completed
- Reuse First: Prioritize existing components from spec
- No network in tests; new readers are probed live during implementation only
- Never edit anything under `.maister/docs/design-context`
