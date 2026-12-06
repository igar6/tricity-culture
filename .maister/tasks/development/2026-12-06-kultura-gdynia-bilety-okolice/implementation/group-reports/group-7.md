## Group 7 Execution Report

### Status: SUCCESS

### Steps Completed
- [x] 7.1 - Probed the four live sites, saved trimmed HTML fixtures (all `.html` as planned), none blocked
- [x] 7.2 - Wrote 7 focused tests in test/gdansk-clubs.test.js with the shared reader helper
- [x] 7.3 - src/sources/zak.js (Klub Żak)
- [x] 7.4 - src/sources/nck.js (Nadbałtyckie Centrum Kultury)
- [x] 7.5 - src/sources/b90.js (B90)
- [x] 7.6 - src/sources/staryManez.js (Stary Maneż); all four with `meta.cities = ['gdansk']`
- [x] 7.7 - `node --test test/gdansk-clubs.test.js`: 7/7 pass, no network

### Standards Applied

| File | Rule | Source | How it was applied |
|------|------|--------|--------------------|
| none | | | No standards exist (no .maister/docs/INDEX.md, no standards folder); followed the codebase conventions in the spec's Standards Compliance (ESM, zero deps, 2-space, single quotes, Polish comments, one reader per source, muzyczny.js shape) |

### Test Results

**Command**: `node --test test/gdansk-clubs.test.js`
**Result**: 7 passed, 0 failed, 0 skipped
**Output**:
```
✔ wszystkie cztery czytniki to miejsca w Gdańsku
✔ Klub Żak: data, godzina, kategoria, wydarzenia wielodniowe
✔ NCK: godzina z opisu, scena, kategoria z tagów; wydarzenia spoza Gdańska pominięte
✔ B90: koncerty z datą i adresem strony wydarzenia
✔ Stary Maneż: kilka godzin to kilka wydarzeń, link do biletów, odwołane
✔ strona bez listy wydarzeń (zmieniona lub zablokowana) daje pustą listę
✔ Klub Żak fetchAll: kategorie ze stron filtra, bez powtórzeń, bez sieci
ℹ tests 7  pass 7  fail 0
```

Live check during implementation (not part of the tests): `fetchAll()` returned Żak 389 day-entries (31 events, multi-day ones expanded per day), NCK 21, B90 12, Stary Maneż 62.

### Files Modified

| File | Action | Description |
|------|--------|-------------|
| src/sources/zak.js | Created | Klub Żak reader: list tiles, year inferred from `today`, multi-day ranges expanded per day (last 92 days max), category guessed, filter pages fill unknown ones |
| src/sources/nck.js | Created | NCK reader: teaser date, time from "godz. HH:MM", stage/address per seat, category from tags, non-Gdańsk events dropped, 2 pages max |
| src/sources/b90.js | Created | B90 reader: date/year from list, category koncert, time null |
| src/sources/staryManez.js | Created | Stary Maneż reader: one event per listed time, range gives endTime, ticket link only for "Bilety"/"Przedsprzedaż", `cancelled` for "Wydarzenie odwołane" |
| test/gdansk-clubs.test.js | Created | 7 tests |
| test/fixtures/zak.html | Created | Trimmed list section of klubzak.com.pl/pl/kalendarz (44 KB) |
| test/fixtures/nck.html | Created | Trimmed list of nck.org.pl/pl/kalendarium (42 KB) |
| test/fixtures/b90.html | Created | Trimmed event list of b90.pl/music_event/ (25 KB) |
| test/fixtures/staryManez.html | Created | Trimmed list of starymanez.pl/wydarzenia (68 KB) |

### Docs Changed
None

### Standard Candidates
- A reader whose site gives dates without a year takes "today" as an option of `parse` instead of reading the clock inside it — why: `inferYear` picks the year nearest to today, so a saved page tested a few months later yields different dates and the test breaks on its own; where: every reader for a site that prints "DD Mmm" or "DD.MM" without a year (theatres, clubs, ticket listings), not only Klub Żak; shown by: `zak.parse(html, { today })` in test/gdansk-clubs.test.js; no check catches it today.

### Implementation Notes

Per-site status:

| Site | Status | Why / how |
|------|--------|-----------|
| Klub Żak | readable | The plan's domain zak.gda.pl no longer resolves; the club is at klubzak.com.pl. HTML list (no JSON-LD) with day + month abbreviation (no year) and an hour for single events; ranges "Od … Do …" for film runs, exhibitions, workshop series. No ticket links in the list (ticketUrl null). |
| Nadbałtyckie Centrum Kultury | readable | Correct domain is nck.org.pl (nck.pl is the national NCK in Warsaw). Drupal HTML list, 15 per page, latest first; fetchAll reads at most 2 pages. Events in other Pomeranian towns (Ustka, Kwidzyn) are dropped. No ticket links in the list. |
| B90 | readable | JSON-LD describes only the page. HTML list has date and year but no hour (time null); ticket links are only on each event's page (ticketUrl null). |
| Stary Maneż | readable | HTML list with full date, weekday and hours; "Bilety" buttons link to the event page's #tickets section, used as ticketUrl. |

- Multi-day Żak events follow trojmiasto.js: one entry per day with `startDate`, `endDate`, `multiDay`, so the client's "ongoing" fold groups them. Capped at the last 92 days of a range so a long series stays bounded.
- Żak's category filter pages are wider than their names suggest ("spektakl" also lists dance workshops), so a filter category only fills in where the guess from badge and title is "inne". The first test draft expected the filter to override every guess. After seeing the live data I changed that rule and, as a separate named step, the two assertions that encoded it.
- Readers add fields some existing readers do not have (`endTime`, `cancelled` on Stary Maneż; `startDate`/`endDate`/`multiDay` on Żak), all already used by trojmiasto.js.
- Readers are not registered in aggregate.js (group 9 does that).

### Issues Encountered
- zak.gda.pl does not resolve (curl 000); found klubzak.com.pl instead.
- nck.pl is a different institution; switched to nck.org.pl.
- No test failures beyond the expected red run before the readers existed.

### Recommendations for Main Agent
- README "deferred" list: none of these four is deferred.
- Known category quirks from `mapCategory` (src/util.js, not changed): Stary Maneż's "Zimowe klimaty" fair becomes "wystawa" because its subtitle says "wystawców"; Żak's "RAVE YOUR BODY" workshop series becomes "koncert". Many Stary Maneż shows end up "inne".
- B90 ticket links could come from each event page (`tickets-list` → "KUP BILET"), 12 extra requests; not done.
- Scratch probe files are in .maister/scratch/g7/.
