## Group 6 Execution Report

### Status: SUCCESS

### Steps Completed
- [x] 6.1 - Probed all five sites live; saved trimmed fixtures (all HTML, names as planned; miniatura.html holds the admin-ajax.php HTML fragment rather than the page); no site blocks reading
- [x] 6.2 - Wrote 6 focused tests in test/gdansk-stages.test.js using the shared reader helper
- [x] 6.3 - wybrzeze.js: `meta.cities = ['gdansk', 'sopot']`, city per event from the stage's city label (Scena Kameralna -> Sopot)
- [x] 6.4 - szekspirowski.js (Elementor calendar list, up to 3 pages)
- [x] 6.5 - operaBaltycka.js (current and next month via `?yearMonth=`)
- [x] 6.6 - filharmonia.js (Event Booking timeline, up to 4 pages of 10)
- [x] 6.7 - miniatura.js (admin-ajax POST, `kids: true`); all Gdańsk readers `meta.cities = ['gdansk']` except Wybrzeże
- [x] 6.8 - Group tests pass, no network

### Standards Applied

| File | Rule | Source | How it was applied |
|------|------|--------|--------------------|
| None | | | No standards in .maister/docs; followed the reader pattern of src/sources/muzyczny.js (meta/parse/fetchAll, util.js helpers, Polish comments) |

### Test Results

**Command**: `node --test test/gdansk-stages.test.js`
**Result**: 6 passed, 0 failed, 0 skipped
**Output**:
```
✔ Teatr Wybrzeże: Scena Kameralna w Sopocie, pozostałe sceny w Gdańsku
✔ Gdański Teatr Szekspirowski: daty z kalendarium, bilety, kategorie
✔ Opera Bałtycka: data i godzina z adresu wydarzenia, bilety24, edukacja dla dzieci
✔ Polska Filharmonia Bałtycka: sala, bilety, wydarzenia poza Gdańskiem pominięte
✔ Teatr Miniatura: teatr dla dzieci, data z nagłówka miesiąca
✔ nieczytelna strona: parse zwraca [] i fetchAll zwraca [] zamiast błędu
ℹ tests 6  pass 6  fail 0
```

**Analysis**: One failure on the first run: Miniatura returned no events because splitting on `<div class="repertoire__day` also split at `repertoire__dayname`, separating the day heading from its events. Root cause in the reader; fixed by splitting on `<div class="repertoire__day ` (with the trailing space).

### Files Modified

| File | Action | Description |
|------|--------|-------------|
| src/sources/wybrzeze.js | Created | Teatr Wybrzeże reader, city per stage (Gdańsk / Sopot) |
| src/sources/szekspirowski.js | Created | Gdański Teatr Szekspirowski reader |
| src/sources/operaBaltycka.js | Created | Opera Bałtycka reader |
| src/sources/filharmonia.js | Created | Polska Filharmonia Bałtycka reader |
| src/sources/miniatura.js | Created | Teatr Miniatura reader (POST to admin-ajax.php) |
| test/gdansk-stages.test.js | Created | 6 tests |
| test/fixtures/wybrzeze.html | Created | 3 repertoire days (13 KB) |
| test/fixtures/szekspirowski.html | Created | 9 calendar items (26 KB) |
| test/fixtures/operaBaltycka.html | Created | 6 repertoire items (20 KB) |
| test/fixtures/filharmonia.html | Created | page-1 event list, 10 events (23 KB) |
| test/fixtures/miniatura.html | Created | admin-ajax response, first month (67 KB) |

### Docs Changed
None

### Standard Candidates
- A reader that splits markup on a class-name prefix must include the delimiter after the class name (space or closing quote), because the prefix also matches longer sibling class names — why: `repertoire__day` matched `repertoire__dayname` and the reader silently returned no events; where: every HTML reader in src/sources/ that uses `split('<div class="…')` or prefix regexes over class attributes; shown by: the Miniatura test failing with "brak wydarzeń"; caught by: the reader's fixture test asserting a non-empty list (assertEvents).

### Implementation Notes

Per-site status (all probed live on 2026-12-06; none has JSON-LD or a public JSON API, all readable through HTML):

| Site | Status | How it is read | Live result |
|------|--------|----------------|-------------|
| Teatr Wybrzeże (teatrwybrzeze.pl/repertuar) | readable | server-rendered `<article>` rows with `dateTime`, stage and city label; two months per page | 91 events (73 Gdańsk, 18 Sopot), 56 with ticket link |
| Gdański Teatr Szekspirowski (teatrszekspirowski.pl/kalendarium/) | readable | Elementor loop items; date "13 gru 2026", time "13.00"; up to 3 pages (`/kalendarium/N/`). The planned /repertuar/ is 404 | 39 events, 34 with ticket link |
| Opera Bałtycka (operabaltycka.pl/repertuar) | readable | `repertoire-list-item`; date and time from the event URL `/wydarzenie/slug/YYYY-MM-DD_HH:MM`; two months via `?yearMonth=` | 36 events, 33 with ticket link |
| Polska Filharmonia Bałtycka (filharmonia.gda.pl/repertuar) | readable | Event Booking timeline, `d/m/yyyy` + `eb-time`; up to 4 pages (`?layout=timeline&start=N`) | 37 events, 13 with ticket link |
| Teatr Miniatura (teatrminiatura.pl/repertuar/) | readable | page loads its repertoire by JS; reader POSTs `action=w360_filter_repertuar&data_type=repertuar-full` to admin-ajax.php (HTML fragment, three months) | 99 events, 53 with ticket link |

Decisions:
- Wybrzeże: city comes from the site's own city label via `canonicalCity`, falling back to Sopot for Scena Kameralna and Gdańsk otherwise; `/spektakle/` -> teatr, `/wydarzenia/` -> `mapCategory`.
- Szekspirowski: items with a date range (guided tours, a weeks-long exhibition) are skipped, since they have no single date; category and `kids` come from the WordPress `wydarzenie-*` classes.
- Opera: label "edukacja" -> `kids: true`, category dzieci; sold-out shows have `ticketUrl: null`.
- Filharmonia: events whose hall carries a map link to an outside place (e.g. Centrum Kultury w Gniewinie) are dropped, since they are not in Gdańsk; `kids` from familij/dzieci/edukacyjn in the title.
- Miniatura: the year comes from the month heading, and the day heading gives day and month. Uses its own POST fetch inside the file because util.fetchText only does GET.
- All `fetchAll` functions throw on HTTP errors, as muzyczny.js does. A page that answers but has no recognizable markup returns `[]` (tested with a stubbed fetch).

### Issues Encountered
The Miniatura split bug, fixed as described above. No other issues. I started no processes. The live probe copies stay in .maister/scratch/g6/.

### Recommendations for Main Agent
- Group 9 should register the five readers. Wybrzeże covers both `gdansk` and `sopot`, so it belongs to both footer groups or needs a choice of one.
- The README deferred list needs no entries from this group.
- The planned Szekspirowski URL /repertuar/ does not exist; the reader uses /kalendarium/.
