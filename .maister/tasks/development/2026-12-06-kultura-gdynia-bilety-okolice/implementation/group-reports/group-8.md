## Group 8 Execution Report

### Status: SUCCESS

### Steps Completed
- [x] 8.1 - Probed every live site (2026-12-06); saved trimmed fixtures; two are JSON, not HTML (see Notes)
- [x] 8.2 - Wrote 6 focused tests in test/sopot.test.js with the shared reader helper
- [x] 8.3 - `atelier.js` (Teatr Atelier, season page `repertuar-RRRR`)
- [x] 8.4 - `pgs.js` (PGS, WordPress REST; exhibitions multi-day with startDate/endDate)
- [x] 8.5 - `operaLesna.js` (Opera Leśna; seasonal list, an empty list is valid)
- [x] 8.6 - `muzeumSopotu.js` (Muzeum Sopotu, calendar for the current month)
- [x] 8.7 - `dworekSierakowskich.js` (Dworek Sierakowskich, WordPress REST); every reader has `meta.cities = ['sopot']`
- [x] 8.8 - `node --test test/sopot.test.js`: 6 passed, 0 failed, no network

### Standards Applied

None. The project has no `.maister/docs/standards/` and no INDEX.md. I followed the code conventions the spec names: ESM, zero dependencies, `util.js` helpers, Polish comments, English identifiers, and one reader per source with `meta`/`parse`/`fetchAll`.

| File | Rule | Source | How it was applied |
|------|------|--------|--------------------|
| none | | | |

### Test Results

**Command**: `node --test test/sopot.test.js`
**Result**: 6 passed, 0 failed, 0 skipped
**Output**:
```
✔ miejsca w Sopocie: meta z miastem sopot, pusta lub obca strona daje []
✔ Teatr Atelier: spektakle z repertuaru sezonu z datą i godziną
✔ Opera Leśna: wydarzenia z datą, godziną i linkiem do biletów
✔ Muzeum Sopotu: wystawy jako wielodniowe, wydarzenie z godziną
✔ Państwowa Galeria Sztuki: wystawy aktualne z zakresem dat i wydarzenia z „Kiedy”
✔ Dworek Sierakowskich: koncerty i wykłady z datą z tytułu, wystawa „czynna do”
ℹ pass 6
ℹ fail 0
```
Before implementation the file failed because the reader modules did not exist yet, which is expected.

I also ran a live check outside the tests, calling `fetchAll()` against the real sites: atelier returned 58 events (0 from today, off-season), pgs 169 (144 from today), operaLesna 6 (6), muzeumSopotu 114 (114), dworekSierakowskich 72 (57).

### Files Modified

| File | Action | Description |
|------|--------|-------------|
| src/sources/atelier.js | Created | Reads `teatratelier.pl/repertuar-<year>/` (`data-event-datetime`) |
| src/sources/pgs.js | Created | WP REST: current exhibitions (cat. 87, "Czas trwania wystawy") and events (cat. 73, "Kiedy"/"Termin") |
| src/sources/operaLesna.js | Created | `operalesna.pl/wydarzenia/`: date, time, stage (Klub pod Sceną), ticket link |
| src/sources/muzeumSopotu.js | Created | `muzeumsopotu.pl/kalendarium-wydarzen/`: exhibitions (from–to) and events with a time |
| src/sources/dworekSierakowskich.js | Created | WP REST `tps-dworek.pl`: date and time from the title or body, exhibition "czynna do" |
| test/sopot.test.js | Created | 6 tests |
| test/fixtures/atelier.html | Created | First 6 entries of the 2026 season page (18 KB) |
| test/fixtures/operaLesna.html | Created | Event list section (8 KB) |
| test/fixtures/muzeumSopotu.html | Created | Month navigation and list (7 KB) |
| test/fixtures/pgs.json | Created | **Replaces the plan's pgs.html**: the REST answer, 3 exhibitions + 10 posts (47 KB) |
| test/fixtures/dworekSierakowskich.json | Created | **Replaces the plan's dworekSierakowskich.html**: the REST answer, 12 posts (14 KB) |

### Docs Changed
None.

### Standard Candidates
- A multi-day event (exhibition) is emitted as one event per day, from max(start, today) to min(end, today + 60 days), each carrying `startDate`, `endDate`, `multiDay` and `time: null`, with `today` an injectable argument of `parse`. Why: `aggregate.js` filters by `e.date` within the range, so a single event dated to its start would drop out of every range after its opening day; a fixed `today` keeps parse tests deterministic. Where: every reader of a site with exhibitions or festivals (muzeumGdyni from group 4, the Gdańsk readers, trojmiasto.pl already does this per day). Shown by: pgs, muzeumSopotu and dworekSierakowskich. No existing check catches it.

### Implementation Notes

**Per-site status (live probe 2026-12-06)**

| Site | Status | How it is read / why |
|------|--------|----------------------|
| Teatr Atelier | readable (seasonal) | The ticket service `bilety.teatratelier.pl` is an Angular SPA, and its API `/api/event` answered **502** each time. The WordPress season page `teatratelier.pl/repertuar-<year>/` has every performance with `data-event-datetime`. The theatre plays July–August (Lato Teatralne), so in December there are 0 events from today onward, which is valid. |
| Państwowa Galeria Sztuki | readable | The HTML exhibition list has no dates, so I use WordPress REST `/wp-json/wp/v2/posts`: category 87 "Wystawy aktualne" (range from "Czas trwania wystawy", e.g. "22 października 2026 – 17 stycznia 2027", "4.12.2026-17.01.2027", "22 października – 29 listopada 2026") and category 73 "Wydarzenia" minus exhibitions (date from "Kiedy:"/"Termin |", or else the end of the title; time from "Godzina:"/"o godzinie"). Notices with no date (opening hours) are skipped. |
| Opera Leśna | readable (seasonal) | `operalesna.sopot.pl` has no HTTPS (http redirects to `operalesna.pl`), so I read `operalesna.pl/wydarzenia/`. Only the first page of the list ("wczytaj więcej" is not followed). |
| Muzeum Sopotu | readable | `kalendarium-wydarzen/` shows the current month only. Items tagged "Wystawa …" or with a from–to range are multi-day; "Wydarzenie" items have a time. |
| Dworek Sierakowskich | readable | `dworeksierakowskich.pl` does not exist (DNS). The site of Towarzystwo Przyjaciół Sopotu is `tps-dworek.pl`, which has no calendar. I read WordPress REST posts from categories 1, 8, 9, 10, 11, 12, with the date and time in the title or body; the exhibition end comes from "czynna do". Every post is a past date or a running exhibition, and the live check found 57 events from today, all from exhibition days. |

No site is deferred.

- **Multi-day events:** no existing reader produces exhibitions; only trojmiasto.js has `startDate`/`endDate`/`multiDay`, one event per day. Because `aggregate.js` filters by `e.date`, readers spread an exhibition across days in a window from today up to 60 days ahead (`parse(text, today = todayWarsaw())`). The client already folds these by `url` into "Trwające…" (`isOngoing`: `!time` or multiDay+wystawa).
- **Helper duplication:** `spanDays` is in three files and the date-token regex in two, because readers may add helpers only inside their own files. Moving them to `util.js` would be a natural follow-up.
- **Categories:** Atelier is `teatr` (`koncert` for koncert/recital/piosenki). For Opera Leśna, `mapCategory` is used, otherwise `koncert`, except tours ("zwiedzanie"/"spacer"). For PGS, workshops are `warsztaty`, meetings and debates `spotkanie`, guided tours, openings and walks `wystawa`. For Dworek, the WP category ids map to koncert/spotkanie/wystawa.
- **Generic title:** an Atelier "Koncert" item becomes "Koncert: <performer>" from its subtitle.
- **Fixture extensions:** pgs and dworekSierakowskich are saved as `.json` because the source is the REST answer, not a page. Fixtures were trimmed to the event-list section, with a comment marking the cut.

### Issues Encountered
- Atelier: `bilety.teatratelier.pl/api/event` → 502 Bad Gateway (also with Origin and Referer headers). I worked around it with the WordPress season page.
- `operalesna.sopot.pl` over HTTPS and `dworeksierakowskich.pl` → connection failure (the latter has no DNS). I used `operalesna.pl` and `tps-dworek.pl`.
- I started no processes. Probe copies are left in `.maister/scratch/sopot/`, which git ignores.

### Recommendations for Main Agent
- Group 9 (registration): the five readers sit in `src/sources/{atelier,pgs,operaLesna,muzeumSopotu,dworekSierakowskich}.js` with `meta.cities = ['sopot']`. Note the fixture extensions (`pgs.json`, `dworekSierakowskich.json`).
- README: no Sopot reader is deferred; Atelier and Opera Leśna are seasonal, so "⚠ 0 wydarzeń" off-season is normal for Atelier.
- Consider moving `spanDays` and the Polish date-token parser into `src/util.js`, since group 4's muzeumGdyni probably needs the same.
- PGS: `fetchAll` makes 2 requests (exhibitions + events), Dworek 1, the others 1 each.
