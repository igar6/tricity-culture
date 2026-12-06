## Group 11 Execution Report

### Status: SUCCESS

### Steps Completed
- [x] 11.1 - Tests: test/client.test.js (4 tests: calendarHref, sourceStatus + footerHtml groups, refreshLabel, matches with Okolice) and test/i18n.test.js (3 tests: same keys, t placeholders and Polish fallback, plural pl/en and locale)
- [x] 11.2 - index.html: separator and "+ Okolice" chip (`#okolice`) in `#cities`; `#partial` bar; footer `#sources` plus `.refresh-box` with `#refreshNote`
- [x] 11.3 - style.css: `.chips .sep`, `.okolice`, `.partial`, `.cal`, `.foot .warn`, `.foot .grp`, `.ghost[disabled]`, `.refresh-box`, phone rules (side wraps, refresh box left) copied from the mockup stylesheet
- [x] 11.4 - app.js: `okolice` (default off) and `lang` in state and `kultura-prefs`; chip toggles, saves, reloads; `okolice=1` sent; `matches(e, st)` rejects `nearby` events when off
- [x] 11.5 - Card: warm "okolice" tag after the category tag; "📅 Do kalendarza" link after Bilety, absent when cancelled (ongoing fold cards too)
- [x] 11.6 - Progressive loading: poll every 2 s while `complete` is false, stop after 90 s, `reqId` guard, scroll position kept on poll re-renders, partial bar with pending source names, "(na razie)" in day counts
- [x] 11.7 - Footer in up to four groups (gdynia, gdansk, sopot, service; a group only when it has sources) with ✓ / ⚠ 0 wydarzeń (title) / ✗ błąd (error as title) / …
- [x] 11.8 - Refresh: disabled while loading ("Trwa wczytywanie…") or until `nextAt` ("Odświeżono przed chwilą · ponownie za N min", N rounded up), otherwise "Dane z HH:MM" from `dataAt`; a timer re-renders it (≤30 s steps) and re-enables it at `nextAt`
- [x] 11.9 - public/i18n.js: plain script, `globalThis.kulturaI18n = { pl, en, t, plural, locale }`, every interface text keyed
- [x] 11.10 - "PL | EN" switch in the header; `data-i18n` / `data-i18n-attr` on static texts (incl. `<title>`, placeholder, Okolice title, aria-label); `applyLang()` sets texts and `<html lang>`; switching re-renders the loaded data without a request; dates through `Intl` with `locale(lang)`
- [x] 11.11 - Group tests pass

### Standards Applied

None (the project has no `.maister/docs/INDEX.md` and the plan lists no standards; existing code conventions followed: 2-space indent, Polish comments, plain browser JS, `esc()` on every built HTML value, LF in app.js/index.html, CRLF kept in style.css).

| File | Rule | Source | How it was applied |
|------|------|--------|--------------------|
| none | | | |

### Visual Compliance
- ✓ strona-glowna.html — screen:strona-glowna — "Gdzie" row Gdynia, Sopot, Gdańsk, separator, "+ Okolice"; nearby cards show with Okolice on; empty text exactly "Nic nie pasuje do filtrów. Spróbuj poszerzyć porę dnia, dodać miasto, włączyć „Okolice” albo wyczyścić kategorie."; footer groups and "Dane z HH:MM". Met. (⚠ minor: the mockup draws the category "Film"; the existing label "Kino" was kept — not in the acceptance criteria, cards' names are illustrative.)
- ✓ component:chip-okolice — dashed muted border off, solid accent on; title lists the six towns; off by default; saved in `kultura-prefs`. Met.
- ✓ component:tag-okolice — warm `tag kid` "okolice" right after the category tag, before source tags; only when `e.nearby`. Met.
- ✓ strona-glowna-telefon.html — at ≤640 px chips wrap (existing flex-wrap), `.side` moves under the text (existing rule, now with flex-wrap), `.refresh-box` aligns left. Met.
- ✓ wczytywanie-po-wybudzeniu.html — day counts "N wydarzeń (na razie)" while incomplete; pending sources "…" in the footer; refresh disabled with "Trwa wczytywanie…" while polling; bar hidden and list filled on completion with scroll restored; fetch error "Nie udało się pobrać danych: …". Met.
- ✓ component:partial-loading-bar — soft accent bar with spinner, "Wczytuję dalej…" then pending names joined by ", " in muted colour; hidden when `complete` (also hidden when polling stops at 90 s). Met.
- ✓ wczytywanie-po-wybudzeniu-telefon.html — same states; bar is `flex-wrap: wrap`. Met.
- ✓ karta-wydarzenia.html — every source tag listed; side order price, Bilety, calendar; no ticket → calendar only; cancelled → neither; ongoing fold cards keep both (the mockup's fold draws the calendar only on some ongoing cards; implemented per the acceptance text: every non-cancelled card). Met.
- ✓ component:btn-calendar — outlined `.cal` "📅 Do kalendarza", title "Pobierz plik .ics do kalendarza w telefonie", plain `<a href="/api/ics?…">` built with URLSearchParams (title, date, time, endTime, endDate for multi-day, venue[, stage], address, city, url; empty left out); absent on cancelled. Met.
- ✓ stopka-ze-statusem-zrodel.html — groups in order "Miejsca w Gdyni:", "Miejsca w Gdańsku:", "Miejsca w Sopocie:", "Serwisy:", each `span.grp` on its own line, " · " separators; Gdańsk/Sopot only when their sources are in the answer; footer empty before first load (the old "Źródła:" prefix was dropped as in the mockup). Met.
- ✓ component:source-warning — warm "⚠ 0 wydarzeń" with the title when `ok` and `count` 0; "✗ błąd" with the error as title; "✓" otherwise. Met.
- ✓ component:refresh-throttled — disabled until `refresh.nextAt` with "Odświeżono przed chwilą · ponownie za N min" (ceil); otherwise "Dane z HH:MM" (Europe/Warsaw) from `dataAt`. Met.
- ✓ PL | EN switch (not in mockups) — small, right-aligned in the header, chip style; because the header is accent-coloured, the active language is a filled white chip with accent text and the inactive one is outlined white (the plain `.on` accent fill would be invisible on the accent header). PL default; choice saved in `kultura-prefs`; `<html lang>` follows.

### Test Results

**Command**: `node --test test/client.test.js test/i18n.test.js`
**Result**: 7 passed, 0 failed, 0 skipped
**Output**:
```
✔ calendarHref buduje link /api/ics z polami wydarzenia i pomija puste
✔ status źródła: ✓, ⚠ 0 wydarzeń, ✗ błąd, … i grupy w stopce
✔ refreshLabel: wczytywanie, blokada do nextAt (minuty w górę) i "Dane z HH:MM"
✔ matches: wydarzenia z okolic tylko z włączonymi „Okolicami”, miasta według wyboru
✔ słowniki pl i en mają te same klucze (także formy liczby mnogiej)
✔ t wstawia {placeholdery} i wraca do polskiego tekstu, gdy brak klucza
✔ plural daje polskie i angielskie formy; locale zwraca pl-PL / en-GB
ℹ tests 7  ℹ pass 7  ℹ fail 0
```
Before implementation both files failed (missing `public/i18n.js` / `kulturaApp`).

Extra manual check (no server, no network): `.maister/scratch/group11/smoke-dom.mjs` runs i18n.js + app.js against a stub DOM and fake `fetch` (incomplete then complete answer). Observed: first answer renders "1 wydarzenie (na razie)", bar "Wczytuję dalej… trojmiasto.pl", refresh disabled "Trwa wczytywanie…", footer "…" for pending; the 2 s poll fills the list, restores scrollY, hides the bar, re-enables refresh with "Dane z 14:20"; switching to EN updated `<html lang>`, prefs and all built texts without a new request ("Today, Sunday 6 December", "2 events", "Places in Gdynia:", "⚠ 0 events"); the Okolice chip sent `okolice=1`, saved it and showed the nearby card with the "nearby" tag. No server was started.

### Files Modified

| File | Action | Description |
|------|--------|-------------|
| C:\Users\rygie\projects\kultura-trojmiasto\public\i18n.js | Created | pl/en dictionaries, t, plural (Intl.PluralRules), locale on `globalThis.kulturaI18n` |
| C:\Users\rygie\projects\kultura-trojmiasto\public\app.js | Modified | pure helpers (matches, calendarHref, sourceStatus, footerHtml, refreshLabel) exposed on `globalThis.kulturaApp`; okolice/lang prefs; polling; card tag and calendar link; grouped footer; refresh box; language apply; DOM wiring moved into `init()`, run only when `document` exists |
| C:\Users\rygie\projects\kultura-trojmiasto\public\index.html | Modified | PL/EN switch, data-i18n keys, Okolice chip + separator, partial bar, refresh box, i18n.js before app.js |
| C:\Users\rygie\projects\kultura-trojmiasto\public\style.css | Modified | new rules from the mockup stylesheet + language switch style (CRLF kept) |
| C:\Users\rygie\projects\kultura-trojmiasto\test\client.test.js | Created | 4 client helper tests |
| C:\Users\rygie\projects\kultura-trojmiasto\test\i18n.test.js | Created | 3 i18n tests |

### Docs Changed

None

### Standard Candidates

- A browser script that tests must load keeps its pure helpers free of DOM access and starts its DOM wiring only behind `typeof document !== 'undefined'`, publishing the helpers on one `globalThis` object — why: under `"type": "module"` Node imports `public/*.js` as ESM, and any top-level `document`/`localStorage` use throws before a test can run; where: every script in `public/` that a `test/*.test.js` imports (i18n.js, app.js, any future page script); shown by: test/client.test.js importing public/app.js; check: the client tests fail at import if a top-level DOM access slips in.

### Implementation Notes

- `matches(e, st)` now takes the filter state explicitly (render passes `state`) so it is testable; behaviour otherwise unchanged plus the `nearby` rule.
- Plural entries are objects (`one/few/many/other`) in the dictionary; `plural(lang, n, key)` selects by `Intl.PluralRules(locale(lang))` and fills `{n}`. Summary uses pluralised phrases ("1 wydarzenie o konkretnej godzinie", "0 trwających"); EN "2 events at a set time + 0 ongoing".
- City chip names (Gdynia, Sopot, Gdańsk), the brand "Kultura Trójmiasto", the "zł" currency and town names in the Okolice title stay as they are in EN (proper names). Event titles, venues, notes, source names and server error text are shown as received.
- Polling: a poll never re-sends `refresh=1`; a failed poll retries until the 90 s limit while the shown data stays; a failed first request shows the error in the summary. `phase` ('loading' | 'ready' | 'error') and `polling` decide summary text, bar and refresh state, so a language switch mid-load renders correctly.
- Calendar link passes `venue` as "venue, stage" when a stage exists, `endDate` only for multi-day events ending after `date`, and `url` falls back to the first source link.

### Issues Encountered

None

### Recommendations for Main Agent

- A live browser check of the page against the real server (phone width, PL/EN, wake-up polling) is still worth doing in verification; this group verified with tests and a stub-DOM smoke run only (no network).
- The `nextAt` comparison uses the browser clock against the server's timestamp; a badly skewed client clock shifts the lock time (server still enforces the 5-minute window).
- Scratch file left at C:\Users\rygie\projects\kultura-trojmiasto\.maister\scratch\group11\smoke-dom.mjs (git-ignored folder).
