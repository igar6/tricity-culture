# Codebase Analysis Report

**Date**: 2026-12-06
**Task**: Web app that gathers cultural events from many sites (theatres, culture centres, event listings, tickets) and shows what is on at a chosen time, for Trójmiasto with Gdynia first.
**Description**: "zrob mi aplikacje webowa ktora bedzie brala info z roznych stron (teatry, centra kultury, wydarzenia, bilety) i bedzie mi dawala opcje kulturalne na dany czas. trojmiasto. najchetniej gdynia."
**Analyzer**: codebase-analyzer skill (1 Explore agent: File Discovery + Code Analysis combined)

---

## TL;DR
A working version of this app already exists: it collects events from one regional listing site and four Gdynia venues and lets you filter by day, time of day, city and category.
The task is therefore about extending it, not building from scratch: more Gdynia venues, better ticket coverage and more reliable scraping.
There are no automated tests, so every change to a scraper carries the risk of silently breaking it.

## Key Decisions
- The app stays a plain Node server with no framework and no build step, so new work follows that style rather than adding one — package.json lists no dependencies and server.js uses only Node built-ins.
- Each new site becomes one small scraper file plugged into a single list, so adding venues needs no redesign — src/aggregate.js (the VENUE_SOURCES list) and the existing files in src/sources/.
- Gdynia is already the default city, and venue sources are shown only when Gdynia is selected — server.js line 28-29 and src/aggregate.js line 107.
- Picking a time ("na dany czas") is already covered: today, tomorrow, weekend, 7 days, a custom range, part of day and an hour window — public/index.html and public/app.js.
- Events found on several sites are already merged into one card with all links — the merge function in src/aggregate.js.

## Open Questions / Risks
- You have not yet chosen which extra Gdynia places to add first; the candidates already noted are Gdynia Film Centre (cinema), the City Museum, the Emigration Museum, Gdynia Arena and the Polish Dance Theatre → this sets the number of new scrapers and their order in the plan.
- You have not yet chosen what "bilety" should mean: just a "buy tickets" link on each event (done today for 3 of 5 sources), or pulling events from ticket-selling sites as well → the second adds whole new sources and more duplicate-merging risk.
- You have not yet chosen whether nearby towns outside Trójmiasto (Rumia, Reda, Wejherowo) should appear; today they slip through whatever city you pick → a filtering fix either way.
- You have not yet chosen whether you want a calendar export (adding an event to your phone calendar) → one extra endpoint and button if yes.
- If a venue changes its website, its events quietly disappear and the page still shows it as working; the status footer only flags a hard error, not zero results → a "0 events" warning and saved-page tests would catch this.
- One failed day on the regional listing site wipes out all its results for that request, because the per-day fetches are combined so that one failure fails all → switching to a combine-what-succeeded approach fixes it. (How it is built only; changes nothing the user sees beyond fewer gaps.)
- The first load for a new range can take tens of seconds, because the regional site is fetched per category, per day, per city, up to 6 pages each → only the Gdynia week is pre-warmed at startup.
- How tests are written (Node's built-in test runner with saved HTML pages) is a build choice only; it changes nothing the app does.

---

## Summary

The project is a small, working, dependency-free Node 20+ aggregator. It scrapes trojmiasto.pl plus four Gdynia venues (Teatr Muzyczny, Teatr Miejski, Teatr Gdynia Główna, GCK/Konsulat Kultury), caches results on disk for 3 hours, merges duplicates and serves a Polish single-page UI with date, part-of-day, city, category, kids, tickets-only and search filters. Gaps against the task are coverage (more Gdynia venues, ticket sources), robustness of regex scrapers, a few small server bugs, and no tests at all.

---

## Files Identified

### Primary Files

**C:\Users\rygie\projects\kultura-trojmiasto\src\aggregate.js** (113 lines)
- Orchestrates all sources in parallel, disk cache (3h TTL, `data/cache.json`), per-source status, duplicate merge (`titlesMatch`, `merge`), date filter and sort.
- Every new source is registered here (`VENUE_SOURCES`).

**C:\Users\rygie\projects\kultura-trojmiasto\src\sources\trojmiasto.js** (~7 KB)
- Regional listing parser (JSON-LD Event/Article), per category x day x city, paginated up to 6 pages; exports `meta`, `CITY_SLUGS`, `fetchRange(days, cities, cache)`.
- Uses `Promise.all` over the day/city pool, so one failed fetch fails the whole source for that request.

**C:\Users\rygie\projects\kultura-trojmiasto\src\sources\muzyczny.js**, **miejski.js**, **gdyniaGlowna.js**, **gck.js** (1.3-1.8 KB each)
- One regex HTML parser per Gdynia venue; contract `meta`, pure `parse(html)`, `fetchAll()`.
- Ticket links only from muzyczny (bilety.muzyczny.org) and miejski (bilety.miejskigdynia.pl); gdyniaGlowna flags school/reservation shows as `closed`; gck infers year and has images.

**C:\Users\rygie\projects\kultura-trojmiasto\server.js** (52 lines)
- `GET /api/events` (from/to, max 31 days, cities, refresh) and static files from `public/`; pre-warms Gdynia 7 days on start.

**C:\Users\rygie\projects\kultura-trojmiasto\public\app.js** (~11 KB)
- All client logic: `rangeFor`, `load` (stale-response guard via reqId), `matches`, `timeOk`, `render`, `card`; preferences in localStorage `kultura-prefs`.

**C:\Users\rygie\projects\kultura-trojmiasto\src\util.js** (~4 KB)
- Fetch with User-Agent, entity decode, Europe/Warsaw date helpers, Polish month maps, `normTitle`, `mapCategory`, `normTime`, `pool` concurrency limiter.

### Related Files

**C:\Users\rygie\projects\kultura-trojmiasto\public\index.html** (~2.9 KB) - UI shell: chips Teraz/Dziś/Jutro/Weekend/7 dni/Zakres…, part of day, cities, categories, search, toggles, sources footer.
**C:\Users\rygie\projects\kultura-trojmiasto\public\style.css** (~5 KB) - styling.
**C:\Users\rygie\projects\kultura-trojmiasto\scripts\check-sources.js** (~1.2 KB) - live smoke check (`npm run check`), prints OK/PUSTO/BŁĄD per source, exit 1 on failure. The only verification in the project.
**C:\Users\rygie\projects\kultura-trojmiasto\package.json** - ESM, scripts `start`, `check`, engines node >=20, no dependencies.
**C:\Users\rygie\projects\kultura-trojmiasto\README.md** - Polish readme with source table and the list of planned ideas.
**C:\Users\rygie\projects\kultura-trojmiasto\data\cache.json** (~520 KB) - runtime cache, git-ignored; ~1100 real scraped events at inspection.

---

## Current Functionality

1. Browser loads `public/index.html`; `app.js` computes a date range from the chosen chip and calls `/api/events?from&to&cities`.
2. `server.js` validates dates (swap if reversed, clamp to 31 days), filters cities against `CITY_SLUGS` (default gdynia), calls `getEvents`.
3. `getEvents` runs trojmiasto.pl and the four venue scrapers in parallel, each wrapped by `runSource` (errors become `[]` plus a status entry). Venue results are cached under `venue:<id>`, regional results under `trojmiasto:<city>:<date>`.
4. Venue events are dropped when Gdynia is not selected; all events are filtered to the date range, merged (key `date|time|city`, title substring match of at least 5 characters, venue sources win over trojmiasto.pl), numbered and sorted.
5. Client filters by category, kids, tickets-only, hide closed, city, search and time window; untimed and multi-day events go to an "ongoing" box; cards show a "Bilety" button when `ticketUrl` exists.

### Key Components/Functions
- **getEvents** (aggregate.js): the single entry point for data.
- **merge / titlesMatch** (aggregate.js): cross-source deduplication heuristic.
- **runSource** (aggregate.js): error isolation and per-source status.
- **fetchRange** (trojmiasto.js): multi-day, multi-city regional scraping.
- **matches / timeOk / render / card** (app.js): client filtering and rendering.

### Data Flow
Sites -> source parsers -> normalized event objects (source, title, date, time, endTime, venue, city, category, kids, price, url, ticketUrl, image, cancelled, closed…) -> disk cache -> merge -> JSON API -> client-side filters -> cards.

---

## Dependencies

### Imports (What This Depends On)
- Node built-ins only: `node:http`, `node:fs`, `node:path`, global `fetch`, `AbortSignal.timeout`, `Intl` (Europe/Warsaw).
- External websites: trojmiasto.pl, muzyczny.org, miejskigdynia.pl, teatrgdyniaglowna.pl, gck.gdynia.pl. Their HTML layout is the real dependency.

### Consumers (What Depends On This)
- **server.js**: uses `getEvents`, `CITY_SLUGS`, date helpers.
- **public/app.js**: consumes the `/api/events` response shape (`events`, `sources`, `today`, `from`, `to`, `cities`).
- **scripts/check-sources.js**: calls source fetchers directly.

**Consumer Count**: 3 files
**Impact Scope**: Low-Medium - single API and small module graph, but the event object shape is shared by every parser, the merge and the UI.

---

## Test Coverage

### Test Files
- None. `scripts/check-sources.js` is a live smoke check, not a test suite.

### Coverage Assessment
- **Test count**: 0
- **Gaps**: every parser, `titlesMatch`/`merge`, `mapCategory`, year inference in gck, date helpers, API parameter handling, client filters. No lint, no CI.

---

## Coding Patterns

### Naming Conventions
- **Functions/variables**: English camelCase (`getEvents`, `fetchRange`, `normTitle`).
- **Files**: mixed; sources named after the venue (`gdyniaGlowna.js`, `gck.js`).
- **UI text and comments**: Polish.

### Architecture Patterns
- **Style**: functional ES modules, one module per source with `meta` + pure `parse(html)` + `fetchAll()`.
- **State Management**: server - in-memory store mirrored to one JSON file; client - plain module state plus localStorage.
- **Formatting**: 2-space indent, semicolons, single quotes; ISO dates in Warsaw local time; times normalized to HH:MM.

---

## Complexity Assessment

| Factor | Value | Level |
|--------|-------|-------|
| File Size | largest ~11 KB (app.js); server modules under 120 lines | Low |
| Dependencies | 0 npm, Node built-ins, 5 external sites | Low (code) / Medium (external) |
| Consumers | 3 | Medium |
| Test Coverage | 0 tests | High |

### Overall: Moderate
The code is small and clearly structured, but the work depends on external HTML that can change at any time and nothing tests it.

---

## Key Findings

### Strengths
- Working end-to-end app with real data (~1100 events) and Gdynia-first defaults.
- Clean, repeatable source contract; adding a venue is one file plus one list entry.
- Per-source error isolation and a status footer; cache keeps repeat loads fast.
- Time-based selection ("na dany czas") already rich: Teraz, Dziś, Jutro, Weekend, 7 dni, Zakres…, part of day, hour window.

### Concerns
- Regex scrapers fail silently on layout changes (footer shows an error only when `ok` is false, not when count is 0).
- `Promise.all` in trojmiasto.js `fetchRange`: one failed day/city drops the whole regional source.
- server.js line 28: `c in CITY_SLUGS` accepts prototype keys such as `constructor`; should be `Object.hasOwn`.
- server.js line 37: static files are read as utf8 and `TYPES` lacks png/jpg/ico/webp, so binary assets would be corrupted.
- Paths `path.resolve('public')` and `path.resolve('data', 'cache.json')` depend on the working directory.
- Cache is one unbounded file; `refresh=1` clears everything for all users.
- City filter does not exclude towns outside the three cities.
- Dedup heuristic may over- or under-merge.
- Ticket links missing for Teatr Gdynia Główna and GCK.

### Opportunities
- New Gdynia sources: GCF cinema (JS-rendered page; may need a JSON endpoint), Muzeum Miasta Gdyni, Muzeum Emigracji, Gdynia Arena, Polski Teatr Tańca.
- Saved-HTML fixtures with `node --test` for each parser and for merge.
- `.ics` calendar export.
- Warn in the UI when a source returns 0 events.

---

## Impact Assessment

- **Primary changes**: new files in `src/sources/`, `src/aggregate.js` (registration, possibly merge tweaks), `src/sources/trojmiasto.js` (allSettled), `server.js` (hasOwn, MIME/binary, paths, optional .ics route).
- **Related changes**: `public/app.js` and `public/index.html` (zero-count warnings, ticket display, calendar button, city filter), `README.md` source table, `scripts/check-sources.js`.
- **Test updates**: new test folder with HTML fixtures; `npm test` script in package.json.

### Risk Level: Medium
The app is small and has few consumers, but scrapers depend on external sites, there are no tests, and changes to the shared event shape or merge affect every card.

---

## Recommendations

This is a modify-existing task.

1. **Keep the architecture**: plain Node ESM, one parser per source, aggregate/merge/cache. No framework.
2. **Add sources one by one** as `src/sources/<name>.js` with `meta`/`parse`/`fetchAll`, registered in `VENUE_SOURCES`; give each a saved HTML fixture and a parser test. Check first whether a site exposes JSON-LD or a JSON API before writing regexes (especially GCF, which renders with JS).
3. **Harden what exists**: `Promise.allSettled` in `fetchRange`; treat 0 events as a warning in the status footer; `Object.hasOwn` in server.js; binary-safe static serving with a fuller MIME table; `import.meta.url`-based paths.
4. **Tickets**: extend `ticketUrl` coverage for existing venues first; treat ticket-platform scraping as a separate, optional source once the choice is made.
5. **Optional extras**: `.ics` export route; stricter city filter; server-side category filter only if payload size becomes a problem.
6. **Testing**: `node --test` (built-in, keeps zero dependencies) covering parsers, `titlesMatch`/`merge`, `mapCategory`, year inference; keep `npm run check` as the live check.

---

## Next Steps

Run gap analysis against the task, and ask the person the open choices above (which venues, what "bilety" means, nearby towns, calendar export) before writing the specification.
