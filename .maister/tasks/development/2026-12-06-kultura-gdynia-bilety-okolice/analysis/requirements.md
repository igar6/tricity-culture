## TL;DR
- Extend the working Gdynia-first event app: four new Gdynia places, five ticket sites, an "Okolice" switch, an "add to calendar" button, ticket links for two more theatres, an empty-source warning, a throttled refresh, progressive loading, and a Render free-plan setup.
- Every story below follows from an answer you already gave; none needed asking again.

## Key Decisions
- All stories are settled by your earlier answers (clarifications and scope) and the approved mockups v001 — nothing asked here.
- The refresh lock lasts 5 minutes — a stated assumption, "a few minutes" in your answer.

## Open Questions / Risks
- Some ticket sites or the GCF cinema may offer no readable JSON → they show "⚠ 0 wydarzeń" and are deferred; the implementation probes each site.

## Initial description
"zrob mi aplikacje webowa ktora bedzie brala info z roznych stron (teatry, centra kultury, wydarzenia, bilety) i bedzie mi dawala opcje kulturalne na dany czas. trojmiasto. najchetniej gdynia."
The app already exists (Node 20, zero dependencies; trojmiasto.pl + Teatr Muzyczny, Teatr Miejski, Teatr Gdynia Główna, GCK; date/time/city/category filters). This run extends it.

## User stories

### user-story-new-venues — confirmed by your answer (scope-venues)
- Actor: a visitor looking for something to do in Gdynia.
- Entry: the main page with Gdynia selected.
- Action: picks a time (today, weekend, a range…).
- State change: none stored by the user; the server additionally reads Gdyńskie Centrum Filmowe (cinema), Muzeum Miasta Gdyni, Muzeum Emigracji and Gdynia Arena and caches them like the existing venues.
- Visible afterwards: their events among the results, each with a source tag; exhibitions in the "Trwające…" fold.

### user-story-ticket-sites — confirmed by your answers (clarifications-tickets, scope-ticket-sites)
- Actor: a visitor.
- Entry: the main page, any city selection.
- Action: picks a time and cities.
- State change: the server reads Ebilet, Biletyna, Eventim, Kupbilecik and Alebilet for Trójmiasto (and the six nearby towns); each event carries its own city; events outside Trójmiasto + Okolice are dropped; duplicates merge into one card with priority venue > ticket site > trojmiasto.pl, keeping every source link and the best ticket link.
- Visible afterwards: ticket-site events in the list with a source tag and a "Bilety" button; a merged event shows all its sources.

### user-story-okolice — confirmed by your answer (clarifications-nearby-towns)
- Actor: a visitor.
- Entry: the city row ("Gdzie").
- Action: turns on the dashed "+ Okolice" chip (off by default).
- State change: the choice is saved in the browser's preferences with cities and categories.
- Visible afterwards: events from Rumia, Reda, Wejherowo, Pruszcz Gdański, Kosakowo and Żukowo appear, tagged "okolice"; with the chip off they never appear, whatever city is chosen.

### user-story-calendar — confirmed by your answer (scope-ics)
- Actor: a visitor on a phone.
- Entry: any event card (not cancelled).
- Action: taps "📅 Do kalendarza".
- State change: none on the server; the browser downloads a one-event .ics file (title, start, end or +2h default, venue/address, link).
- Visible afterwards: the phone's calendar offers to add the event.

### user-story-ticket-links — confirmed by your answer (scope-ticket-links-existing)
- Actor: a visitor.
- Entry: a Teatr Gdynia Główna or GCK event card.
- Action: none new.
- State change: the readers extract the ticket link where the site gives one.
- Visible afterwards: a "Bilety" button on those cards where a link exists.

### user-story-empty-source — confirmed by your answer (scope-empty-source)
- Actor: a visitor.
- Entry: the footer.
- Action: reads the source list.
- State change: each source status records its event count.
- Visible afterwards: sources grouped into "Miejsca w Gdyni" and "Serwisy"; ✓ when events came, "⚠ 0 wydarzeń" when the source answered with nothing, "✗ błąd" on an error.

### user-story-refresh — confirmed by your answer (scope-refresh)
- Actor: any visitor.
- Entry: the footer button "Odśwież dane ze stron".
- Action: presses it.
- State change: the server re-reads all sites at most once per 5 minutes across all visitors; a press inside that window does nothing on the server.
- Visible afterwards: the button is locked with "Odświeżono przed chwilą · ponownie za N min"; otherwise "Dane z HH:MM".

### user-story-wake-up — confirmed by your answer (scope-cold-start)
- Actor: a visitor on a phone after the free host slept.
- Entry: opening the app.
- Action: none.
- State change: the server answers with what is ready first (Gdynia venues), then the client fetches again until trojmiasto.pl and the ticket sites are in.
- Visible afterwards: results within a few seconds and a "Wczytuję dalej… <sources>" bar that disappears when all are in; the list fills in without jumping to the top.

### user-story-online — confirmed by your answers (clarifications-hosting, scope-hosting, tech-hosting-target)
- Actor: you.
- Entry: the Render dashboard / repository.
- Action: deploy.
- State change: the app runs on Render's free plan, PORT from the environment, cache on the app's own disk (lost on restart).
- Visible afterwards: the app at a public https address, usable on a phone.

### user-story-language — confirmed by your note at the plan checkpoint ("opcja zmiany jezyka na angielski (na froncie tylko). prosto to zrob.")
- Actor: a visitor who prefers English.
- Entry: a small "PL | EN" switch in the header.
- Action: taps EN (or PL).
- State change: the choice is saved in the browser's preferences (kultura-prefs); no server change.
- Visible afterwards: every interface text (filters, chips, labels, summary, loading bar, footer, buttons, empty and error states) in English; event titles, venues and descriptions stay as the sources give them (Polish). Default PL. Kept simple: one dictionary object in the page's script, no library, no server-side translation.

## Assumptions (stated, not confirmed)
- The refresh lock lasts 5 minutes.
- The cache lifetime stays 3 hours; venue/ticket readers are cached per source like today.
- A calendar event with no end time lasts 2 hours.
- Reuse: chips, tags, cards, footer and the Bilety button come from public/style.css; the calendar button is an outlined variant of .buy (mockups v001).
- Visual assets: the mockups v001 are the only design source; no other assets exist.
- Ticket-site and new-venue readers use JSON-LD or internal JSON endpoints, never a headless browser (tech-js-sources).

## Similar features / reuse
- Source contract meta/parse/fetchAll (src/sources/muzyczny.js), JSON-LD parsing (src/sources/trojmiasto.js), runSource error isolation and cache (src/aggregate.js), client render/card/prefs (public/app.js).

## Functional requirements (summary)
New readers (4 venues, 5 ticket sites); per-event city with Okolice filter on server and client; merge priority; empty-source status; ticket links for Gdynia Główna and GCK; .ics endpoint and button; throttled refresh; progressive loading; server fixes (Object.hasOwn on cities, binary-safe static files with image MIME types, module-relative paths, fetchRange keeping successful days); node --test tests with saved HTML fixtures; Render config and README.

## Scope boundaries
- In: the above. Out: Polski Teatr Tańca as its own source; headless browser; external cache store; user accounts.

## Technical considerations
- Zero dependencies stays; Node 20 built-in test runner; free host sleeps and wipes disk.
