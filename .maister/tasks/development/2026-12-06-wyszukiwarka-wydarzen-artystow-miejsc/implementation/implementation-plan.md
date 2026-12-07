# Implementation Plan: Wyszukiwarka wydarzeń, artystów i miejsc

## TL;DR
Two task groups, one after the other: first the matching rules with their tests, then the search box, texts and empty state.
They run in order because both change the same script and test file.

## Key Decisions
- Two groups rather than four — the change touches five files and one function; more groups would only add hand-offs.
- Matching first, look second — the empty state and its tests rely on the new matching helpers being exported.
- The test review closes the second group — with two groups a separate review group would cost more than it finds.

## Open Questions / Risks
- Both groups edit the main script and its test file, so they cannot run side by side → declared in both groups so the executor serialises them.
- Mockup pictures were never captured, so the look is checked against the mockup pages by hand → the browser check at verification settles it.

## Overview
Total Steps: 15
Task Groups: 2
Expected Tests: 8-14

## Implementation Steps

### Task Group 1: Search matching
**Dependencies:** None
**Files to Modify:** public/app.js, test/client.test.js
**Tier:** standard — new folding and stemming behaviour in one function
**Serves:** 3, 4, 5, 6, 7, 8, 9
**Estimated Steps:** 6

- [x] 1.0 Complete search matching
  - [x] 1.1 Write 5-7 focused tests in test/client.test.js for `matches` with a non-empty `q` (requirements 3–7)
    - "lodz" finds "Łódź", "zak" finds "Żak"; "muzyczny" finds "Teatr Muzyczny" and "Teatru Muzycznego"; "Muzycznego" finds "Teatr Muzyczny"
    - all words required ("teatr sopot" misses a Gdynia theatre); artist found in note and in stage
    - guard: `searchStem('kino')` is "kino" and "kino" does not match "Kinga Rusin"; `searchStem('muzycznymi')` is "muzyczn"
  - [x] 1.2 Add `fold(s)` to public/app.js: lowercase, ł→l, NFD, strip combining marks (spec, Matching rules)
  - [x] 1.3 Add `searchStem(w)` with the spec's suffix list, longest first, minimum 4 letters left
  - [x] 1.4 Change the `q` branch of `matches` to fold the haystack and test each typed word's stem as a substring; other checks untouched
  - [x] 1.5 Export `fold` and `searchStem` on `globalThis.kulturaApp`; leave `state.q`, debounce and `savePrefs()` as they are (requirements 8, 9)
  - [x] 1.6 Ensure search matching tests pass
    - Run ONLY the tests written in 1.1 plus the existing `matches` test
    - Do NOT run entire test suite

**Acceptance Criteria:**
- The 5-7 new tests pass
- Code comments in English
- No change to URL handling or saved preferences

### Task Group 2: Search box, texts and empty state
**Dependencies:** 1
**Files to Modify:** public/index.html, public/style.css, public/i18n.js, public/app.js, test/client.test.js, test/i18n.test.js
**Tier:** light — copies the mockup's markup and styles and the existing footer helper pattern
**Serves:** 1, 2, 10, 11
**Visual References:**
- mockup: analysis/design-context/mockups/versions/v002/strona-glowna-wyszukiwarka.html
  element: screen:strona-glowna-wyszukiwarka
  locator: section.controls, lines 198-201 (search row first, before the "Kiedy" row)
  acceptance: search row is the first row of the filter bar, full width; the last row keeps only the three toggles
- mockup: analysis/design-context/mockups/versions/v002/strona-glowna-wyszukiwarka.html
  element: component:search-box
  locator: styles lines 177-183, markup line 201
  acceptance: label.search wraps inline outline SVG (stroke currentColor, aria-hidden) and #q; icon grey (--muted) at rest, sea blue (--accent) on focus; larger input with left padding for the icon; no emoji; placeholder "Szukaj: wydarzenie, artysta, miejsce…"
- mockup: analysis/design-context/mockups/versions/v002/brak-wynikow-wyszukiwania.html
  element: screen:brak-wynikow-wyszukiwania
  locator: div.empty, lines 239-240
  acceptance: message names the search text in „…”, puts clearing the search first, then the existing suggestions
- mockup: analysis/design-context/mockups/versions/v002/brak-wynikow-wyszukiwania.html
  element: component:clear-search
  locator: button.ghost inside div.empty, line 240; style line 184
  acceptance: .ghost button "Wyczyść wyszukiwanie" / "Clear search" on its own line below the message with 12px top margin; click empties #q and shows the list again
- mockup: analysis/design-context/mockups/versions/v002/strona-glowna-wyszukiwarka-telefon.html
  element: screen:strona-glowna-wyszukiwarka-telefon
  locator: section.controls at 390 px width
  acceptance: search row stays first and full width; icon and placeholder fit without overlap
**Estimated Steps:** 9

- [x] 2.0 Complete search box, texts and empty state
  - [x] 2.1 Write 3-5 focused tests: `emptyHtml('', 'pl')` equals the current empty box; `emptyHtml('Podsiadło', 'pl')` names it and has the clear button; `q` with `<` is escaped; EN text uses "Clear search"; parity test in test/i18n.test.js passes with the new keys
  - [x] 2.2 Add i18n keys `search.label`, `search.clear`, `empty.search` and update `search.placeholder` in PL and EN (spec, Texts)
  - [x] 2.3 Add `emptyHtml(q, lang)` to public/app.js, export it, use it in `render()` for the empty list
  - [x] 2.4 Add one delegated click handler on `#results` for the clear button: empty `#q`, cancel the debounce, `state.q = ''`, render, focus `#q` (requirement 10)
  - [x] 2.5 Move `#q` into a new first row in public/index.html with `label.search`, the SVG and `data-i18n-attr="placeholder:search.placeholder;aria-label:search.label"`
  - [x] 2.6 Add the mockup's search styles to public/style.css (requirements 1, 11)
  - [x] 2.7 Review the tests of both groups and add at most 3 for gaps in this feature only
  - [x] 2.8 Check the page in a browser against the three mockups, desktop and 390 px
  - [x] 2.9 Ensure feature tests pass
    - Run ONLY test/client.test.js and test/i18n.test.js
    - Do NOT run entire test suite

**Acceptance Criteria:**
- The 3-5 new tests pass, and at most 3 gap tests added
- Implementation matches each `acceptance` criterion declared above
- Switching PL/EN changes placeholder, label, message and button

## Execution Order

1. Task Group 1: Search matching (6 steps)
2. Task Group 2: Search box, texts and empty state (9 steps, depends on 1)

## Standards Compliance

- Group 1 (Search matching): none matched — no dev-flow-lite standards found
- Group 2 (Search box, texts and empty state): none matched — no dev-flow-lite standards found

## Notes

- Test-Driven: Each group starts with 2-8 tests
- Run Incrementally: Only new tests after each group
- Mark Progress: Check off steps as completed
- Reuse First: `matches`, `applyLang`, `t()`, `.ghost`, `.empty` and the footer helper pattern
- Comments, logs and errors in English; interface texts Polish with English beside them
