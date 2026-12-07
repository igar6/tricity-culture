# Spec Conformance Review — Wersja Śląsk (cycle 1)

**TL;DR:** The change follows the spec. Every binding rule is enforced in code. There are 0 critical, 0 warning and 2 info findings: one rule with no test, and one colour still waiting for the person's approval.

Profile (source: inferred): kind web-app, runtime Node 20 ESM with no dependencies, exposure public, data is a files cache, ui web, scale single-user. Ruled out: migrations, pooling, transactions, N+1 queries. Range: `4cceb8d` to the working tree. The `.maister/` folder was excluded.

## Rules (quoted) and where they are enforced

| Rule | Source | Enforced |
|---|---|---|
| "region stored in the browser only (localStorage), nothing on the server or in the address; first visit is Trójmiasto" | spec story przelacznik-regionu, Req 1 | `public/app.js` `readPrefs` (default `trojmiasto`) and `savePrefs`. The region is sent only as an API query parameter, never in the page URL. |
| "unknown means Trójmiasto; cities checked per region" | Req 6 | `src/region.js` `regionOf` (uses `Object.hasOwn`); `server.js` `parseRegion` and `parseCities(param, region)`; the region is echoed in the answer. |
| "Stored data, running reads and warm-up kept apart per region" / "Silesia never shows Trójmiasto data" | Req 10, requirements FR10 | `src/aggregate.js`: the cache and job keys are prefixed with `<region>:`; `cache.clear(prefix)` clears only that region's keys; there is one aggregator per region; the `shown` filter uses the region's cities. In `public/app.js`, `data=null` on switch and a late answer from the other region is dropped. |
| "Warm-up runs Trójmiasto first, then Silesia" | Assumptions | `server.js` `warmUp` runs the regions one after another (tested). |
| "the first wait covers venues of the region's default city" | Technical Approach | `aggregate.js` filters the first wait with `s.cities?.includes(region.defaultCity)`. |
| "each region's cities and Okolice remembered… Silesia starts with Katowice"; "Kiedy, Pora, categories and toggles unchanged" | story filtry-przy-zmianie-regionu, Req 5 | The `#region` handler stores the region being left and restores the next one; `when`, `part`, `cats` and the toggles stay untouched. |
| City filter: "none stored; nothing extra fetched"; "offers only cities chosen under Gdzie (plus Okolice when on)"; "resets on reload and region switch" | story filtr-miasta, Assumptions | `renderCityFilter`; a change only calls `render()`; it is not part of the saved preferences; `cityFilter=''` on switch. |
| "the end is never before the start", "capped at 31 days", "past days disabled", "a second click before the start begins again from that day" | Req 15 | `public/dates.js` `pickDay`, `clampRange` and `blocked`; server `MAX_DAYS=31`. |
| "Escape closes and returns focus to the chip"; "Arrow keys move, Enter picks"; "full-width bottom sheet at ≤640px" | Req 15 | `createPicker` keydown handler and `close(true)`; `style.css` media query. |
| "Pora: an end before the start swaps the two times" | Req 16, Assumptions | `DATES.orderTimes` in the `tFrom`/`tTo` change handler. |
| "Spodek… at most 25 per read" | Assumptions | `spodek.js` `MAX_PAGES=25` (tested). |
| English brands "Kultura Tricity" / "Kultura Silesia" | Key Decisions | `i18n.js` `brand.*` and `page.title.*`. |
| "Trójmiasto behaves as today" | Req 13 | Defaults stay Trójmiasto. The test diffs remove only import lines, and no Trójmiasto assertion changed. |

## Findings

### Critical
None.

### Warning
None.

### Info
- **sc-1 (tests)** — `public/app.js:456-468`: nothing tests the region switch handler, the city-filter option list or the drop of a late answer. That leaves Req 5 and Req 11's "offers only chosen cities" untested; only `readPrefs` and `matches` have tests. Fix: extract the switch into a pure function and test a Trójmiasto → Śląsk → Trójmiasto round trip.
- **sc-2 (delivery)** — `public/style.css:159-175`: links and tags in Silesia use dark yellow-brown `#7a5a00`. This follows requirements FR3. The spec, though, lists this colour as not yet approved and suggests dark text as the fallback. The person needs to confirm it.

## Claims checked
- "i18n checks every `picker.*` key in PL and EN": confirmed by `test/i18n.test.js`.
- "Each Silesian reader parses its fixture": confirmed by `test/silesia.test.js` (7 tests, including the Spodek 25-page cap).
- "warm-up Trójmiasto first": confirmed by `test/server.test.js`.
- The work log's open items (phone layout, no browser check, the Alebilet Katowice link, the duplicated client REGIONS table) are left open by the change. They are not re-reported.

## Docs
The project has no README and no `.maister/docs/project/`, so no project document was made false.

Note: the spec's suggestion to "draw a mockup of the picker before building it" was not followed. The picker design is marked "drafted, not confirmed", so it was not filed as a finding.
