# Specification: Kultura Trójmiasto – Gdynia, Gdańsk and Sopot places, ticket sites, Okolice and going online

## TL;DR
The existing Gdynia-first events app gains four Gdynia places, nine Gdańsk and five Sopot places, five ticket sites, an "Okolice" switch, an "add to calendar" button, two more Bilety links and a PL | EN switch for the page's own texts.
Gdańsk and Sopot places are read only when that city is chosen; after a wake-up Gdynia shows first and the rest fills in; refresh is limited and empty sources are flagged.
Everything stays plain Node with no added libraries, tested on saved pages, and ready for Render's free plan.

## Key Decisions
- Sources stay one file each with the same three exports, registered in four groups: places in Gdynia, in Gdańsk, in Sopot, and listing/ticket sites — the existing source contract and your answer adding Gdańsk and Sopot places.
- Each place reader names the cities it covers, and the server reads it only when one of them is chosen; Teatr Wybrzeże covers Gdańsk and Sopot and sets the city per stage — your answer (Scena Kameralna is in Sopot).
- The first answer after a wake-up waits only for the Gdynia places; Gdańsk and Sopot places arrive with trojmiasto.pl and the ticket sites — your answer keeping Gdynia first.
- The server filters every event by its own city, with the six nearby towns only when Okolice is on; anything outside that region is dropped — your answers on Okolice and region bounds.
- Duplicates merge with priority Gdynia place, then ticket site, then trojmiasto.pl, keeping every source link — the merge priority agreed in the gap analysis.
- The server answers once the Gdynia places are in (at most about 4 seconds) with what is ready plus a list of sources still loading, and the page asks again every 2 seconds until nothing is pending — your wake-up answer; the 4 and 2 seconds are this spec's choice.
- The calendar file is built by the server from the event's own fields, so a phone opens it as a calendar entry rather than a blob download — iOS handles a served calendar file better than a script-made one.
- Okolice events come from ticket sites and from towns trojmiasto.pl already tags on its three city lists; no extra trojmiasto.pl lists are read for the six towns — six more town lists would multiply page reads on a free host.
- A site that cannot be read through embedded event data or its own JSON is kept as a reader that returns nothing, so it shows "⚠ 0 wydarzeń" and is listed as deferred — the technical answer on script-rendered sites.
- The English option translates only the page's own texts through one small dictionary file in the browser, saved with the other preferences and Polish by default; event titles, places and descriptions stay as the sites give them, and the server is untouched — your note asking for English on the front end only, done simply.

## Open Questions / Risks
- Okolice may look thin for visitors, because trojmiasto.pl is not read for the six towns → add trojmiasto.pl town lists for them if the ticket sites bring too little.
- The footer's Gdańsk and Sopot groups are not drawn in the mockups, so their look follows the Gdynia group → the page step copies the Gdynia group's markup for them.
- Twenty-three new readers is a large amount of scraping to keep working; any site redesign empties its source → saved-page tests plus the footer warning.
- Some ticket sites, venues or the cinema may block automated reading, so their events will simply be missing → implementation probes each live site first; an unreadable one ships as a deferred reader with the footer warning.
- The same show listed under different titles on several ticket sites may still appear twice, or two different shows may be joined → merge tests use real titles from saved pages.
- An English visitor still sees Polish event titles, descriptions and source names, and any page text missed by the dictionary stays Polish → missing keys fall back to Polish, and a test checks that both languages have the same keys.
- The PL | EN switch is not drawn in mockups v001, so its look is this spec's choice → the page step builds it from the existing chip style, small and right-aligned in the header.
- On the free plan the first visit after a quiet spell is slow and all saved events are lost on restart (accepted trade-off).

## Goal
Show a visitor what cultural events are on at a chosen time in Trójmiasto, Gdynia first, gathered from theatres, culture centres, museums, listing sites and ticket sites, from a public address usable on a phone.

## User Stories

### user-story-new-venues (confirmed)
- **Actor**: a visitor looking for something to do in Gdynia.
- **Entry point**: the main page with Gdynia selected.
- **Action**: picks a time (today, weekend, a range…).
- **State change**: none stored by the user; the server additionally reads Gdyńskie Centrum Filmowe (cinema), Muzeum Miasta Gdyni, Muzeum Emigracji and Gdynia Arena and caches them like the existing venues.
- **Visible afterwards**: their events among the results, each with a source tag; exhibitions in the "Trwające…" fold.

### user-story-gdansk-venues (confirmed)
- **Actor**: a visitor looking for something to do in Gdańsk.
- **Entry point**: the main page with Gdańsk selected.
- **Action**: picks a time.
- **State change**: none stored by the user; the server reads Teatr Wybrzeże (stages other than Scena Kameralna), Gdański Teatr Szekspirowski, Opera Bałtycka, Polska Filharmonia Bałtycka, Teatr Miniatura, Klub Żak, Nadbałtyckie Centrum Kultury, B90 and Stary Maneż, only when Gdańsk is chosen, and caches them per source; their events carry city Gdańsk.
- **Visible afterwards**: their events with a source tag only when Gdańsk is selected, never under Gdynia; the footer lists them under "Miejsca w Gdańsku"; an unreadable one shows "⚠ 0 wydarzeń".

### user-story-sopot-venues (confirmed)
- **Actor**: a visitor looking for something to do in Sopot.
- **Entry point**: the main page with Sopot selected.
- **Action**: picks a time.
- **State change**: none stored by the user; the server reads Teatr Atelier, Państwowa Galeria Sztuki, Opera Leśna, Muzeum Sopotu, Dworek Sierakowskich and Teatr Wybrzeże's Scena Kameralna, only when Sopot is chosen; their events carry city Sopot.
- **Visible afterwards**: their events with a source tag only when Sopot is selected; the footer lists them under "Miejsca w Sopocie"; an unreadable one shows "⚠ 0 wydarzeń".

### user-story-ticket-sites (confirmed)
- **Actor**: a visitor.
- **Entry point**: the main page, any city selection.
- **Action**: picks a time and cities.
- **State change**: the server reads Ebilet, Biletyna, Eventim, Kupbilecik and Alebilet for Trójmiasto (and the six nearby towns); each event carries its own city; events outside Trójmiasto + Okolice are dropped; duplicates merge into one card with priority venue > ticket site > trojmiasto.pl, keeping every source link and the best ticket link.
- **Visible afterwards**: ticket-site events in the list with a source tag and a "Bilety" button; a merged event shows all its sources.

### user-story-okolice (confirmed)
- **Actor**: a visitor.
- **Entry point**: the city row ("Gdzie").
- **Action**: turns on the dashed "+ Okolice" chip (off by default).
- **State change**: the choice is saved in the browser's preferences with cities and categories.
- **Visible afterwards**: events from Rumia, Reda, Wejherowo, Pruszcz Gdański, Kosakowo and Żukowo appear, tagged "okolice"; with the chip off they never appear, whatever city is chosen.

### user-story-calendar (confirmed)
- **Actor**: a visitor on a phone.
- **Entry point**: any event card (not cancelled).
- **Action**: taps "📅 Do kalendarza".
- **State change**: none on the server; the browser downloads a one-event .ics file (title, start, end or +2h default, venue/address, link).
- **Visible afterwards**: the phone's calendar offers to add the event.

### user-story-ticket-links (confirmed)
- **Actor**: a visitor.
- **Entry point**: a Teatr Gdynia Główna or GCK event card.
- **Action**: none new.
- **State change**: the readers extract the ticket link where the site gives one.
- **Visible afterwards**: a "Bilety" button on those cards where a link exists.

### user-story-empty-source (confirmed)
- **Actor**: a visitor.
- **Entry point**: the footer.
- **Action**: reads the source list.
- **State change**: each source status records its event count.
- **Visible afterwards**: sources grouped into "Miejsca w Gdyni" and "Serwisy"; ✓ when events came, "⚠ 0 wydarzeń" when the source answered with nothing, "✗ błąd" on an error.

### user-story-refresh (confirmed)
- **Actor**: any visitor.
- **Entry point**: the footer button "Odśwież dane ze stron".
- **Action**: presses it.
- **State change**: the server re-reads all sites at most once per 5 minutes across all visitors; a press inside that window does nothing on the server.
- **Visible afterwards**: the button is locked with "Odświeżono przed chwilą · ponownie za N min"; otherwise "Dane z HH:MM".

### user-story-wake-up (confirmed)
- **Actor**: a visitor on a phone after the free host slept.
- **Entry point**: opening the app.
- **Action**: none.
- **State change**: the server answers with what is ready first (Gdynia venues), then the client fetches again until trojmiasto.pl and the ticket sites are in.
- **Visible afterwards**: results within a few seconds and a "Wczytuję dalej… <sources>" bar that disappears when all are in; the list fills in without jumping to the top.

### user-story-online (confirmed)
- **Actor**: you.
- **Entry point**: the Render dashboard / repository.
- **Action**: deploy.
- **State change**: the app runs on Render's free plan, PORT from the environment, cache on the app's own disk (lost on restart).
- **Visible afterwards**: the app at a public https address, usable on a phone.

### user-story-language (confirmed)
- **Actor**: a visitor who prefers English.
- **Entry point**: a small "PL | EN" switch in the header.
- **Action**: taps EN (or PL).
- **State change**: the choice is saved in the browser's preferences (kultura-prefs); no server change.
- **Visible afterwards**: every interface text (filters, chips, labels, summary, loading bar, footer, buttons, empty and error states) in English; event titles, venues and descriptions stay as the sources give them (Polish). Default PL. Kept simple: one dictionary object in the page's script, no library, no server-side translation.

## Assumptions
- The refresh lock lasts 5 minutes (stated, not confirmed).
- The cache lifetime stays 3 hours; venue and ticket readers are cached per source like today (stated, not confirmed).
- A calendar event with no end time lasts 2 hours (stated, not confirmed).
- Chips, tags, cards, footer and the Bilety button come from the existing stylesheet; the calendar button is an outlined variant of the Bilety button as in mockups v001 (stated, not confirmed).
- Mockups v001 are the only design source; no other assets exist (stated, not confirmed).
- Ticket-site and new-venue readers use embedded event data (JSON-LD) or internal JSON endpoints, never a headless browser (stated, not confirmed).

## Core Requirements
| Id | Requirement | Serves | Settled in |
|---|---|---|---|
| 1 | The app reads events from Gdyńskie Centrum Filmowe, Muzeum Miasta Gdyni, Muzeum Emigracji and Gdynia Arena as Gdynia places. | new-venues | Source readers; Source status and footer groups |
| 2 | The app reads events from Ebilet, Biletyna, Eventim, Kupbilecik and Alebilet for Trójmiasto and the six nearby towns, each event with its own city. | ticket-sites | Source readers; Region model and city filtering |
| 3 | Every event is shown only when its city is among the chosen cities, or is one of the six nearby towns with Okolice on; events from anywhere else are dropped. | ticket-sites, okolice | Region model and city filtering |
| 4 | The same event from several sources shows as one card, preferring a place's own details, then a ticket site's, then trojmiasto.pl's, with every source link and the best ticket link. | ticket-sites, gdansk-venues, sopot-venues | Merge priority |
| 5 | A dashed "+ Okolice" chip in the "Gdzie" row, off by default and saved with the other preferences, adds nearby-town events tagged "okolice". | okolice | Client changes; Region model and city filtering |
| 6 | Teatr Gdynia Główna and GCK cards show a "Bilety" button where their sites give a ticket link. | ticket-links | Source readers |
| 7 | The footer groups sources into "Miejsca w Gdyni", "Miejsca w Gdańsku", "Miejsca w Sopocie" and "Serwisy" and marks each ✓, "⚠ 0 wydarzeń" or "✗ błąd". | empty-source, gdansk-venues, sopot-venues | Source status and footer groups; Client changes |
| 8 | Every card that is not cancelled has a "📅 Do kalendarza" button that downloads a one-event calendar file. | calendar | Calendar export; Client changes |
| 9 | The refresh button re-reads all sites at most once per 5 minutes for all visitors and shows when it can be used again. | refresh | Refresh throttle; Client changes |
| 10 | The page shows the Gdynia places first, names the sources still loading (Gdańsk and Sopot places among them), and fills in the rest without jumping to the top. | wake-up, gdansk-venues, sopot-venues | Progressive loading; Client changes |
| 11 | A failed day or city on trojmiasto.pl no longer drops the days and cities that were read successfully. | wake-up | Progressive loading |
| 12 | The server serves files safely and correctly wherever it is started from: city names checked as own keys, images served as binary with proper types, paths relative to the code. | online | Server hardening |
| 13 | The app deploys to Render's free plan from the repository, and the README explains running, testing, deploying and which sources are deferred. | online | Deployment on Render |
| 14 | An automated test command runs parser, filter, merge, calendar and server tests on saved pages without network access. | all | Tests and live check |
| 15 | The live source check covers every registered source. | empty-source | Tests and live check |
| 16 | Each new reader is checked against its live site during implementation; a site that cannot be read through its HTML, embedded or JSON data ships as a reader that returns no events. | new-venues, ticket-sites, gdansk-venues, sopot-venues | Source readers |
| 17 | The app reads Teatr Wybrzeże, Gdański Teatr Szekspirowski, Opera Bałtycka, Polska Filharmonia Bałtycka, Teatr Miniatura, Klub Żak, Nadbałtyckie Centrum Kultury, B90 and Stary Maneż as Gdańsk places. | gdansk-venues | Source readers; Source status and footer groups |
| 18 | The app reads Teatr Atelier, Państwowa Galeria Sztuki, Opera Leśna, Muzeum Sopotu and Dworek Sierakowskich as Sopot places, and Teatr Wybrzeże's Scena Kameralna as Sopot. | sopot-venues | Source readers; Source status and footer groups |
| 19 | A place's site is read only when one of its cities is chosen, so a Gdynia-only visit never reads Gdańsk or Sopot sites. | gdansk-venues, sopot-venues | Progressive loading |
| 20 | A "PL \| EN" switch in the header shows every interface text in English or Polish (Polish by default, saved with the other preferences), while event titles, places and descriptions from the sources stay untranslated. | language | Interface language; Client changes |

## Visual Design
Mockups v001 (sketch fidelity) live in `analysis/design-context/mockups/`; the files under `versions/v001/` are the same version.

- `screen:strona-glowna` — `strona-glowna.html`: the "Gdzie" row gains a separator and `component:chip-okolice` ("+ Okolice", dashed, title lists the six towns; solid accent when on); nearby cards carry `component:tag-okolice` (warm `tag kid` style, text "okolice"); the empty-state text adds "włączyć „Okolice”"; footer in source groups with "Dane z HH:MM" under the refresh button (the mockups draw two groups; "Miejsca w Gdańsku" and "Miejsca w Sopocie" follow the "Miejsca w Gdyni" markup).
- `screen:strona-glowna-telefon` — `strona-glowna-telefon.html`: same content at phone width; the existing 640 px rules apply, the refresh box aligns left.
- `screen:wczytywanie-po-wybudzeniu` — `wczytywanie-po-wybudzeniu.html`: `component:partial-loading-bar` ("Wczytuję dalej…" plus pending source names, soft accent, spinner) above the results; day heading counts read "(na razie)"; pending sources in the footer show "…"; refresh disabled with "Trwa wczytywanie…"; the bar disappears when complete; fetch failure shows "Nie udało się pobrać danych: …".
- `screen:wczytywanie-po-wybudzeniu-telefon` — the same states at phone width.
- `screen:karta-wydarzenia` — `karta-wydarzenia.html`: card states: merged event with several source tags, Bilety and `component:btn-calendar` ("📅 Do kalendarza", outlined `.cal`, title "Pobierz plik .ics do kalendarza w telefonie"); Teatr Gdynia Główna with Bilety; no ticket (calendar only); cancelled (neither button); nearby (okolice tag); ongoing fold cards.
- `screen:stopka-ze-statusem-zrodel` — `stopka-ze-statusem-zrodel.html`: "Miejsca w Gdyni:" and "Serwisy:" groups; `component:source-warning` ("⚠ 0 wydarzeń", warm, title "Strona odpowiedziała, ale nie znaleziono żadnych wydarzeń"); "✗ błąd"; `component:refresh-throttled` (disabled button, "Odświeżono przed chwilą · ponownie za N min"); empty footer before first load.

The "PL | EN" language switch (requirement 20) is not drawn in mockups v001: it sits small and right-aligned in the header, built from the existing chip style, and every Polish text the mockups show is its PL value.

Mockups in `analysis/design-context/` are binding inputs — implementation-planner will attach `Visual References` to UI task groups. Card source names in the mockups are illustrative.

## Reusable Components

### Existing Code to Leverage
- `src/sources/muzyczny.js` — the reader contract (`meta`, pure `parse`, `fetchAll`) and ticket-link extraction every new reader copies.
- `src/sources/trojmiasto.js` — JSON-LD block parsing (`parseLd`), offer price and ticket URL, city detection (`cityOf`); its town list is replaced by the shared region lists.
- `src/util.js` — `fetchText`, `stripTags`, `decodeEntities`, `normTime`, `normTitle`, `prettyTitle`, `mapCategory`, `inferYear`, month maps, `pool`, `addDays`, `todayWarsaw`.
- `src/aggregate.js` — `runSource` error isolation, disk `cache` with 3 h TTL, `venueEvents` per-source caching, `merge`/`titlesMatch`.
- `server.js` — `/api/events` parameter parsing and date clamping, `send`, path-traversal guard.
- `public/app.js` — `load` with the `reqId` guard, `matches`, `card`, `render`, `esc`, prefs in `kultura-prefs`, chip click handlers.
- `public/app.js` date helpers (`fmtDay` and the short date format) and the `CATS` label list — the dates switch locale and the category labels move into the dictionary; the category keys stay.
- `public/style.css` — chips, `.tag`, `.tag.kid` (warm, reused for the okolice tag), `.tag.src`, `.buy`, `.ghost`, `.foot`, phone media query.
- `scripts/check-sources.js` — the live check loop.

### New Components Required
- `src/region.js` — the Trójmiasto and Okolice town lists, city-name normalisation and the in-region test; needed by the server, trojmiasto.pl and five ticket readers, so it cannot live in one reader.
- `src/ics.js` — builds one calendar file; nothing similar exists.
- Twenty-three reader files, one per site, by the source contract:
  - Gdynia: `src/sources/gcf.js`, `muzeumGdyni.js`, `muzeumEmigracji.js`, `gdyniaArena.js`
  - Gdańsk: `wybrzeze.js` (also Sopot), `szekspirowski.js`, `operaBaltycka.js`, `filharmonia.js`, `miniatura.js`, `zak.js`, `nck.js`, `b90.js`, `staryManez.js`
  - Sopot: `atelier.js`, `pgs.js`, `operaLesna.js`, `muzeumSopotu.js`, `dworekSierakowskich.js`
  - Ticket sites: `ebilet.js`, `biletyna.js`, `eventim.js`, `kupbilecik.js`, `alebilet.js`
- `test/helpers/readers.js` — fixture loading and the shared event-shape checks every reader test uses.
- `render.yaml` — Render service definition; no hosting configuration exists.
- `test/*.test.js` with `test/fixtures/` — no tests exist.
- `public/i18n.js` — the PL and EN dictionary and the pure lookup and plural helpers; a separate small file so `node --test` can load it without a browser, which `app.js` cannot be.
- CSS additions in `public/style.css`: `.okolice` chip, `.sep`, `.cal`, `.partial`, `.foot .warn`, `.foot .grp`, `.refresh-box`, `.ghost[disabled]` — taken from the mockup stylesheet.

## Technical Approach

### Region model and city filtering
- `src/region.js` exports the Trójmiasto towns (Gdynia, Sopot, Gdańsk, keyed `gdynia`, `sopot`, `gdansk`), the Okolice towns (Rumia, Reda, Wejherowo, Pruszcz Gdański, Kosakowo, Żukowo), a normaliser turning site spellings ("GDYNIA", "Gdansk", "Pruszcz Gd.") into canonical names, and a test whether a city is in the region. `trojmiasto.js` takes its town list from it.
- `/api/events` accepts `okolice=1`. After merging, the server keeps an event when its city is a chosen Trójmiasto city, or an Okolice town with `okolice=1`; every other event, including unknown city, is dropped. Gdynia places carry city Gdynia and pass the same test, replacing the "venues only when Gdynia is chosen" rule.
- Each event from an Okolice town carries `nearby: true`; the client tags it "okolice" from that flag.

### Source readers
- Every reader exports `meta = { id, name, url }` (place readers add `cities`, the city keys they cover; default `['gdynia']`), a pure `parse(text)` returning normalised events, and `fetchAll()`. Ticket readers set `city` per event via the region normaliser and `ticketUrl` to the event's buy link.
- Each new site is probed live first for JSON-LD or an internal JSON endpoint; the response is saved as a fixture. When neither exists or the site blocks reading, the reader's `fetchAll` returns an empty list with a comment naming the reason, and the README lists it as deferred.
- Ticket readers read only listing pages or endpoints for the nine region towns (or a region filter the site offers), at most a fixed small number of pages each.
- Gdańsk place readers set city Gdańsk and Sopot place readers city Sopot; `wybrzeze.js` sets Sopot for Scena Kameralna and Gdańsk for every other stage, and its `meta.cities` lists both.
- `gdyniaGlowna.js` and `gck.js` extract the ticket link where their markup has one; otherwise `ticketUrl` stays null.

### Merge priority
- `aggregate.js` keeps four groups: Gdynia places (four existing plus four new), Gdańsk places (nine), Sopot places (five) and services (trojmiasto.pl plus five ticket sites). Merge order ranks place 0, ticket site 1, trojmiasto.pl 2, so the first card in a group keeps the place's title, time and venue, and the first non-empty ticket link wins. Grouping stays by date, time and city with the existing title match.

### Source status and footer groups
- `runSource` records `count`; a source that answered with zero events reports `ok: true, count: 0`. Each source entry in the response carries `group: 'gdynia' | 'gdansk' | 'sopot' | 'service'` and `pending` while it is still loading. Place sources whose cities are not chosen are left out of the response.

### Progressive loading
- `aggregate.js` keeps one in-flight job per source and request key (venue and ticket readers per source; trojmiasto.pl per range and cities), so repeated requests reuse running work. Place readers start only when one of their `meta.cities` is chosen; Gdynia places start first. `getEvents` waits until the Gdynia places settle (or every job, when Gdynia is not chosen) or a 4-second budget passes, then returns events from all settled sources, `pending` (ids still running) and `complete`.
- `trojmiasto.fetchRange` runs each day/city job in isolation: failed jobs are logged and skipped (not cached), successful ones are returned and cached; the source fails only when every job failed.
- The client, while `complete` is false, requests the same parameters again every 2 seconds (stopping after 90 seconds), re-renders without scrolling, and drops stale answers via `reqId`.

### Refresh throttle
- The server keeps the time of the last accepted refresh. `refresh=1` clears the cache only when 5 minutes have passed; otherwise it is ignored. Every response carries `refresh: { lastAt, nextAt }` and `dataAt`, the time the oldest shown data was read.

### Calendar export
- `GET /api/ics` takes the event's title, date, time, end time, venue, address, city and url as query parameters and returns `text/calendar` with an attachment file name. `src/ics.js` builds VCALENDAR/VEVENT with CRLF, RFC 5545 escaping and line folding, a UID from url, date and time, times converted from Europe/Warsaw to UTC (DST aware), end = end time or start + 2 h; an event without a time becomes an all-day entry (multi-day ones span their dates). Missing title or invalid date answers 400.

### Server hardening
- City parameters are checked with `Object.hasOwn`. Static files are read as buffers with a MIME table including png, jpg, jpeg, gif, webp, ico, svg, json and webmanifest. `public/` and `data/cache.json` resolve relative to the code, not the working directory. `server.js` exports its request handler and listens only when run directly, so tests can start it on a free port.

### Deployment on Render
- `render.yaml` defines one free web service, Node runtime, no build step beyond install, start `node server.js`, health check `/`. `PORT` comes from the environment. The README gains running, `npm test`, Render deployment, the sleeping and disk-wipe behaviour, and the updated source table with deferred sources.

### Client changes
- `index.html`: separator and "+ Okolice" chip in `#cities`; footer `#sources` plus a refresh box with a status line; the "PL | EN" switch in the header; `data-i18n` keys on static texts; `i18n.js` loaded before `app.js`.
- `app.js`: `okolice` in state and prefs (default off), sent as `okolice=1`; `matches` rejects nearby events when Okolice is off and Trójmiasto cities not chosen; card adds the okolice tag and the calendar link (absent when cancelled) after Bilety; footer in up to four groups ("Miejsca w Gdyni", "Miejsca w Gdańsku", "Miejsca w Sopocie", "Serwisy"; a place group shows only when it has sources in the response) with ✓ / ⚠ 0 wydarzeń / ✗ błąd / … ; refresh button disabled until `nextAt` or while loading, with "Odświeżono przed chwilą · ponownie za N min", "Trwa wczytywanie…" or "Dane z HH:MM"; partial-loading bar and "(na razie)" counts while pending; empty-state text mentions Okolice.

### Interface language
- `public/i18n.js` is a plain script with no import or export, loaded by `index.html` before `app.js`; it puts one object on `globalThis` holding the `pl` and `en` dictionaries (same keys), `t(lang, key, params)` with `{name}` placeholders and a fall-back to the Polish text for a missing key, `plural(lang, n, forms)` using `Intl.PluralRules` ('pl-PL': one / few / many, e.g. 1 wydarzenie, 2 wydarzenia, 5 wydarzeń; 'en-GB': one / other) and `locale(lang)` giving 'pl-PL' or 'en-GB'. No library.
- Static texts in `index.html` (row labels, time and day-part chips, filter toggles, search placeholder, refresh button, footer notes) carry a `data-i18n` key (`data-i18n-attr` for placeholder and title); one apply function in `app.js` sets them on start and on every switch. Texts `app.js` builds — summary and count phrases, day headings ("Dziś"/"Today"), "(na razie)", the loading bar, empty and error states, footer group names and source status words, refresh labels, Bilety and calendar buttons and their titles, the "+ Okolice" chip and its title, the okolice tag, category labels and the "Trwające…" fold — go through `t` and `plural`.
- Day headings and dates use `Intl` with `locale(lang)` and the Europe/Warsaw clock as today.
- `lang` ('pl' default, 'en') is kept in state and saved in `kultura-prefs` with cities, categories and Okolice; the switch sets `document.documentElement.lang` and re-renders from the data already loaded, without a new request. Event titles, venues, descriptions, source names and server error text are shown as received. The server and `/api/*` are unchanged.

### Tests and live check
- `npm test` runs `node --test` over `test/*.test.js`; fixtures are saved HTML/JSON under `test/fixtures/`, loaded through the shared reader helper; no test touches the network. `scripts/check-sources.js` iterates every registered source from `aggregate.js`.

## Implementation Guidance

### Testing Approach
- 2-8 focused tests per implementation step group, on saved fixtures and pure functions (parsers, region filter, merge, ics, throttle, static serving, translation lookup and plural phrases).
- Test verification runs only new tests, not the entire suite.
- No network in tests; live behaviour is checked with `npm run check`.

### Standards Compliance
No dev-flow-lite standards found (no `.maister/docs/standards/`). Follow the codebase conventions: ES modules, zero dependencies, Node 20 built-ins, 2-space indent, semicolons, single quotes, English identifiers, Polish UI text and comments, one reader per source.

## Out of Scope
- Polski Teatr Tańca as its own source.
- Headless browsers.
- An external cache store; user accounts.
- trojmiasto.pl lists for the six Okolice towns.
- New time-picking controls.
- Editing anything under `.maister/docs/design-context`.
- Translating event titles, places, descriptions or source names; any server-side translation; languages other than Polish and English; a translation library.

## Success Criteria
- `npm test` passes with no network access.
- `npm run check` lists all 28 sources; each new one shows events or is documented as deferred.
- With Okolice off, no event from a nearby town or outside the region appears; with it on, nearby events appear tagged "okolice".
- A cold start returns a first answer within about 5 seconds and completes through polling.
- A Gdynia-only request reads no Gdańsk or Sopot site; Gdańsk and Sopot place events appear only with their city chosen.
- A second refresh within 5 minutes does not re-read the sites.
- A downloaded calendar file imports on a phone with the correct local time.
- The app runs on Render's free plan from `render.yaml`.
- With EN chosen, no Polish interface text remains on the page (only source content), counts read "1 event" / "5 events" and Polish reads "1 wydarzenie" / "2 wydarzenia" / "5 wydarzeń"; the choice survives a reload and the page's `lang` attribute follows it.
