# Specification: Wersja Śląsk – przełącznik regionu i nowy wybór dat

## TL;DR
One site, two regions: a header switch turns "Kultura Trójmiasto" into a yellow "Kultura Śląsk" with Silesian cities and sources.
The server keeps each region's data apart; Trójmiasto stays the default and works as today.
A city list beside search narrows results, and date ranges are picked in a calendar where the end never comes before the start.

## Key Decisions
- Architecture decision: a region registry in the region module drives one aggregator per region on the same server, with the region in every stored-data key; the browser picks the region and sends it with each events request — settled by the one-server answer and the cache risk.
- Silesian venues are NOSPR, Teatr Śląski, Spodek, Opera Śląska and Teatr Rozrywki, plus ultramaryna.pl — each was opened in this step and can be read.
- English brands are "Kultura Tricity" and "Kultura Silesia" — your answer.
- Each region keeps its own cities and "Okolice"; time, categories and toggles are shared — your answer.
- The task grew in this run: the person added the date selection improvement (scope_expanded: true).

## Open Questions / Risks
- The date picker has no approved mockup; you will see it first in the built page → draw a mockup of the picker before building it.
- In Silesia mode links and tags turn darker yellow, a colour no one has approved yet → links and tags in dark text instead of dark yellow.
- The city filter is a dropdown beside search; it could instead be buttons → filter buttons under the search field.
- Spodek lists no hours, so its events would show as all-day → its reader opens each event's page for the hour, at most 25 per read.
- Chorzów's Biletyna id was not reached in the check → looked up the same way while building the reader.
- The free hosting may be slow at a cold start with twice the sources → watch load times after release.

## Goal
Add a Silesia version reachable from a header switch, with Silesian cities, sources, colours and a city filter, while Trójmiasto stays as it is; and make picking a date range modern and error-proof.

## User Stories

### user-story-przelacznik-regionu (confirmed)
- **Actor:** any visitor
- **Entry point:** header switch "Trójmiasto | Śląsk" (EN "Tricity | Silesia") beside PL | EN
- **Action:** clicks "Śląsk"
- **State change:** region stored in the browser only (localStorage), nothing on the server or in the address; first visit is Trójmiasto
- **Visible afterwards:** "Kultura Śląsk" (EN "Kultura Silesia"), bright yellow bar with dark text, chips Katowice … Tychy + "+ Okolice", Silesian events and footer sources

### user-story-filtr-miasta (confirmed)
- **Actor:** a visitor searching
- **Entry point:** list beside the search box
- **Action:** picks one city or "Okolice" instead of "Wszystkie wybrane miasta"
- **State change:** none stored; nothing extra fetched
- **Visible afterwards:** only that city's events among those loaded; the list offers only cities chosen under "Gdzie" (plus Okolice when on)

### user-story-filtry-przy-zmianie-regionu (confirmed)
- **Actor:** a visitor switching regions
- **Entry point:** the region switch
- **Action:** switches Trójmiasto ↔ Śląsk and back
- **State change:** each region's cities and Okolice remembered in the browser; Silesia starts with Katowice
- **Visible afterwards:** the region's chips as left last time; Kiedy, Pora, categories and toggles unchanged

### user-story-wybor-dat (confirmed)
- **Actor:** a visitor planning ahead
- **Entry point:** the "Zakres…" chip in "Kiedy"
- **Action:** picks a start and an end day in a calendar
- **State change:** none stored; the range drives the next request
- **Visible afterwards:** the chip reads the range (e.g. "6–12 grudnia"); that range's events load; the end is never before the start

## Assumptions
- Spodek's hour comes from each event's own page, at most 25 per read — stated assumption.
- The city filter is not remembered; it resets on reload and region switch — stated assumption.
- Warm-up runs Trójmiasto first, then Silesia — stated assumption.
- Date picker design (Requirement 15) — drafted, not confirmed.
- "Pora": an end before the start swaps the two times — drafted, not confirmed.
- Trójmiasto's English brand becomes "Kultura Tricity" — confirmed by the person.

## Core Requirements
| Id | Requirement | Serves | Settled in |
|---|---|---|---|
| 1 | Region switch beside PL / EN, remembered in the browser, Trójmiasto by default, no region in the address | przelacznik-regionu | Front end |
| 2 | Brands and switch labels in PL and EN per region | przelacznik-regionu | Front end |
| 3 | Yellow theme in Silesia mode | przelacznik-regionu | Front end |
| 4 | Silesian chips and Okolice towns, Katowice first | przelacznik-regionu | Region registry; Front end |
| 5 | Each region remembers its own cities and Okolice; the rest shared | filtry-przy-zmianie-regionu | Front end |
| 6 | Events request takes a region; unknown means Trójmiasto; cities checked per region | przelacznik-regionu | Server |
| 7 | The five ticket sites read Silesian towns | przelacznik-regionu | Region registry; Silesian sources |
| 8 | Readers for NOSPR, Teatr Śląski, Spodek, Opera Śląska, Teatr Rozrywki | przelacznik-regionu | Silesian sources |
| 9 | Reader for ultramaryna.pl | przelacznik-regionu | Silesian sources |
| 10 | Stored data, running reads and warm-up kept apart per region | przelacznik-regionu | Server |
| 11 | City filter beside search narrows to one chosen city or Okolice | filtr-miasta | Front end |
| 12 | Search and city matching work for Silesian cities | filtr-miasta | Front end |
| 13 | Trójmiasto behaves as today | all | Server; Front end |
| 14 | Every new label in PL and EN | all | Front end; Date picker |
| 15 | Calendar range picker, end never before start | wybor-dat | Date picker |
| 16 | "Pora" end time never before start time | wybor-dat | Date picker |

### Requirement 15
Popover under the "Zakres…" chip (full-width bottom sheet at ≤640px): one month with previous/next, Monday first, past days disabled. First click sets the start, second sets the end; a second click before the start begins again from that day. Range highlighted, capped at 31 days (server limit). Presets "14 dni", "Następny weekend", "Do końca miesiąca". Arrow keys move, Enter picks, Escape closes and returns focus to the chip. Chip label "6–12 grudnia" or "28 listopada – 3 grudnia". Replaces the two bare date fields.

## Visual Design
- screen:slask-strona-glowna — `analysis/design-context/mockups/slask-strona-glowna.html`: switch above PL | EN (lines 229–245), search with city list (247–251), Silesian chips (280–291), footer groups (389–393), theme CSS (187–227).
- screen:trojmiasto-z-przelacznikiem — `trojmiasto-z-przelacznikiem.html`: same layout, blue, Trójmiasto chips.
- screen:slask-strona-glowna-telefon — `slask-strona-glowna-telefon.html`: phone width.
- component:przelacznik-regionu, component:filtr-miasta-wyszukiwarki, component:motyw-slask — in the Silesia mockup.
- Fidelity: sketch. Mockups in `analysis/design-context/` are binding inputs — implementation-planner will attach `Visual References` to UI task groups.

## Reusable Components

### Existing Code to Leverage
- `src/region.js` — spelling and Okolice logic, generalised over a region registry.
- `src/aggregate.js` — `createAggregator`, `createCache`, `registerSources`, `merge`; one instance per region.
- `src/sources/{ebilet,eventim,alebilet,biletyna,kupbilecik}.js` — already read by town; take the region's towns or ids.
- `src/util.js` — `fetchText` (retries), `inferYear`, `MONTHS_GEN`, `stripTags`, `pool`.
- `public/index.html`, `public/style.css` — PL | EN switch markup and CSS for the region switch.
- `public/app.js` — `matches`, `footerHtml`, `savePrefs`, `load`; `public/i18n.js` — `I18N.t`.
- `test/helpers/readers.js` and `test/fixtures/` — reader test pattern.

### New Components Required
- Six reader modules for the Silesian sources — no existing reader covers these sites.
- `public/dates.js` — pure range and calendar helpers plus the popover; nothing similar exists.

## Technical Approach

### Region registry
- `REGIONS` in `src/region.js`: per region its city keys and names, Okolice, default city, Biletyna and KupBilecik ids. Spelling helpers take a region; today's exports remain for Trójmiasto.
- Ticket readers' `fetchAll(region)` default to Trójmiasto.

### Silesian sources
- Readers `nospr`, `teatrSlaski`, `spodek`, `operaSlaska`, `teatrRozrywki` with `meta.cities` (katowice, bytom, chorzow); `ultramaryna` via the public GraphQL GET, links rewritten to `ultramaryna.pl`.
- Silesian groups: `slask` (venues) and `service` (ultramaryna + ticket sites).

### Server
- `getEvents({ region, … })` routes to that region's aggregator; cache keys and running-read keys start with the region; the first wait covers venues of the region's default city.
- `/api/events?region=slask`; `parseRegion` and `parseCities(param, region)`; the answer echoes `region`. Warm-up: Trójmiasto, then Silesia. Start log names both regions.

### Front end
- `<html data-region>` sets the theme from the mockup CSS. Chips, Okolice title, brand and title come from the region.
- Preferences: `region` plus `regions.{trojmiasto,slask}.{cities,okolice}`; old `cities`/`okolice` move under Trójmiasto.
- City list `#cityFilter` rebuilt from chosen cities; `matches` uses the region's city names and the filter.

### Date picker
- `public/dates.js` (plain script like `i18n.js`): `pickDay`, `clampRange`, `monthGrid`, `rangeLabel`, `presetRange`, `orderTimes`, exposed on `globalThis` for tests.

## Implementation Guidance

### Testing Approach
- 2-8 focused tests per implementation step group
- Test verification runs only new tests, not entire suite
- Update single-region tests: `test/region.test.js`, `test/trojmiasto.test.js`, `test/registration.test.js`, `test/client.test.js`, `test/server.test.js`.

### Standards Compliance
No dev-flow-lite standards found. Follow the memory rule: code comments, logs and errors in English; UI text in Polish and English.

## Out of Scope
- Region in the address; a second deployment.
- Silesian venues beyond the five (Filharmonia Śląska, other theatres).
- A new time picker; changes to the mockup studio's grounding pack.

## Success Criteria
- Switching regions changes brand, colour, chips, events and footer with no Trójmiasto event in Silesia.
- Trójmiasto tests pass unchanged apart from the region parameter.
- Each Silesian reader parses its fixture into dated events.
- No date or time range can end before it starts; `npm test` passes.
