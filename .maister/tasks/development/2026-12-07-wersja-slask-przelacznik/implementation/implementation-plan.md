# Implementation Plan: Wersja Śląsk – przełącznik regionu i nowy wybór dat

## TL;DR
Four groups in three waves: the region-aware server and the date picker start together.
The Silesian readers follow the server; the region switch, colours and city filter come last and close with a test review.

## Key Decisions
- The date picker runs beside the server work — it shares no file with it.
- The page changes for the region come last — they share files with the date picker and need the region in the events request.
- The test review closes the last group — the four-group cap leaves no room for a separate one.

## Open Questions / Risks
- The date picker has no approved mockup; you will see it first in the built page → draw a mockup of the picker before building it.
- Three groups edit the page files in turn, so a late change in one can disturb another → kept in separate waves.

## Overview
Total Steps: 26
Task Groups: 4
Expected Tests: 22-34 (4 groups × 2-8, plus up to 10 in the review)

## Implementation Steps

### Task Group 1: Region registry and server
**Dependencies:** None
**Files to Modify:** src/region.js, src/aggregate.js, server.js, src/sources/ebilet.js, src/sources/eventim.js, src/sources/alebilet.js, src/sources/biletyna.js, src/sources/kupbilecik.js, test/region.test.js, test/aggregate.test.js, test/server.test.js, test/trojmiasto.test.js, test/registration.test.js, test/ticket-sites.test.js
**Tier:** deep — cross-cutting change of the cache keys and every region constant
**Serves:** 4, 6, 7, 10, 13
**Estimated Steps:** 7

- [x] 1.0 Complete region registry and server
  - [x] 1.1 Write 2-8 tests: Silesian spelling ("KATOWICE", "Ruda Sl."), region-checked cities, unknown region falls back, Silesia never gets a Trójmiasto cache entry, per-region warm-up
  - [x] 1.2 Add `REGIONS` (cities, Okolice, default city, Biletyna/KupBilecik ids from the spec's source check) to `src/region.js`; keep today's exports for Trójmiasto
  - [x] 1.3 Make ticket readers' `fetchAll(region)` read the region's towns or ids, defaulting to Trójmiasto
  - [x] 1.4 One aggregator per region; region prefix on cache and running-read keys; first wait on the default city's venues
  - [x] 1.5 `/api/events` takes `region`; `parseRegion`, `parseCities(param, region)`; answer echoes `region`
  - [x] 1.6 Warm-up Trójmiasto then Silesia; English start log; update single-region tests
  - [x] 1.7 Ensure the tests of 1.1 and the updated tests pass

**Acceptance Criteria:**
- The 2-8 tests pass
- A Trójmiasto request answers as before; `region=slask` reads only Silesian sources

### Task Group 2: Date range picker and time order
**Dependencies:** None
**Files to Modify:** public/dates.js, public/index.html, public/app.js, public/i18n.js, public/style.css, test/dates.test.js, test/i18n.test.js
**Tier:** standard — new UI component in one layer
**Serves:** 14, 15, 16
**Visual References:**
- mockup: analysis/design-context/mockups/slask-strona-glowna.html
  element: screen:slask-strona-glowna
  locator: "Kiedy" row, lines 253-264
  acceptance: "Zakres…" stays the last chip of the row; the picker opens from it and the row keeps its layout
**Estimated Steps:** 6

- [x] 2.0 Complete date picker
  - [x] 2.1 Write 2-8 tests: second click before start restarts, 31-day cap, past days disabled, Monday-first grid, PL and EN range labels, presets, swapped times
  - [x] 2.2 Pure helpers in `public/dates.js` (Requirement 15), exposed on `globalThis`
  - [x] 2.3 Popover replacing the two date fields: highlighted range, presets, keyboard, phone sheet
  - [x] 2.4 Range label on the "Zakres…" chip; "Pora" from/to swapped when the end is earlier
  - [x] 2.5 PL and EN strings for every new label
  - [x] 2.6 Ensure the tests of 2.1 pass

**Acceptance Criteria:**
- The 2-8 tests pass
- No way to pick an end day or end time before the start
- Implementation matches each `acceptance` criterion declared above

### Task Group 3: Silesian sources
**Dependencies:** 1
**Files to Modify:** src/sources/nospr.js, src/sources/teatrSlaski.js, src/sources/spodek.js, src/sources/operaSlaska.js, src/sources/teatrRozrywki.js, src/sources/ultramaryna.js, test/fixtures/nospr.html, test/fixtures/teatrSlaski.html, test/fixtures/spodek.html, test/fixtures/operaSlaska.html, test/fixtures/teatrRozrywki.html, test/fixtures/ultramaryna.json, test/silesia.test.js, src/aggregate.js, test/registration.test.js, scripts/check-sources.js
**Tier:** standard — new readers copying the venue reader pattern
**Serves:** 8, 9
**Estimated Steps:** 6

- [x] 3.0 Complete Silesian sources
  - [x] 3.1 Record fixtures and write 2-8 tests: each reader yields dated events with city; Spodek hour from the event page
  - [x] 3.2 Five venue readers with `meta.cities` (katowice, bytom, chorzow)
  - [x] 3.3 `ultramaryna` reader on the public GraphQL GET; links rewritten to `ultramaryna.pl`
  - [x] 3.4 Register Silesian groups `slask` and `service`; registration test counts per region
  - [x] 3.5 Let the source check cover both regions
  - [x] 3.6 Ensure the tests of 3.1 pass

**Acceptance Criteria:**
- The 2-8 tests pass
- `npm run check` lists the six Silesian sources with events

### Task Group 4: Region switch, theme and city filter
**Dependencies:** 1, 2, 3
**Files to Modify:** public/index.html, public/app.js, public/i18n.js, public/style.css, test/client.test.js, test/i18n.test.js, test/gaps.test.js, src/sources/ebilet.js, src/sources/eventim.js, src/sources/biletyna.js, src/sources/kupbilecik.js, src/sources/alebilet.js, test/ticket-sites.test.js
**Tier:** standard — front-end behaviour in one layer
**Serves:** 1, 2, 3, 4, 5, 11, 12, 13, 14
**Visual References:**
- mockup: analysis/design-context/mockups/slask-strona-glowna.html
  element: component:przelacznik-regionu
  locator: header, lines 229-245; CSS lines 187-190
  acceptance: "Trójmiasto | Śląsk" stacked above PL | EN, current region `on`, `aria-pressed`
- mockup: analysis/design-context/mockups/slask-strona-glowna.html
  element: component:filtr-miasta-wyszukiwarki
  locator: search row, lines 247-251
  acceptance: select right of the search box; first option "Wszystkie wybrane miasta", then chosen cities, then Okolice when on
- mockup: analysis/design-context/mockups/slask-strona-glowna.html
  element: component:motyw-slask
  locator: CSS lines 193-227
  acceptance: accent #f5c400, soft #fdf5cc, dark header text, #7a5a00 links and tags, dark text on active chips
- mockup: analysis/design-context/mockups/slask-strona-glowna.html
  element: screen:slask-strona-glowna
  locator: "Gdzie" row lines 280-291; footer lines 389-393
  acceptance: chips Katowice, Gliwice, Zabrze, Bytom, Chorzów, Sosnowiec, Tychy, "+ Okolice" with the eight towns as title; footer "Miejsca na Śląsku:" then "Serwisy:"
- mockup: analysis/design-context/mockups/trojmiasto-z-przelacznikiem.html
  element: screen:trojmiasto-z-przelacznikiem
  locator: header and search row, lines 220-241
  acceptance: blue theme unchanged, switch with "Trójmiasto" on, Gdynia/Sopot/Gdańsk in the city list
- mockup: analysis/design-context/mockups/slask-strona-glowna-telefon.html
  element: screen:slask-strona-glowna-telefon
  locator: whole page at phone width
  acceptance: switch and PL | EN stay in the header; search and city list share one row without overflow
**Estimated Steps:** 7

- [x] 4.0 Complete region switch and test review
  - [x] 4.1 Write 2-8 tests: `matches` with Silesian cities and the city filter, per-region preferences and old-preference move, footer group "slask", PL and EN brands
  - [x] 4.2 Switch, `data-region` on `<html>`, theme CSS, region brand and title; `region` in every events request
  - [x] 4.3 Chips and Okolice from the region; per-region `cities`/`okolice` in preferences
  - [x] 4.4 City filter `#cityFilter` rebuilt from chosen cities; reset on region switch
  - [x] 4.5 PL and EN strings (brands, switch, Okolice title, footer group, title)
  - [x] 4.6 Review the tests of groups 1-4, write up to 10 more for gaps in this feature
  - [x] 4.7 Run the feature tests (about 22-34), then `npm test`

**Acceptance Criteria:**
- The 2-8 tests pass, plus at most 10 review tests
- Implementation matches each `acceptance` criterion declared above

## Execution Order

1. Group 1: Region registry and server (7 steps)
2. Group 2: Date range picker and time order (6 steps, parallel with 1)
3. Group 3: Silesian sources (6 steps, depends on 1)
4. Group 4: Region switch, theme and city filter (7 steps, depends on 1, 2, 3)

## Standards Compliance
- Group 1 (Region registry and server): none matched
- Group 2 (Date range picker and time order): none matched
- Group 3 (Silesian sources): none matched
- Group 4 (Region switch, theme and city filter): none matched

## Notes
- Test-Driven: Each group starts with 2-8 tests
- Run Incrementally: Only new tests after each group
- Comments, logs and errors in English; UI text PL and EN
- Reuse First: components named in the spec
