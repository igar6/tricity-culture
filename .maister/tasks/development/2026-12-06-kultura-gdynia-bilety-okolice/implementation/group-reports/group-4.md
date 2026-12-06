## Group 4 Execution Report

### Status: SUCCESS

### Steps Completed
- [x] 4.1 - Probed all four sites live; saved trimmed fixtures (all four readable, none deferred; see the per-site table)
- [x] 4.2 - 6 focused tests in test/venues.test.js; run before implementation they failed because the reader modules did not exist yet
- [x] 4.3 - `src/sources/gcf.js`: every screening from the repertoire page, category film, hall as `stage`, ticket link to bilet.gcf.org.pl
- [x] 4.4 - `src/sources/muzeumGdyni.js`: events from the internal JSON API `wp-json/custom/v1/events`, exhibitions from `/wystawa/` as multi-day (`startDate`/`endDate`/`multiDay`, `time: null`, category wystawa)
- [x] 4.5 - `src/sources/muzeumEmigracji.js`: MEC event list (HTML) joined with the page's JSON-LD Event blocks; temporary exhibition as multi-day, the same shape as 4.4
- [x] 4.6 - `src/sources/gdyniaArena.js`: Polsat Plus Arena Gdynia calendar (concerts, sport, other events); ticket links read from up to 20 event pages; no site turned out to be unreadable
- [x] 4.7 - `node --test test/venues.test.js`: 6/6 pass, no network

### Standards Applied

| File | Rule | Source | How it was applied |
|------|------|--------|--------------------|
| none | | | The project has no `.maister/docs/INDEX.md` and no standards. The readers follow the existing reader pattern instead (`meta`/`parse`/`fetchAll` as in muzyczny.js; multi-day shape `date` per day + `startDate`/`endDate`/`multiDay` as in trojmiasto.js; helpers from src/util.js; Polish comments, 2-space indent, LF) |

### Test Results

**Command**: `node --test test/venues.test.js`
**Result**: 6 passed, 0 failed, 0 skipped
**Output**:
```
✔ GCF: seanse z repertuaru, kategoria film, sala i link do biletu
✔ Muzeum Miasta Gdyni: wydarzenia z godziną i wystawy jako zakres dat
✔ Muzeum Emigracji: wydarzenia z godziną, wystawa czasowa jako zakres dat
✔ Polsat Plus Arena Gdynia: koncerty i sport, wydarzenie wielodniowe na każdy dzień
✔ Polsat Plus Arena Gdynia: link do biletu ze strony wydarzenia
✔ nieczytelna strona daje pustą listę, a nie błąd
ℹ tests 6  pass 6  fail 0
```
The tests use only saved fixtures and inline HTML. The museum parsers take `today` as a parameter, and the tests pin it to 2026-12-06.

Live check (one run of each `fetchAll`, not part of the tests): gcf 60 screenings (all with ticket links, 1.6 s); muzeumGdyni 6 events + exhibition days = 194 entries (2.0 s); muzeumEmigracji 74 entries (3.1 s); gdyniaArena 25 entries, 19 with ticket links (4.7 s, including 20 event pages at concurrency 6).

### Files Modified

| File | Action | Description |
|------|--------|-------------|
| src/sources/gcf.js | Created | Reads the GCF cinema repertoire |
| src/sources/muzeumGdyni.js | Created | Reads Muzeum Miasta Gdyni: JSON events + HTML exhibitions; `parse(exhibitionsHtml, eventsJson, today)` |
| src/sources/muzeumEmigracji.js | Created | Reads Muzeum Emigracji: MEC list + JSON-LD; `parse(html, today)` |
| src/sources/gdyniaArena.js | Created | Reads the Polsat Plus Arena Gdynia calendar; exports `parseTicketUrl(html)` too |
| test/venues.test.js | Created | 6 tests |
| test/fixtures/gcf.html | Created | 92 KB; the film list of the repertoire page. **HTML, not JSON**: it replaces the planned `gcf.json` because the site has no JSON for screenings |
| test/fixtures/muzeumGdyni.html | Created | 10 KB; current exhibitions section of `/wystawa/` |
| test/fixtures/muzeumGdyni-events.json | Created | 4 KB; response of `wp-json/custom/v1/events`, with `content` cut to 120 characters. **Not in the declared file list**: the museum needs two sources (JSON events + HTML exhibitions) |
| test/fixtures/muzeumEmigracji.html | Created | 120 KB; the MEC event list (SVG, sharing blocks and scripts removed) + the 12 JSON-LD Event blocks |
| test/fixtures/gdyniaArena.html | Created | 30 KB; the `<article>` cards of the calendar |

Scratch probes and the fixture builder are in `.maister/tasks/development/2026-12-06-kultura-gdynia-bilety-okolice/scratch/g4/` (git-ignored).

### Docs Changed
None.

### Standard Candidates
- A reader without a date range turns an ongoing item (an exhibition) into one entry per day, from max(start, today) to min(end, today + a fixed horizon), each with `startDate`/`endDate`/`multiDay` — why: the aggregator keeps an event only when its `date` falls in the requested range, so one entry dated with a past start day disappears from every range; where: every place or ticket reader with exhibitions, festivals or multi-day runs (the Sopot gallery and museum readers, Stary Maneż, NCK), and any future filter that works on `date`; shown by: Kachu Totalny (4.07.2026–28.02.2027) at Muzeum Miasta Gdyni; caught by test/venues.test.js only for this group's readers.
- Treat a time zone suffix in a site's API as untrusted until the event page confirms it — why: Muzeum Miasta Gdyni's API sends the local wall-clock time with a wrong `+00:00`, so converting it would shift every event by 1–2 hours; where: any reader that takes ISO date-times from WordPress or other custom JSON endpoints (ticket sites, Sopot/Gdańsk venue APIs); shown by: `"date": "2026-12-11T18:00:00+00:00"` for an event the page lists at "godz. 18:00"; no check catches it yet.

### Implementation Notes

**Per-site probe result**

| Reader | Site read | Result | What it reads |
|--------|-----------|--------|---------------|
| gcf | https://gcf.org.pl/kino-studyjne/repertuar/ | readable | HTML. The whole programme sits on one page: each screening's `<a>` has `data-date`, `data-hour` and a ticket link `bilet.gcf.org.pl/MSI/?event_id=…`, and the hall comes from `projection-location`. No hidden JSON endpoint exists: the site's `wp-json` has no post type for screenings, and the MSI ticket system was not needed. |
| muzeumGdyni | https://muzeumgdynia.pl/wp-json/custom/v1/events + https://muzeumgdynia.pl/wystawa/ | readable | Internal JSON API for events (title, url, date-time, image, status). Exhibitions come from the HTML list (`h2.date` "4.07.2026 – 28.02.2027", `h1.wtitle`); the archive below "Wystawy archiwalne" is not read. |
| muzeumEmigracji | https://polska1.pl/wydarzenia/ (`/events/` redirects here) | readable | HTML list of the MEC plugin (title, url, start and end time) joined by url, in order, with the page's JSON-LD Event blocks (startDate/endDate, eventStatus). `wp-json/mec/v1/events` returns `[]`. The page lists the next 12 items; "load more" is not followed. |
| gdyniaArena | https://polsatplusarena.gdynia.pl/kalendarz-wydarzen/ (gdyniaarena.pl now redirects here over http; its https certificate does not match) | readable | Calendar HTML: `data-event_date` JSON array, `event-calendar__hour`, category "Koncerty"/"Sport"/"Wydarzenia". The "Kup bilet" link only points to the event page, so `fetchAll` reads the first 20 event pages for the seller link (`footer.event__tickets a`, e.g. eventim.pl, abilet.pl). The CMS API (cal.gdyniasport.pl, Strapi) answers 403. |

**Decisions**
- Ids: `gcf`, `muzeumGdyni`, `muzeumEmigracji`, `gdyniaArena`, each with `cities: ['gdynia']`. The arena's display name is "Polsat Plus Arena Gdynia", its current name; the id stays `gdyniaArena` as planned.
- Exhibitions are expanded per day, from today up to 62 days ahead (`HORIZON_DAYS`), because readers get no range and the aggregator filters on `date`. The client groups ongoing items by url, so it shows one card. A multi-day arena event (data-event_date with five days, all at 17:00) becomes five timed entries, without `multiDay`.
- The museum parsers take `today` as an extra parameter with a default (`todayWarsaw()`) so the tests are deterministic. muzeumGdyni's `parse` takes two texts because the site needs two requests.
- Categories: gcf `film`. Arena: Koncerty → `koncert`, Sport → `sport`, everything else via `mapCategory`. Museum events via `mapCategory` (guided exhibition tours become `wystawa` but keep their time, so they stay timed cards). At Muzeum Emigracji a children/family title makes the category `dzieci`.
- Muzeum Miasta Gdyni times are taken as wall-clock from the API string (see the second candidate above).
- `fetchAll` throws on an HTTP error like the existing readers, so the aggregator can show "✗ błąd". `parse` of an unrelated page returns `[]`.

### Issues Encountered
- The planned fixture `test/fixtures/gcf.json` became `gcf.html`, because the cinema has no JSON endpoint for screenings.
- `test/fixtures/muzeumGdyni-events.json` is an extra fixture outside the declared files; the file belongs only to this group's reader.
- No process was left running. The only network use was the live probes and one live `fetchAll` check per reader.

### Recommendations for Main Agent
- Group 9 should register the four readers: `gcf`, `muzeumGdyni`, `muzeumEmigracji`, `gdyniaArena`, all under "Miejsca w Gdyni".
- gdyniaArena's `fetchAll` takes about 4–6 s live because of the event pages. If group 2's 4-second Gdynia budget is strict, the arena may arrive in the second, progressive load. Lowering `MAX_DETAIL_PAGES` in src/sources/gdyniaArena.js trades ticket links for speed.
- Muzeum Emigracji lists only the next ~12 items; reading further would mean following the MEC "load more" AJAX call, which is left out.
- The README's source list (group 12) should name the arena as "Polsat Plus Arena Gdynia (dawniej Gdynia Arena)". None of the four is deferred.
