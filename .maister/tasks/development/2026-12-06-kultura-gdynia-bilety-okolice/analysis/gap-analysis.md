# Gap Analysis: Kultura Trójmiasto – cultural events app, Gdynia first

## TL;DR
The app already works and already lets you pick a time; the earlier findings still match the code exactly.
What remains is the agreed list: four Gdynia places, five ticket sites, an "Okolice" switch, "add to calendar", ticket links, an empty-source warning, a slowed-down refresh button, and getting it online for free.
One new choice is open: what you see on your phone when the free host has been asleep and the app is still reading the sites.

## Key Decisions
- Build on the existing plain Node app, no framework, no added libraries, one reader file per source — your earlier answer, and the code still has no dependencies.
- Read events from Ebilet, Biletyna, Eventim, Kupbilecik and Alebilet — your earlier answer.
- Rumia, Reda, Wejherowo, Pruszcz Gdański, Kosakowo and Żukowo stay hidden unless "Okolice" is on — your earlier answer.
- Events from ticket sites in towns outside Trójmiasto and that six-town list are dropped — the task asks for Trójmiasto and your Okolice answer names the only extra towns.
- Run online on a free hosting plan, usable on a phone — your earlier answer; the page already has a phone layout.
- Add Gdyńskie Centrum Filmowe, Muzeum Miasta Gdyni, Muzeum Emigracji and Gdynia Arena, not Polski Teatr Tańca — your earlier answer.
- Every event gets an "add to calendar" button — your earlier answer.
- The refresh button stays but works at most once every few minutes — your earlier answer.
- Ticket links are added for Teatr Gdynia Główna and the culture centre where their sites give them — your earlier answer.
- A source that returns no events shows a warning in the footer — your earlier answer.
- Ticket-site events keep their own city and obey the city choice, unlike today's venue sources, which are all treated as Gdynia — the combining code assumes every venue is in Gdynia.
- Picking a time is already done (now, today, tomorrow, weekend, 7 days, a range, part of day, hour window) — the existing page and its script.

## Open Questions / Risks
- You have not yet chosen what a phone visitor sees after the free host has slept: today the page waits, possibly 30–60 seconds, and then shows everything at once → the decision below; the specification shapes the page and the server around it.
- On a free host the saved events are lost at every restart, so after each sleep every site is read again → the specification decides whether they are kept anywhere else (a build choice, below).
- Some of the five ticket sites may block automated reading or load their listings with scripts, and would then show nothing → planning checks each one first; the footer warning shows it to you.
- Five ticket sites will repeat the same shows under slightly different titles, so the same play may appear twice or two different ones may be joined → the specification sets merge rules and tests use real examples.
- Gdyńskie Centrum Filmowe loads its programme with scripts, so its reader may need a hidden data address → planning checks this before building it.
- A site redesign silently empties its reader → saved-page tests plus the footer warning.
- With nothing tested today, changing the city logic or the merge can break every card unnoticed → tests are added before those changes.

## Summary
- **Risk Level**: Medium
- **Estimated Effort**: High (about 9 new readers plus filtering, calendar, hosting and tests)
- **Detected Characteristics**: modifies_existing_code, creates_new_entities, involves_data_operations (read-only ingestion), ui_heavy

## Task Characteristics
- Has reproducible defect: no (small server weaknesses exist, but the task reports no failure)
- Modifies existing code: yes
- Creates new entities: yes (new source readers, Okolice filter, calendar export, rate-limited refresh, deployment setup)
- Involves data operations: yes (read-only: scraping, caching, merging; users create no data)
- UI heavy: yes (Okolice chip, calendar button, footer warnings, refresh feedback, phone use)

## Codebase Context

**Primary language**: JavaScript (Node 20+, ES modules on the server; plain browser script on the client). No dependencies, no build step, no tests. UI text and comments in Polish, identifiers in English camelCase, 2-space indent, semicolons, single quotes.

**Key files** (all verified 2026-12-06, unchanged from the earlier run):
- `C:\Users\rygie\projects\kultura-trojmiasto\server.js` (51 lines) – `GET /api/events` (from/to, max 31 days, cities, `refresh=1`), static files from `public/`, pre-warms Gdynia 7 days at start. `PORT` env honoured (line 8); `path.resolve('public')` depends on the working directory (line 9); `c in CITY_SLUGS` accepts prototype keys (line 28); static files read as utf8 with a 4-type MIME table (lines 11, 37).
- `C:\Users\rygie\projects\kultura-trojmiasto\src\aggregate.js` (112 lines) – `VENUE_SOURCES = [muzyczny, miejski, gdyniaGlowna, gck]` (line 10); disk cache, 3 h TTL, `path.resolve('data','cache.json')` (line 14); `runSource` sets `ok:true` even for 0 events (lines 39–50); `merge`/`titlesMatch` with key `date|time|city`, only "trojmiasto last" priority (line 74); `refresh` runs `cache.clear()` for everyone (line 99); venue results dropped unless Gdynia is chosen (line 107).
- `C:\Users\rygie\projects\kultura-trojmiasto\src\sources\trojmiasto.js` – JSON-LD reader; town list incl. Rumia, Reda, Wejherowo, Pruszcz Gdański, Kosakowo, Żukowo (line 8); `CITY_SLUGS` only gdynia/sopot/gdansk (line 11); `fetchRange` via `pool`, which uses `Promise.all`, so one failed day/city fails the whole source.
- `C:\Users\rygie\projects\kultura-trojmiasto\src\sources\muzyczny.js`, `miejski.js` – venue readers with ticket links (`bilety.muzyczny.org`, `bilety.miejskigdynia.pl`).
- `C:\Users\rygie\projects\kultura-trojmiasto\src\sources\gdyniaGlowna.js` (line 35) and `gck.js` (line 33) – `ticketUrl: null` hard-coded.
- `C:\Users\rygie\projects\kultura-trojmiasto\src\util.js` – `fetchText` (User-Agent, 25 s timeout), Warsaw date helpers, month maps, `normTitle`, `mapCategory`, `inferYear`, `pool`.
- `C:\Users\rygie\projects\kultura-trojmiasto\public\app.js` – `load` (reqId guard, loading text), `matches` city filter only rejects unchosen Gdynia/Sopot/Gdańsk, so other towns always pass (line 105); `card` (Bilety button line 144); footer status shows only ok/error (lines 190–191); prefs save only cities and cats (line 205); `#refresh` → `load(true)` (line 244).
- `C:\Users\rygie\projects\kultura-trojmiasto\public\index.html` – city chips (lines 49–53), toggles row (61–66), footer with sources and refresh button (79–82); viewport meta present.
- `C:\Users\rygie\projects\kultura-trojmiasto\public\style.css` – `@media (max-width: 640px)` phone layout (line 86).
- `C:\Users\rygie\projects\kultura-trojmiasto\scripts\check-sources.js` – live check `npm run check`, hard-coded source list.
- `C:\Users\rygie\projects\kultura-trojmiasto\package.json` – scripts `start`, `check`; no `test`; engines node >=20.
- `C:\Users\rygie\projects\kultura-trojmiasto\README.md` – source table and "Pomysły na dalej" list.

**Patterns to follow**:
- Source module contract: `export const meta = { id, name, url }`, pure `export function parse(html)`, `export async function fetchAll()` (see `muzyczny.js`, with ticket-link extraction); register in `VENUE_SOURCES` and in `scripts/check-sources.js`.
- Prefer JSON-LD or a JSON endpoint over regex where a site offers one (`trojmiasto.js` `parseLd`).
- Normalized event object: `source, title, date, time, endTime, venue, stage, address, city, category, rawCategory, kids, price, url, ticketUrl, image, note, closed, cancelled, multiDay, startDate, endDate`.
- Error isolation and status through `runSource`; caching through the `cache` object (`get`/`set`).
- Client: module state + `render()`; chips as `<button data-…>` inside `.chips`; prefs in localStorage `kultura-prefs`; HTML escaped with `esc`.
- Tests: Node's built-in `node --test` with saved HTML fixtures (keeps zero dependencies).

## Gaps Identified

### Missing Features
- **Four new Gdynia places**: no readers for Gdyńskie Centrum Filmowe, Muzeum Miasta Gdyni, Muzeum Emigracji, Gdynia Arena (`VENUE_SOURCES` has four entries; README lists them as ideas).
- **Five ticket-site readers**: none exist (Ebilet, Biletyna, Eventim, Kupbilecik, Alebilet).
- **"Okolice" switch**: no control, no filter, no saved preference (`app.js:105`, `app.js:205`).
- **Add to calendar (.ics)**: absent everywhere (no route, no button; README idea only).
- **Online deployment**: no hosting config; paths depend on the working directory; no host-agnostic start notes.
- **Tests**: none; no `npm test`.

### Incomplete Features
- **Ticket links**: missing for Teatr Gdynia Główna (`gdyniaGlowna.js:35`) and GCK (`gck.js:33`).
- **Source health**: a source with 0 events shows a tick (`aggregate.js` `runSource`, `app.js:190–191`).
- **Regional reader resilience**: `pool` → `Promise.all`; one failed day/city drops all trojmiasto.pl results for the request.

### Behavioral Changes Needed
- **City handling for multi-city sources**: from "venue sources are all Gdynia, drop them unless Gdynia is chosen" (`aggregate.js:107`) to per-event city filtering by chosen cities plus Okolice, with events outside Trójmiasto+Okolice dropped. Gdynia venues keep current behaviour.
- **Merge priority**: from "trojmiasto.pl last" to venue > ticket site > trojmiasto.pl, keeping the venue's title/time and collecting every ticket link.
- **Refresh**: from "clears the whole cache for everyone, any time" to "at most once every few minutes" (server-enforced, since anyone online can call the API), with feedback when the button is pressed too soon.
- **Server hardening for public use**: `Object.hasOwn` for cities, binary-safe static serving with a fuller MIME table, module-relative paths.

## User Journey Impact Assessment

| Dimension | Current | After | Assessment |
|-----------|---------|-------|------------|
| Reachability | localhost only | public address, phone browser | ✅ (needs free host setup) |
| Discoverability | filters on one page, 8/10 | Okolice chip in the "Gdzie" row 8/10; calendar button on each card 8/10; footer warnings 6/10 | ✅ |
| Flow Integration | choose time → filter → card → Bilety | same flow, more events, more Bilety buttons, calendar button | ✅ additive |
| Multi-persona | one local user | anonymous public visitors, no accounts | ⚠️ refresh limited by the server; first visit after sleep is slow |

Change type: additive with some modificative changes (city logic, merge priority, refresh, footer status). Compatibility: moderate — `/api/events` is consumed only by the app's own page and `check-sources.js`.

## Data Lifecycle Analysis

### Entity: Event (scraped, read-only)

| Operation | Backend | UI | Access | Status |
|-----------|---------|-----|--------|--------|
| CREATE (ingest) | `src/sources/*` + `cache.set` | n/a — users never create events | n/a | ✅ by design |
| READ | `GET /api/events` (`server.js:22`) | cards, ongoing box (`app.js` `render`/`card`) | main page | ✅ |
| UPDATE (refresh) | `refresh=1` → `cache.clear()` (`aggregate.js:99`); 3 h TTL | "Odśwież dane ze stron" (`index.html:81`) | any visitor | ⚠️ unlimited today; agreed to limit |
| DELETE | cache expiry only | n/a | n/a | ✅ by design |
| EXPORT (calendar) | none | none | none | ❌ agreed to add |

**Completeness**: 100% for a read-only aggregator; the calendar export is an agreed new capability, not an orphan.
**Orphaned Operations**: none.
**Missing Touchpoints**: none beyond the agreed ones (ticket links for GCK and Teatr Gdynia Główna, calendar button, empty-source warning).

### Entity: User preferences (localStorage `kultura-prefs`)
Cities and categories saved and restored; the Okolice switch must join the saved set (default off).

## New Capability Analysis

### Integration Points
- `src/aggregate.js` `VENUE_SOURCES` / a new ticket-source list – register 4 venue and 5 ticket readers.
- `src/aggregate.js` `getEvents` – per-event city filtering for multi-city sources, Okolice flag, drop events outside the region.
- `src/aggregate.js` `merge` / `titlesMatch` – priority venue > ticket > trojmiasto.pl; ticket-site duplicates.
- `src/aggregate.js` `runSource` – empty-source status.
- `src/aggregate.js` cache – module-relative path; refresh throttle; background refresh.
- `server.js` – `okolice` parameter, `.ics` route (or client-generated file), refresh throttle response, `Object.hasOwn`, binary-safe static, module-relative `public` path.
- `public/index.html` + `public/app.js` – Okolice chip in `#cities`, filter at `matches` (line ~105), prefs, calendar button in `card`, footer warning, refresh feedback, slow-start message.
- `src/sources/trojmiasto.js` – combine what succeeded instead of failing all.
- `scripts/check-sources.js`, `README.md`, `package.json` (`test` script).

### Patterns to Follow
See Codebase Context above.

### Architectural Impact: Medium
New files for readers; one structural change (extra sources are no longer all-Gdynia) and deployment concerns (sleeping host, disk lost on restart, background refresh does not run while asleep).

## Issues Requiring Decisions

### Critical (Must Decide Before Proceeding)
None. Every scope question from the earlier run is answered.

### Important (Should Decide)
1. **What the phone shows after the free host has slept** (`scope-cold-start`): a free host stops the app after a quiet spell; the next visit wakes it and every site has to be read again, which can take 30–60 seconds.
   - Options: show what is ready within a few seconds (the Gdynia places) and add the rest as it arrives, with a "still loading" note / wait and show everything at once, with a "loading, this can take up to a minute" message (today's behaviour)
   - Default: show what is ready first and add the rest as it arrives
   - Rationale: on a phone a blank minute looks broken; the Gdynia places are read in a few seconds and are what you care about most.
2. **Whether saved events survive a restart of the free host** (`hosting-cache-store`, addressee: technical): the free plan wipes the app's disk on every restart.
   - Options: keep events only on the app's own disk and re-read after each restart / also keep a copy in a free external store reached over its web address, so a restart starts from the last copy
   - Default: keep them on the app's own disk only
   - Rationale: no extra account or service; the slow first visit is handled by the choice above.

## Recommendations
- Keep the zero-dependency Node architecture; add readers one by one, each with a saved-page fixture and a `node --test` parser test; check each ticket site and GCF for JSON-LD or a JSON endpoint before writing regexes.
- Add a per-source scope (single-city venue vs multi-city ticket site) so filtering by city and Okolice works server-side and client-side.
- Implement Okolice as a chip in the "Gdzie" row, saved in preferences, default off; drop events outside Trójmiasto + the six towns.
- Generate `.ics` per event (Europe/Warsaw times, default 2 h duration when no end time).
- Throttle refresh on the server (global, a few minutes), and show the remaining wait in the page.
- Switch the regional reader to combine what succeeded; add the empty-source warning.
- For hosting: module-relative paths, `PORT`, binary-safe static, `Object.hasOwn`; document the free-host setup in the README.
- Order: hardening and tests → Okolice and city scope → existing ticket links + empty-source warning → refresh throttle → new Gdynia venues → ticket sites → calendar → deployment.

## Risk Assessment
- **Complexity Risk**: Medium — many small independent readers; GCF and some ticket sites may need hidden data addresses.
- **Integration Risk**: Medium-High — external sites may block or change; five ticket sites raise duplicate-merge risk; free host sleeps and loses its disk.
- **Regression Risk**: Medium — no tests today; city logic and merge changes affect every card.
