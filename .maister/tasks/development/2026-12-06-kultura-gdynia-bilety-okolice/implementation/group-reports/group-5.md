## Group 5 Execution Report

### Status: SUCCESS

### Steps Completed
- [x] 5.1 - Probed all five sites live; saved trimmed fixtures (two are JSON, not HTML, see Notes); no site blocks reading
- [x] 5.2 - Wrote 8 focused tests in test/ticket-sites.test.js (one parser test per site, two fetchAll region/page-cap tests, one 404/403 test)
- [x] 5.3 - src/sources/ebilet.js (JSON API /api/TitleListing/Search)
- [x] 5.4 - src/sources/biletyna.js (JSON /ajax/events)
- [x] 5.5 - src/sources/eventim.js (public JSON API productGroups)
- [x] 5.6 - src/sources/kupbilecik.js (server-rendered HTML search list)
- [x] 5.7 - src/sources/alebilet.js (server-rendered HTML town list); every reader reads region towns only, max 3 pages per town
- [x] 5.8 - `node --test test/ticket-sites.test.js`: 8 passed

### Standards Applied

| File | Rule | Source | How it was applied |
|------|------|--------|--------------------|
| none | | | The project has no .maister/docs/standards/ and no INDEX.md. The readers follow the codebase conventions listed in the spec: ESM, no dependencies, Polish comments, one reader per source, the muzyczny.js reader shape |

### Test Results

**Command**: `node --test test/ticket-sites.test.js`
**Result**: 8 passed, 0 failed, 0 skipped (no network: every fetchAll test stubs `globalThis.fetch`)
```
✔ ebilet: wydarzenia z JSON wyszukiwarki, miasto z adresu, spoza regionu też
✔ biletyna: wydarzenia z /ajax/events z ceną, Rumia kanonicznie, Warszawa zostaje
✔ eventim: terminy z productGroups, każdy z własnym miastem i linkiem
✔ kupbilecik: karty listy wyników HTML, wyprzedane w notatce, Żelistrzewo zostaje
✔ alebilet: wiersze listy miasta HTML, data i godzina z linku, Kraków zostaje
✔ fetchAll: czyta tylko miejscowości regionu i nie więcej niż limit stron
✔ fetchAll: Biletyna i Kupbilecik pytają o identyfikatory miast regionu, z limitem stron
✔ alebilet fetchAll: miejscowość bez listy (404) pomijana, inne błędy przerywają
ℹ pass 8  ℹ fail 0
```

Live check, run once outside the tests on 2026-12-06 with a scratch script. Every event was in the region, and none was missing a date, title or ticket link:

| Reader | Events | Cities | Time |
|---|---|---|---|
| ebilet | 360 | Gdynia 41, Gdańsk 300 (capped), Sopot 18, Rumia 1 | 1.2 s |
| biletyna | 236 | Gdynia 96, Gdańsk 108, Sopot 19, Rumia 2, Reda 3, Wejherowo 8 | 0.9 s |
| eventim | 97 | Gdynia 15, Gdańsk 70, Sopot 12 | 1.0 s |
| kupbilecik | 188 | Gdynia 60, Gdańsk 60, Sopot 34, Reda 9, Rumia 11, Wejherowo 9, Pruszcz Gdański 5 | 4.3 s |
| alebilet | 126 | Gdynia 52, Gdańsk 68, Sopot 4, Rumia 2 | 1.0 s |

### Files Modified

| File | Action | Description |
|------|--------|-------------|
| src/sources/ebilet.js | Created | eBilet reader using the JSON search API, `city=<town>`, 100 events per page, max 3 pages per town |
| src/sources/biletyna.js | Created | Biletyna reader using `/ajax/events?params[ct]=<id>`, 36 per page, max 3 pages; exports `CITY_IDS` |
| src/sources/eventim.js | Created | Eventim reader using public-api.eventim.com `productGroups?city_names=<town>&sort=DateAsc`, max 3 pages |
| src/sources/kupbilecik.js | Created | KupBilecik reader parsing HTML search cards (`/pl/search?qc=<id>&qcd=5`), max 3 pages, removes duplicate events; exports `CITY_IDS` |
| src/sources/alebilet.js | Created | Alebilet reader parsing HTML town lists (`/<town-slug>?p=N`), max 3 pages; a town that returns 404 is skipped |
| test/ticket-sites.test.js | Created | 8 tests |
| test/fixtures/ebilet.json | Created | Replaces the planned ebilet.html: the source is a JSON API. 10 Gdynia events plus 1 from Poznań |
| test/fixtures/biletyna.json | Created | Replaces the planned biletyna.html: the source is a JSON endpoint. 10 Gdynia events, 1 Rumia, 1 Warszawa |
| test/fixtures/eventim.json | Created | 6 Gdynia product groups plus 1 Warszawa group, descriptions shortened |
| test/fixtures/kupbilecik.html | Created | 8 Gdynia search cards, 1 Żelistrzewo card, one pagination link |
| test/fixtures/alebilet.html | Created | 8 Gdynia rows, 1 Kraków row, the "1 z 2" pagination block |

### Docs Changed
None.

### Standard Candidates
- A paged reader must stop on its own fixed page limit even when the site says more pages exist. Why: one region town has hundreds of events (eBilet has 659 for Gdańsk, KupBilecik has 42 pages), and the app runs on a free host. Where: every reader in src/sources/ that follows "next page" links or page counts, including the venue readers that open detail pages (for example, gdyniaArena's MAX_DETAIL_PAGES). Shown by: the fetchAll test answers every request with a "full page" and checks that the request count stays at or under towns × limit.
- A site's "city" page can mean "within N km". The reader must ask the site's own city filter for a small radius, or for an exact city, and then deduplicate. Why: KupBilecik's /pl/city/113/gdynia lists everything within 50 km, so the Gdańsk and Gdynia pages show the same mixed list. Where: any reader that queries a site by town (ticket sites and any later Okolice source). Shown by: the KupBilecik probe; the fetchAll test checks for duplicates.

### Implementation Notes

Readability per site:

| Site | Status | How | Notes |
|---|---|---|---|
| Ebilet | readable | JSON API `/api/TitleListing/Search?city=&currentTab=3&sort=0&size=100&top=` | The city pages are Angular, and their JSON-LD only lists titles across many cities ("Warszawa, Łódź i inne"). I found the API in the site's own JS chunks. No price. `url` and `ticketUrl` point to the title page. |
| Biletyna | readable | JSON `/ajax/events?params[ct]=<city id>&page=N&ipp=36` | The city page's JSON-LD only holds the first 36 events. The city IDs come from each town page's `data-ajax_params` and are hard-coded in `CITY_IDS`. Includes the "from" price. A price of 1 zł is treated as no price (comment in the code). |
| Eventim | readable | public-api.eventim.com `productGroups?city_names=` | The www city page returns 404 to fetch, and curl gets cut off by a TLS renegotiation loop. Node's fetch works with the public API. No price. Cancelled events are taken from `status`. |
| KupBilecik | readable | HTML search list `/pl/search?qc=<id>&qcd=5` | No event JSON-LD and no API. The city pages show a 50 km radius, so the reader uses search with a 5 km radius. Kosakowo and Żukowo have no city ID on the site. "sold out" becomes note `wyprzedane`. No price on the list. |
| Alebilet | readable | HTML town list `/<slug>?p=N` | This is a resale (secondary market) site; the note says `odsprzedaż biletów`. Date and time come from the `/bilety/<slug>/<date>/<time>` link. Kosakowo, Żukowo and Pruszcz Gdański return 404 and are skipped. No price on the list (a script loads it). |

No site blocked reading (no 403s, no bot challenge), so no reader ships as a deferred `[]`.

- **Fixture names:** two fixtures differ from the plan. ebilet.json and biletyna.json are JSON because both readers parse JSON responses; eventim.json matches its planned name.
- **"A blocked site's reader returns []":** this case does not apply, because no site blocks. Instead, a test checks the error behaviour that does happen. A 404 for a town with no list is skipped (Alebilet). Any other HTTP error, such as a 403, makes `fetchAll` throw, so the footer shows "✗ błąd" rather than a silent "⚠ 0".
- **Cities:** every reader sets `city: canonicalCity(raw) || raw`. Towns outside the region (Poznań, Warszawa, Kraków, Żelistrzewo in the fixtures) are kept for group 2's filter.
- **Fetching:** each reader reads up to 3 towns in parallel through `pool`, and pages within a town in order.
- **Reader registration:** the readers are not registered in aggregate.js; group 9 does that.

### Issues Encountered
- My first probes guessed the listing URLs wrong: KupBilecik /miasto/… and Alebilet /miasto/… returned 404. The real patterns are /pl/city/<id>/<slug> and /<slug>.
- curl cannot reach www.eventim.pl because of a TLS renegotiation loop. I used Node's fetch for the probes.
- Started processes: none still running. Probe helpers and the raw responses are in .maister/scratch/ (ticket-probes-CbvA2d/, probe-fetch.mjs, build-fixtures.mjs, live-check.mjs).

### Recommendations for Main Agent
- Group 9: register the five readers in the services group (merge rank 1), and add them to the live check.
- The README's deferred-sources list needs no ticket-site entries.
- eBilet returns long-running events whose start date is in the past (earliest 2026-10-01). The date-range filter in aggregate.js should drop or handle them.
- Coverage limits with the 3-page cap: eBilet covers about 300 upcoming Gdańsk events; KupBilecik covers about 60 per town (a few weeks). Raise the per-reader `MAX_PAGES` if Okolice looks thin.
- The hard-coded city IDs for Biletyna and KupBilecik (checked 2026-12-06) will need updating if the sites renumber their cities.
