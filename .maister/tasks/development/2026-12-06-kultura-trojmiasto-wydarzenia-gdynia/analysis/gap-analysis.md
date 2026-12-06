# Gap Analysis: Kultura Trójmiasto – cultural events app, Gdynia first

## TL;DR
The app already works and already lets you pick a time; what is missing is more places, events from ticket-selling sites, a hidden-by-default "Okolice" switch, and getting it online.
Ticket sites cover all of Trójmiasto, so the app can no longer assume every extra source is in Gdynia.
Four choices are still open: which new Gdynia places, which ticket sites, where it runs online, and whether to add "add to calendar".

## Key Decisions
- Build on the existing plain Node app with no framework and no added libraries — the project lists no dependencies and the earlier answer chose to build on it.
- Each new place or ticket site is one small reader plugged into the existing list — that is how all five current sources are built.
- Picking a time is already done (now, today, tomorrow, weekend, 7 days, a range, part of day, hour window) — the existing page and its script.
- Events from ticket sites must each carry their own city and be filtered by it, unlike today's venue sources, which are dropped whenever Gdynia is not chosen — the current combining code assumes every venue is in Gdynia.
- Nearby towns are already recognised by the regional reader but nothing hides them; the "Okolice" switch adds that filter — your earlier answer plus the regional reader's town list.
- The page already fits a phone screen (mobile viewport and a narrow-screen layout), so going online needs hosting work, not a redesign — the page head and stylesheet.
- Tests use Node's own test runner with saved copies of each site's page, so no library is added — the project's no-dependency setup.

## Open Questions / Risks
- You have not yet chosen which ticket sites to read; some may block automated reading and show nothing → the specification lists the sites and shows an "empty source" warning in the footer.
- Once online, anyone can press "Odśwież dane ze stron" and make the app re-read every site for everyone, which is slow and can get the app blocked → the specification decides who may force a refresh.
- You have not yet chosen where the app runs online; free hosting often sleeps and wipes its disk, so the first visit can take tens of seconds and the saved events vanish → the hosting choice below.
- Polski Teatr Tańca is a Poznań company, not a Gdynia venue; a reader for its site would mostly return shows outside Trójmiasto → the venue choice below.
- Gdynia Film Centre loads its programme with scripts, so its reader may need a hidden data address rather than reading the page → the plan checks this before building it.
- A site redesign silently empties its reader while the footer still shows a tick → saved-page tests plus a "0 events" warning.
- Ticket-site events duplicate venue events under slightly different titles, so the merge may show the same play twice or join two different ones → merge tests with real examples.

## Summary
- **Risk Level**: Medium
- **Estimated Effort**: Medium-High
- **Detected Characteristics**: modifies_existing_code, creates_new_entities, involves_data_operations (read-only ingestion), ui_heavy

## Task Characteristics
- Has reproducible defect: no (small server bugs exist but the task does not report a failure)
- Modifies existing code: yes
- Creates new entities: yes (new source readers, Okolice filter, optional calendar export, deployment)
- Involves data operations: yes (read-only: scraping, caching, merging; no user-created data)
- UI heavy: yes (new toggle, warnings, ticket display, optional calendar button, phone use)

## Gaps Identified

### Missing Features
- **More Gdynia venues**: only 4 venue readers exist (`src/aggregate.js` `VENUE_SOURCES = [muzyczny, miejski, gdyniaGlowna, gck]`); README "Pomysły na dalej" lists GCF, Muzeum Miasta Gdyni, Muzeum Emigracji, Gdynia Arena, Polski Teatr Tańca.
- **Ticket-site sources**: none exist; operator chose to ingest events from ticket-selling sites (clarifications-tickets; examples named: Ebilet, Biletyna).
- **"Okolice" toggle**: no UI control and no filter. `src/sources/trojmiasto.js:8` recognises Rumia, Reda, Wejherowo, Pruszcz Gdański, Kosakowo, Żukowo; `public/app.js:105` only rejects Gdynia/Sopot/Gdańsk that are not chosen, so other towns always pass.
- **Calendar export (.ics)**: absent (README idea only).
- **Deployment**: no hosting config, `path.resolve('public')` / `path.resolve('data','cache.json')` depend on the working directory; `PORT` env already honoured.
- **Tests**: zero; only the live `npm run check`.

### Incomplete Features
- **Ticket links**: `ticketUrl: null` hard-coded in `src/sources/gck.js:33` and `src/sources/gdyniaGlowna.js:35`; present for muzyczny, miejski, trojmiasto.pl.
- **Source health**: footer (`public/app.js:190-191`) shows an error only when `ok === false`; a source returning 0 events shows a tick.
- **Regional source resilience**: `fetchRange` combines per-day/per-city results so one failure fails the whole source for that request.

### Behavioral Changes Needed
- **City handling for non-Gdynia sources**: `src/aggregate.js` drops all venue results when Gdynia is not selected ("źródła instytucji są wszystkie w Gdyni"). Ticket sites span all cities, so they need per-event city and filtering by the chosen cities and the Okolice switch.
- **Public refresh**: `#refresh` button (`public/index.html:81`) calls `refresh=1`, which runs `cache.clear()` for everyone; acceptable on a laptop, not online.
- **Server hardening for public exposure**: `c in CITY_SLUGS` accepts prototype keys (`server.js`); static files read as utf8 with a short MIME table (binary assets corrupted).

## User Journey Impact Assessment

| Dimension | Current | After | Assessment |
|-----------|---------|-------|------------|
| Reachability | localhost only | public URL, phone browser | ✅ (needs hosting) |
| Discoverability | filters on one page 8/10 | Okolice toggle beside city chips 8/10; calendar button on card 8/10 | ✅ if placed in existing chip rows |
| Flow Integration | choose time → filter → card → Bilety | same, more events and more Bilety buttons | ✅ additive |
| Multi-persona | single user | single public user type, no accounts | ⚠️ refresh must not be a public power |

Change type: additive (new sources, toggle, export) with a few modificative changes (city logic, refresh, footer status). Compatibility: moderate — the `/api/events` shape is consumed only by the app's own page.

## Data Lifecycle Analysis

### Entity: Event (scraped, read-only)

| Operation | Backend | UI | Access | Status |
|-----------|---------|-----|--------|--------|
| CREATE (ingest) | source readers + cache (`src/sources/*`, `aggregate.js`) | n/a — users never create events | n/a | ✅ by design |
| READ | `GET /api/events` | cards, ongoing box (`public/app.js` render/card) | main page | ✅ |
| UPDATE (refresh) | `refresh=1` → `cache.clear()`; 3 h TTL | "Odśwież dane ze stron" button | anyone | ⚠️ needs restriction once public |
| DELETE | cache expiry only | n/a | n/a | ✅ by design |

**Completeness**: 100% for a read-only aggregator (users are not meant to create events).
**Orphaned Operations**: none.
**Missing Touchpoints**: ticket links for GCK and Teatr Gdynia Główna; calendar export (if chosen); "source empty" status.

### Entity: User preferences (localStorage `kultura-prefs`)
Cities and categories saved and restored; the Okolice switch must be added to the saved set.

## New Capability Analysis

### Integration Points
- `src/aggregate.js` `VENUE_SOURCES` — register each new venue reader.
- `src/aggregate.js` `getEvents` — city filtering of non-Gdynia sources (ticket sites), Okolice flag.
- `src/aggregate.js` `merge` / `titlesMatch` — ticket-site duplicates; source priority (venue > ticket site > trojmiasto.pl).
- `server.js` — `okolice` parameter, optional `/api/event.ics` route, refresh restriction, `hasOwn`, binary-safe static, `import.meta.url` paths.
- `public/index.html` + `public/app.js` — Okolice chip beside city buttons, filter at line ~105, prefs, footer status (0-count warning), calendar button on card.
- `scripts/check-sources.js` — include new sources.
- `README.md` — source table.
- `package.json` — `test` script.

### Patterns to Follow
- `src/sources/muzyczny.js` / `miejski.js`: `meta` + pure `parse(html)` + `fetchAll()`, with ticket link extraction.
- `src/sources/trojmiasto.js`: JSON-LD parsing (prefer JSON-LD or a JSON endpoint over regex where a site offers one).
- `runSource` for per-source error isolation and status.

### Architectural Impact: Medium
New files only for sources; the one structural change is that "extra sources" are no longer all-Gdynia, plus deployment concerns (persistent cache, background refresh instead of scraping on a visitor's request).

## Issues Requiring Decisions

### Critical (Must Decide Before Proceeding)
1. **Which Gdynia places to add** (`scope-venues`): five candidates; Polski Teatr Tańca is a Poznań company, so it is not a Gdynia venue.
   - Options: the four Gdynia places (Film Centre cinema, City Museum, Emigration Museum, Gdynia Arena) / all five including Polski Teatr Tańca / only the cinema and the two museums
   - Recommendation: the four Gdynia places, because they are all in Gdynia; Polski Teatr Tańca's Trójmiasto shows reach the app through the listing and ticket sites anyway.
2. **Which ticket-selling sites to read** (`scope-ticket-sites`): you chose ticket-site events but not which sites.
   - Options: Ebilet and Biletyna / Ebilet, Biletyna, Eventim and Kupbilecik / only Ebilet to start
   - Recommendation: Ebilet and Biletyna, because you named them and two sites keep the duplicate risk and blocking risk manageable; more can follow the same pattern.
3. **Where the app runs online** (`scope-hosting`): running online needs a host; free plans sleep and wipe saved events.
   - Options: a small paid always-on server (a few złoty a month, saved events kept, fast first visit) / a free hosting plan (no cost, first visit after a quiet spell can take tens of seconds, saved events lost on restart) / a free plan with a paid storage add-on
   - Recommendation: a small paid always-on server, because the app reads sites slowly and a sleeping host would make most phone visits slow.

### Important (Should Decide)
1. **Calendar export** (`scope-ics`): add an "add to calendar" button on each event card.
   - Options: yes / no
   - Default: yes
   - Rationale: small addition and very useful when browsing on a phone.
2. **Who may force a refresh online** (`scope-refresh`): today anyone pressing the refresh button re-reads every site for everyone.
   - Options: remove the button and refresh automatically every few hours / keep the button but limit it to once every few minutes / keep it as it is
   - Default: remove the button and refresh automatically
   - Rationale: a public button lets any visitor slow the app and risk getting it blocked by the sites.
3. **Ticket links for Teatr Gdynia Główna and the culture centre** (`scope-ticket-links-existing`): their cards have no "Bilety" button today.
   - Options: add ticket links where their sites have them / leave as is
   - Default: add them
   - Rationale: tickets are part of what you asked for and these are two of the main Gdynia venues.
4. **What the page shows when a source returns nothing** (`scope-empty-source`):
   - Options: a warning next to that source in the footer / no change
   - Default: a warning in the footer
   - Rationale: ticket sites and redesigned pages can go silent; today the footer still shows a tick.

## Recommendations
- Keep the zero-dependency Node architecture; add readers one by one, each with a saved-page fixture test.
- Add a per-source `cities`/scope notion so ticket-site events are filtered by city; Gdynia venues keep current behaviour.
- Implement Okolice as a server/query flag plus a chip in the city row, saved in preferences, default off.
- Switch the regional reader to combine what succeeded; add the 0-count warning.
- For online use: background refresh on a timer, cache path from the module location, binary-safe static serving, `Object.hasOwn` for cities.
- Order: hardening and tests → Okolice → existing ticket links → new Gdynia venues → ticket sites → calendar export → deployment.

## Risk Assessment
- **Complexity Risk**: Medium — many independent small readers; GCF may need a hidden JSON endpoint.
- **Integration Risk**: Medium-High — external sites may block or change; ticket sites raise duplicate-merge risk.
- **Regression Risk**: Medium — no tests today; city logic and merge changes affect every card.
