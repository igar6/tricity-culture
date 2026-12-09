# Implementation Plan: Hour picker for the "Pora" filter

## TL;DR
Two groups, one after the other: first the hour picker itself, then the page wiring and look.
No parallel work, because both groups share the strings file.

## Key Decisions
- Picker logic and its strings first, page changes second — the page needs the picker to exist.
- The old-markup tests are rewritten in the page group, where the markup changes.

## Open Questions / Risks
- The phone sheet dims the page and the date sheet does not today → decide in group 2 whether to dim both or only the hour sheet.

## Overview
Total Steps: 14
Task Groups: 2
Expected Tests: 8-14

## Implementation Steps

### Task Group 1: Hour picker module
**Dependencies:** None
**Files to Modify:** public/dates.js, public/i18n.js, test/dates.test.js, test/picker.test.js
**Tier:** standard — new behaviour copied from `createPicker`
**Serves:** 3, 4, 5, 6
**Visual References:**
- mockup: analysis/design-context/mockups/pora-godziny.html
  element: component:hour-popover
  locator: the popover with two columns
  acceptance: columns "Od" and "Do", each 00:00–23:45 in 15 minutes with "dowolnie" first; "do" times before "od" disabled; current value highlighted
**Estimated Steps:** 7

- [x] 1.0 Complete hour picker module
  - [x] 1.1 Write 2-8 focused tests: `timeSlots`, open scrolls to value, pick "od" activates "Do", Esc and outside tap close, `dowolnie` clears
  - [x] 1.2 Add pure `timeSlots()` to `public/dates.js` and export it
  - [x] 1.3 Add `createHourPicker` to `public/dates.js`: render two lists, backdrop, focus return, arrow/Enter keys; reuse the `createPicker` outside-tap guard
  - [x] 1.4 Add PL/EN keys (chip labels, column heads, "dowolnie", aria texts) to `public/i18n.js`
  - [x] 1.5 Return `close` and `isOpen` so the page can keep one picker open
  - [x] 1.6 Ensure hour picker tests pass: run only the tests from 1.1

**Acceptance Criteria:**
- The 2-8 tests pass
- Picking applies both values through one callback; a `do` before `od` is not offered
- Visual: matches the `acceptance` line above

### Task Group 2: Page wiring and styling
**Dependencies:** 1
**Files to Modify:** public/index.html, public/style.css, public/app.js, public/i18n.js, test/i18n.test.js
**Tier:** standard — one layer, existing pattern, rewrites old tests
**Serves:** 1, 2, 3, 4, 6, 7
**Visual References:**
- mockup: analysis/design-context/mockups/pora-godziny.html
  element: screen:pora-godziny
  locator: the Pora row with chips and popover
  acceptance: row order: daypart chips, "od" chip, "do" chip; no border box, no ×; set chip lit with its time
- mockup: analysis/design-context/mockups/pora-godziny.html
  element: component:hour-chips
  locator: the two chip buttons
  acceptance: unset "od —:—" / "do —:—"; set "od 18:00" with accent fill; Silesia theme keeps readable text
- mockup: analysis/design-context/mockups/pora-godziny-telefon.html
  element: screen:pora-godziny-telefon
  locator: the bottom sheet over a dimmed page
  acceptance: sheet pinned to the bottom at 640px and below; tapping the dimmed area closes it
**Estimated Steps:** 7

- [x] 2.0 Complete page layer
  - [x] 2.1 Write 2-8 focused tests: new markup in `index.html` (two chips, no `.range`, no `#clearHours`), `range.clear` gone, new keys in PL and EN
  - [x] 2.2 Replace the `.range#hours` block in `public/index.html` with the two chip buttons and a picker root
  - [x] 2.3 In `public/app.js` drop the time inputs and clear handler; create the hour picker, `onApply` via `DATES.orderTimes`, `part = custom`
  - [x] 2.4 Update `syncButtons` to set chip text and `.on`; make opening dates or hours close the other
  - [x] 2.5 In `public/style.css` remove `.range*`; add `.hp-*` and the 640px bottom-sheet rule with dimmed backdrop; keep the Silesia lit-chip rule
  - [x] 2.6 Remove `range.clear` from `public/i18n.js` and rewrite the old markup tests in `test/i18n.test.js`
  - [x] 2.7 Ensure page tests pass: run the tests from 2.1, then the full suite once with `npm test`

**Acceptance Criteria:**
- The 2-8 tests pass and `npm test` is green
- No `.range`, `#clearHours` or time inputs remain
- Visual: matches each `acceptance` line above

## Execution Order

1. Hour picker module (7 steps)
2. Page wiring and styling (7 steps, depends on 1)

## Standards Compliance

- Group 1 (Hour picker module): none matched
- Group 2 (Page wiring and styling): none matched

## Notes

- Test-Driven: each group starts with 2-8 tests
- Reuse First: `createPicker` and `.picker` / `.pk-*` styles
- No separate test group: the cap is 2, so group 2 ends with the full suite
