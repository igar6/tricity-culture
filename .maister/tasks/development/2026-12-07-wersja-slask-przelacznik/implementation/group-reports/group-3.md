## Group 3 Execution Report

### Status: SUCCESS

### Steps Completed
- [x] 3.1 Fixtures recorded from the live sites (2026-12-07) and 7 tests in test/silesia.test.js
- [x] 3.2 Five venue readers (nospr, teatrSlaski, spodek, operaSlaska, teatrRozrywki) with meta.cities
- [x] 3.3 ultramaryna reader on the GraphQL GET; links rewritten to ultramaryna.pl
- [x] 3.4 Groups `slask` and `service` registered for Silesia; registration test counts per region
- [x] 3.5 scripts/check-sources.js covers every region in REGION_SOURCES
- [x] 3.6 Tests pass

### Standards Applied
| File | Rule |
|------|------|
| none (no INDEX.md / standards in the project) | |
Project memory rule applied: code comments, logs and errors in English.

### Test Results
Command: `node --test test/silesia.test.js test/registration.test.js test/aggregate.test.js test/server.test.js` -> 26 passed, 0 failed.
Full `npm test`: 114 tests, 111 pass, 2 fail – the known test/gaps.test.js polling tests (sandbox lacks public/dates.js), not touched.

`npm run check` (slask): NOSPR 78, Teatr Śląski 239, Spodek 44 (19 with hour from event pages), Opera Śląska 29, Teatr Rozrywki 58, Ultramaryna 118 (per-day expansion of 6 upcoming multi-day/single events), plus the five ticket sites with Silesian towns – all OK. Trójmiasto sources still OK.

### Files Modified
- Created: src/sources/{nospr,teatrSlaski,spodek,operaSlaska,teatrRozrywki,ultramaryna}.js; test/silesia.test.js; test/fixtures/{nospr,teatrSlaski,spodek,operaSlaska,teatrRozrywki}.html, test/fixtures/ultramaryna.json (trimmed fragments)
- Modified: src/aggregate.js (imports, `REGION_GROUPS.slask = { slask: [...5 venues], service: [5 ticket sites, ultramaryna] }`), test/registration.test.js (Silesia test replaced), scripts/check-sources.js (loops REGION_SOURCES, calls fetchAll(region))

### Docs Changed
None.

### Standard Candidates
- A reader of a site that lists many months in one page, or whose list drops past days, must still filter in the aggregator, not in the reader – why: Teatr Śląski serves the whole season (past included) and the aggregator's range filter already handles it; where: any new venue reader; shown by: `npm run check` date ranges (2026-09-05 .. 2027-06-28).
- Multi-day events are emitted one event per day, capped at 31 days (the server's range limit), starting at max(start, today) – why: the filter works on `date`; where: any reader of ranges (Spodek, ultramaryna); shown by: the Spodek and ultramaryna tests.

### Implementation Notes
- Spodek: list has no hours; `fetchAll` opens event pages only for single-day events from today on, soonest first, at most 25, 5 at a time; a failed page leaves the hour null. `pageTime` reads "Start ...", "godz. ..." or "Otwarcie bram: ..." in that order. Multi-day events (EHF Euro 3-20 Dec) get no hour.
- Opera Śląska: guest performances name their own town (e.g. Bielsko-Biała) and some links are absolute; city is taken from the place, URLs resolved with `new URL`. Such events are shown only if that city is chosen.
- Ultramaryna: GraphQL returns events by publish date (not event date); two pages of 100 cover all upcoming events (only 6 upcoming at recording time). Event city is the first city node; cities outside the region (e.g. Bielsko-Biała) are dropped by the aggregator. Ranked after the ticket sites in `service` so a ticket card wins a duplicate.
- Venue readers fetch the current and next month (NOSPR `?miesiac=`, Opera Śląska `/month/`, Teatr Rozrywki `?date=`); Teatr Śląski and Spodek are single pages.

### Issues Encountered
None. 

### Recommendations for Main Agent
- Group 4 should list the venue group `slask` in the footer ("Miejsca na Śląsku:" before "Serwisy:") – the API's sources carry `group: 'slask'`.
- ultramaryna's "ultramaryna.pl/wydarzenie/..." links answer a 308 redirect to a trailing-slash/canonical form; the links already end with a slash.
