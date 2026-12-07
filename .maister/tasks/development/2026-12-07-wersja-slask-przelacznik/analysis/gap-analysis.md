# Gap Analysis: Wersja Śląsk – przełącznik regionu

## TL;DR
Right now the whole app is built for one region only: its city list, its sources, its name and its colour.
A Silesia version is doable on the same server. The five ticket sites already look events up by city, so they can cover Katowice, Tychy and the other cities straight away.
There is no Silesian site like trojmiasto.pl, and every venue reader would be new work, so choose a first-version scope and the yellow shade (white text on yellow is hard to read).

## Key Decisions
- The switch can work in the browser. The app runs on a live server that collects events when they are requested, with no prebuilt data files, so switching is just a different request. Settled by the server code and the aggregator.
- The search box needs no new code. It filters the events already loaded, so it covers Silesian events once they load. Settled by the search filter in the app script.
- Every new label needs Polish and English text. Settled by the existing translations file (PL and EN for every string).

## Open Questions / Risks
- If the yellow is not chosen with care, Silesia users get an unreadable header. Today the header is white text on the accent colour, and white on yellow fails contrast → the header text colour would have to change for Silesia only.
- On the free hosting plan, users of both regions could see slower first loads and more source failures, because the server reads about twice as many pages. The ticket sites already rate-limit (the last commit added 429/503 retries) → the server cache and first-wait time may need tuning in the plan.
- You have not yet chosen how much of Silesia the first version covers. Ticket sites alone leave out small venues and free events, which goes against the project's "small places too" aim.

## Codebase Context
- Plain Node 20 (ESM) with no dependencies: one HTTP server, scrapers, and a vanilla-JS front end. Tests use `node --test`. Deployed to Render free tier as one web service.
- `src/region.js`: the single region definition (`TROJMIASTO` keys, `OKOLICE`, `REGION_TOWNS`, `canonicalCity`). Everything else imports from it.
- `src/aggregate.js`: the `SOURCE_GROUPS` registry (gdynia/gdansk/sopot/service), `getEvents({cities, okolice})`, and the venue cache key `venue:${id}`, which has no region in it.
- `src/sources/{ebilet,eventim,alebilet}.js`: `fetchAll()` loops over the imported `REGION_TOWNS`, so it is region-ready apart from the hardcoded import. `biletyna.js` and `kupbilecik.js` need per-city IDs (`CITY_IDS`).
- `src/sources/trojmiasto.js`: a listing site with Trójmiasto-only `CITY_SLUGS`, so it does not apply to Silesia.
- `server.js`: `parseCities` accepts only `TROJMIASTO` keys. The startup warm-up covers Gdynia only. The start log says "Kultura Trójmiasto".
- `public/index.html`: hardcoded brand `Kultura <span>Trójmiasto</span>`, the city chips, the Okolice chip, and the PL|EN toggle in the header (the pattern to copy for the region toggle).
- `public/app.js`: hardcoded `GROUPS`, the default `['gdynia']`, the `cityName` map, and the Trójmiasto city names in `matches()`. Preferences live in localStorage `kultura-prefs`.
- `public/i18n.js`: `page.title` ("co dziś w Gdyni?"), `okolice.title`, `grp.gdynia/gdansk/sopot` and the empty-state texts all name Trójmiasto places.
- `public/style.css`: `--accent: #0b6e8a` and `--accent-soft`, with white text on `.top` and on `.lang .on`.
- Pattern to follow: a region config module plus a source registry per group, recorded HTML/JSON fixtures per source in `test/fixtures`, and one reader test file per group.

## Summary
- **Risk Level**: Medium-High
- **Estimated Effort**: Medium for ticket sites only. High if Silesian venues are added.
- **Detected Characteristics**: modifies_existing_code, creates_new_entities, ui_heavy

## Task Characteristics
- Has reproducible defect: no
- Modifies existing code: yes
- Creates new entities: yes (a Silesia region config, possibly new source readers)
- Involves data operations: no (read-only aggregation, no CRUD)
- UI heavy: yes

## Gaps Identified
### Missing Features
- No region concept above "city". The region is a module-level constant, not a parameter.
- No Silesian city list or name spellings (Katowice, Tychy, Gliwice, Zabrze, Bytom, Sosnowiec, Chorzów, Ruda Śląska, Dąbrowa Górnicza, Siemianowice Śląskie, Mysłowice, Piekary Śląskie, Świętochłowice, Jaworzno).
- No Silesian venue readers. Realistic candidates, none checked yet: NOSPR, Filharmonia Śląska, Teatr Śląski, Spodek/MCK, Opera Śląska (Bytom), Teatr Rozrywki (Chorzów), Teatr Nowy (Zabrze), Teatr Zagłębia (Sosnowiec), Teatr Mały (Tychy), Muzeum Śląskie, Kino Kosmos, Teatr Miejski Gliwice. A possible listing site in the trojmiasto.pl role: ultramaryna.pl.
- No region toggle, no Silesia branding, no yellow theme.

### Incomplete Features
- Ticket readers search by city but read a fixed town list. They need a list passed in, and Biletyna and KupBilecik need city IDs looked up for each Silesian city.

### Behavioral Changes Needed
- `/api/events` should take a region. The cache keys and the first-wait group ("Gdynia first") must depend on the region.

## User Journey Impact Assessment
| Dimension | Current | After | Assessment |
|-----------|---------|-------|------------|
| Reachability | n/a | header toggle beside PL\|EN | OK |
| Discoverability | n/a | 8/10 if in the header | OK |
| Flow Integration | city chips | chips swap with the region | Warning: saved Trójmiasto cities must not carry over to Silesia |

## Issues Requiring Decisions
### Critical
1. **First-version Silesia coverage**
   - Options: [A] the five ticket sites only; [B] ticket sites plus 4–6 major venues; [C] B plus a Silesian listing site
   - Recommendation: A, then add venues in follow-ups. It works almost at once, and each venue reader is a separate scraper with fixtures.
2. **Which Silesian cities appear as chips**
   - Options: [A] Katowice, Gliwice, Zabrze, Bytom, Chorzów, Sosnowiec, Tychy as chips, the rest under "+ Okolice"; [B] every agglomeration city as a chip
   - Recommendation: A, with Katowice as the default. It mirrors the current layout and keeps the chip row short.

### Important
1. **Yellow and the header text**. Options: [A] dark text on yellow in Silesia mode; [B] a deep amber that still carries white text. Default: A. Rationale: it is readable and still reads clearly as yellow.
2. **How the region is chosen and remembered**. Options: [A] a header toggle remembered in the browser; [B] A plus a link address per region (e.g. ?region=slask) so links can be shared. Default: B. Rationale: links shared with friends open the right region.
3. **One server or two** (addressee: technical). Options: [A] a region parameter on the same server; [B] a second deployment per region. Default: A. Rationale: the toggle needs both regions behind one address.

## Recommendations
- Introduce a region registry in `region.js` (cities, nearby towns, default city, brand name, theme) and pass the region through `getEvents` and the readers.
- Theme through a `data-region` attribute on `<html>` that overrides `--accent`/`--accent-soft`.

## Risk Assessment
- **Complexity Risk**: medium. The region constant is used in about 10 files.
- **Integration Risk**: medium-high. Silesian source pages have not been checked, and the hosting is the free tier.
- **Regression Risk**: medium. Region, trojmiasto, registration and client tests assume one region. Trójmiasto must stay the default.
