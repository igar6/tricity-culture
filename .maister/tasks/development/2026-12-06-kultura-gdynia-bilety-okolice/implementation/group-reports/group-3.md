## Group 3 Execution Report

### Status: SUCCESS

### Steps Completed
- [x] 3.1 - Probed both live sites and saved their listing pages as fixtures. Neither listing has links to individual tickets (findings below)
- [x] 3.2 - Wrote 6 focused tests in test/existing-readers.test.js
- [x] 3.3 - gdyniaGlowna.js: takes a ticket link from the row's description; otherwise a row marked "BILETY W SPRZEDAŻY" gets the theatre's own /bilety/ page; otherwise null
- [x] 3.4 - gck.js: takes a gck.tixsel.pl link from a listing card; otherwise `fetchAll` reads each event page once and picks the ticket link
- [x] 3.5 - The group's tests pass with no network access

### Standards Applied

| File | Rule | Source | How it was applied |
|------|------|--------|--------------------|
| (none) | | | No standards listed and no .maister/docs/INDEX.md. Followed the code's own conventions instead: the muzyczny.js `ticket ? decodeEntities(ticket[1]) : null` pattern, Polish comments, `pool` from util.js, and fixtures through test/helpers/readers.js |

### Test Results

**Command**: `node --test test/existing-readers.test.js`
**Result**: 6 passed, 0 failed, 0 skipped
**Output**:
```
✔ Teatr Gdynia Główna: wydarzenia mają dotychczasowe pola
✔ Teatr Gdynia Główna: "bilety w sprzedaży" daje link Bilety, reszta null
✔ Teatr Gdynia Główna: link do serwisu biletowego w wierszu ma pierwszeństwo
✔ GCK: wydarzenia z listy mają dotychczasowe pola i ticketUrl null
✔ GCK: link biletu ze strony wydarzenia – termin z datą i godziną, inaczej pierwszy, bez niego null
✔ GCK: fetchAll uzupełnia ticketUrl ze stron wydarzeń, błąd strony zostawia null
ℹ tests 6  ℹ pass 6  ℹ fail 0
```
**Analysis**: Before any code changed, 5 of 6 tests failed as expected. One test was wrong, which I fixed as a separate step. It expected the title "Kto zabił w Konitzville", but the current `prettyTitle` gives "Kto zabił w konitzville". The test now expects what the code currently produces, because that test only checks that existing fields stay the same.

Live check (network, outside the tests): GCK has 76 upcoming events and 25 got a tixsel ticket link. Teatr Gdynia Główna has 48 events and 11 got a Bilety link. GCK `fetchAll` took about 9 seconds live.

### Files Modified

| File | Action | Description |
|------|--------|-------------|
| src/sources/gdyniaGlowna.js | Modified | Fills `ticketUrl`: a link in the row's description first, then `TICKETS_PAGE` (https://www.teatrgdyniaglowna.pl/bilety/) for rows marked "BILETY W SPRZEDAŻY", otherwise null |
| src/sources/gck.js | Modified | New exports `parseTicketLinks(html)` and `pickTicket(links, {date, time})`. The listing card's link is used when present. `fetchAll({ today })` reads event pages with up to 4 at a time, once per address, only for events from today on. If an event page fails to load, that event keeps `ticketUrl` null |
| test/existing-readers.test.js | Created | 6 tests: both listing fixtures, one inline row from Gdynia Główna, inline snippets of GCK event pages, and a `fetchAll` test with fetch replaced by a stub |
| test/fixtures/gdyniaGlowna.html | Created | Live /repertuar/ page, 2026-12-06, saved byte for byte (mixed line endings as served) |
| test/fixtures/gck.html | Created | Live /kalendarium/ page, 2026-12-06, saved byte for byte |

### Docs Changed
None

### Standard Candidates
- **Rule:** Before writing a reader that expects a per-event field from a listing page, probe the live page for that field. A listing can hold only a site-wide link, with the per-event link on the detail page or inside a script widget.
  - **Why:** The plan assumed both theatres' listings had ticket links in the Teatr Muzyczny style. Neither does.
  - **Where:** Any reader in src/sources/, including the new venue and ticket-site readers.
  - **Shown by:** the 3.1 probe (Gdynia Główna sells through an embedded Biletyna widget; GCK puts tixsel links only on event pages).
  - **Existing check:** none.

### Implementation Notes
Probe findings for each site:
- **Teatr Gdynia Główna** (teatrgdyniaglowna.pl/repertuar/): rows have no ticket link. The description says "BILETY W SPRZEDAŻY" (11 rows), "PREMIERA" (2), "WYMAGANA REZERWACJA (edukacja@…)" (10, school shows), or is empty (25). Event pages have no ticket link either. Tickets are sold on the site's /bilety/ page through a script-rendered Biletyna widget (`biletyna.pl/javascript?ifid=506`), which has no per-event URLs in its HTML. So rows marked "on sale" link to /bilety/. Rows with an empty description or "PREMIERA" keep null, because the site does not say tickets are on sale for them. A ticket link that appears in a row's description later is picked up first.
- **GCK** (gck.gdynia.pl/kalendarium/): listing cards link only to the event page. The menu has a general "Kup Bilet" link to gck.tixsel.pl/repertuar, which the reader deliberately skips. Event pages have "Bilety online" buttons linking to either:
  - `gck.tixsel.pl/wydarzenie/<slug>-DD-MM-YYYY-HH-MM` (one per date and time), or
  - `gck.tixsel.pl/repertuar/<slug>` (one per show).

  `pickTicket` prefers the link whose date and time match the event, otherwise it takes the first link. gck.tixsel.pl/repertuar itself is a 1.7 KB app shell rendered by script, so it cannot replace the event pages.
- The listing also contains past events (October and November), so event pages are only read for dates from today on. On the fixture that is 29 addresses instead of 72.
- Spec line 204 says "extract the ticket link where their markup has one". The GCK markup holding the link is the event page, which is why `fetchAll` reads it.

### Issues Encountered
- An escaping mistake in my own scripted edit left an invalid regex in gdyniaGlowna.js. I fixed it with Edit before running the tests. No other issues.

### Recommendations for Main Agent
- GCK `fetchAll` now takes about 9 seconds live instead of about 1. Group 2's "answer after the Gdynia places, at most about 4 seconds" means GCK will often be listed as still loading on the first answer after a wake-up. After that the result is cached for 3 hours. If GCK must be in the first answer, aggregate.js could return the listing first and add ticket links afterwards.
- Artystyczny Klub Malucha has separate Thursday and Friday tixsel links. Friday sessions get the first (Thursday) link because neither link carries a date. It is still the right show's ticket page.
- The Gdynia Główna rule depends on the exact wording "BILETY W SPRZEDAŻY". If the theatre changes the wording, the Bilety button disappears without any error.
