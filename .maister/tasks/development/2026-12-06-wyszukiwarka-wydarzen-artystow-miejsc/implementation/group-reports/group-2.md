## Group 2 Execution Report

### Status: SUCCESS

Caveat: no browser tool was available in this session (only WebFetch, which cannot reach a local server), so the desktop and 390 px check in step 2.8 was done by reading markup and CSS against the mockups. No browser check was run.

### Steps Completed
- [x] 2.1 - Wrote 4 tests first (emptyHtml plain, with search and clear button, escaping of q, English "Clear search"). Run before implementation: all 4 failed with `A.emptyHtml is not a function`.
- [x] 2.2 - Added i18n keys `search.label`, `search.clear`, `empty.search` and updated `search.placeholder` in PL and EN (public/i18n.js).
- [x] 2.3 - Added `emptyHtml(q, lang)` to public/app.js, exported on `globalThis.kulturaApp`, used in `render()` for the empty list.
- [x] 2.4 - Added one delegated click handler on `#results` for `[data-clear-search]`: cancels the pending debounce, empties `#q`, sets `state.q = ''`, renders, focuses `#q`.
- [x] 2.5 - Moved `#q` into a new first row `div.row.search-row` in public/index.html, wrapped in `label.search` with the inline SVG (`stroke="currentColor"`, `aria-hidden="true"`) and `data-i18n-attr="placeholder:search.placeholder;aria-label:search.label"`. The last row keeps the three toggles.
- [x] 2.6 - Added the mockup's search rules to public/style.css, plus `.empty .ghost { margin-top: 12px; }`.
- [x] 2.7 - Added 2 gap tests (stem boundary: "gala" stays whole, "kinie" becomes "kini"; capitalised inflected adjective with Polish letters: "Kolędowy" finds "Koncert kolęd"). Total new tests: 6 (4 required, 2 gap), within the limits of 3-5 plus at most 3.
- [x] 2.8 - Checked by reading markup and CSS against the three mockups (see Visual Compliance). No browser check run.
- [x] 2.9 - Ran only the two feature test files: 18 passed, 0 failed.

### Standards Applied

None. The plan lists no standards and the project has no `.maister/docs/INDEX.md`. The project rule from the prompt (English comments and logs, Polish UI with English beside it in i18n) was followed in the new comment and the EN keys; it is not a standards file, so it is not a table row.

| File | Rule | Source | How it was applied |
|------|------|--------|--------------------|
| None | | | |

### Visual Compliance

No browser was available, so every mark below is from reading the code against the mockup. None was confirmed by rendering.

- ✓ analysis/design-context/mockups/versions/v002/strona-glowna-wyszukiwarka.html — screen:strona-glowna-wyszukiwarka — the search row is the first `.row` in `section.controls`, before "Kiedy"; `label.search` takes full width (`flex: 1`); the last row keeps only the three toggles (kids, tickets, hideClosed).
- ✓ analysis/design-context/mockups/versions/v002/strona-glowna-wyszukiwarka.html — component:search-box — `label.search` wraps the outline SVG (`stroke="currentColor"`, `aria-hidden="true"`) and `#q`. The icon is `--muted` at rest and `--accent` on `:focus-within`. The input has 40px left padding and 1rem font. Placeholder is "Szukaj: wydarzenie, artysta, miejsce…". No emoji in the search box.
- ✓ analysis/design-context/mockups/versions/v002/brak-wynikow-wyszukiwania.html — screen:brak-wynikow-wyszukiwania — `emptyHtml` gives "Nic nie pasuje do wyszukiwania „{q}” i filtrów. Wyczyść wyszukiwanie albo …", with the query escaped, then the existing suggestions in the same sentence.
- ✓ analysis/design-context/mockups/versions/v002/brak-wynikow-wyszukiwania.html — component:clear-search — `button.ghost[data-clear-search]` reads "Wyczyść wyszukiwanie" / "Clear search", placed after `<br>` so it sits on its own line with `.empty .ghost { margin-top: 12px }`. The click handler empties `#q`, sets `state.q` to '', re-renders and focuses `#q`. The click path was not run in a browser; it was checked by reading only.
- ✓ analysis/design-context/mockups/versions/v002/strona-glowna-wyszukiwarka-telefon.html — screen:strona-glowna-wyszukiwarka-telefon — same markup and CSS as desktop. The `.row` flex wrap with `label.search { flex: 1 }` keeps the row first and full width. The icon is at 12px left and 18px wide, and the input text starts at 40px, so they do not overlap. The existing 640 px rules need no change.

### Test Results

**Command**: `node --test test/client.test.js test/i18n.test.js`
**Result**: 18 passed, 0 failed, 0 skipped
**Output**:
```
✔ emptyHtml bez wyszukiwania zostawia dotychczasowy komunikat
✔ emptyHtml z wyszukiwaniem nazywa szukany tekst i ma przycisk czyszczenia
✔ emptyHtml escapuje szukany tekst
✔ emptyHtml po angielsku: „Clear search” na przycisku i zdanie z szukanym tekstem
✔ słowniki pl i en mają te same klucze (także formy liczby mnogiej)
✔ t wstawia {placeholdery} i wraca do polskiego tekstu, gdy brak klucza
✔ plural daje polskie i angielskie formy; locale zwraca pl-PL / en-GB
ℹ tests 18  ℹ pass 18  ℹ fail 0
```
(The 5 search tests from group 1 and the 2 gap tests also pass. The full output was not captured here.)

**Analysis**: The 4 empty-state tests failed before implementation (`A.emptyHtml is not a function`), as step 2.1 requires. The i18n parity test passed with the new keys and needed no new test. The full suite was not run, as step 2.9 requires.

### Files Modified

| File | Action | Description |
|------|--------|-------------|
| public/i18n.js | Modified | Added `search.label`, `search.clear`, `empty.search`; updated `search.placeholder` (PL and EN) |
| public/app.js | Modified | Added `emptyHtml(q, lang)`, exported it, used it in `render()`, added the delegated clear handler on `#results` |
| public/index.html | Modified | Moved `#q` into a new first `.search-row` with `label.search` and the SVG icon |
| public/style.css | Modified | Added search-box rules and `.empty .ghost` margin |
| test/client.test.js | Modified | Added 4 empty-state tests and 2 search gap tests |

test/i18n.test.js was listed in the group's files but was not changed: its existing parity test covers the new keys.

### Docs Changed

None.

### Standard Candidates

- A button inside a container that is re-rendered with `innerHTML` must use one delegated listener on the container, set up once, not a listener on the button, because the button is replaced on every render. Shown by: the clear button in the empty list is recreated by each `render()`. The check that catches it: none in the project yet. Where: any module that re-renders a list or box with `innerHTML` and has a button inside it.

### Implementation Notes

- `emptyHtml` escapes the whole message once, with the raw `q` passed to `I18N.t`. This avoids double escaping, which would happen if `q` were escaped before being substituted and the message then escaped again.
- The empty message without a search is byte-identical to the old text, so the first test pins it.
- The clear handler sits next to the `#q` listener inside `init()` so it can use the same `qTimer`.
- No server, storage or URL change. `state.q` is still not saved by `savePrefs()`.
- Nothing was started, so no process needs stopping.

### Issues Encountered

- No browser tool was available. Step 2.8 was done by reading only, and no rendered check of the desktop or 390 px layout was run.
- The file `test/client.test.js` showed a note that it had changed on disk during the session. Reading it back showed the group 1 tests and my appended tests in place, so nothing was lost.

### Recommendations for Main Agent

- Run the browser check (verification has one): load the page at desktop width and at 390 px, compare with the two search-row mockups, type a query with no match (e.g. "Podsiadło"), press "Wyczyść wyszukiwanie", and switch PL/EN to confirm the placeholder, label, message and button change.
- The spec's known limit stands: forms with a changed last consonant ("teatrze") do not find "teatr". The tests pin today's suffix list.
