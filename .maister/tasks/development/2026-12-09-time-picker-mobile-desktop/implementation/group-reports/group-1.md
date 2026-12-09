## Group 1 Execution Report

### Status: SUCCESS

### Steps Completed
- [x] 1.1 tests (timeSlots; open scrolls and marks value; pick od activates Do and disables earlier do; dowolnie clears; Esc + focus return; outside/backdrop tap, inside tap stays open; arrows)
- [x] 1.2 `timeSlots()` in public/dates.js, exported
- [x] 1.3 `createHourPicker({ chips:{from,to}, root, t, get, onApply })`: two lists, backdrop (`pk-backdrop`), focus return, arrows/Enter, insideTap outside-tap guard
- [x] 1.4 PL/EN keys: range.to, hp.label, hp.fromHead, hp.toHead, hp.any, hp.fromList, hp.toList, hp.hint
- [x] 1.5 returns `{ open, close, isOpen }`
- [x] 1.6 group tests pass

### Standards Applied
None (no standards index; followed existing conventions: English comments, Polish UI via i18n, no build step).

### Visual Compliance
- ✓ pora-godziny.html — component:hour-popover — columns "Od"/"Do", "dowolnie" first, 00:00–23:45 in 15 min, do times before od disabled, current value `.sel`, active column `.active`, hint text matches. Markup uses the mockup's class names (`hp-cols`, `hp-col`, `hp-list`, `hp-hint`, `sel`, `any`) so group 2 can reuse the mockup CSS. The root does not get class `hp`; group 2 adds it in index.html.

### Test Results
**Command**: `node --test test/picker.test.js test/dates.test.js`
**Result**: 18 passed, 0 failed
**Analysis**: the first run failed because the fake DOM's selector matcher has no descendant combinator; the code now uses single-element selectors (`data-list`, `data-col`).

### Files Modified
| File | Action | Description |
|---|---|---|
| public/dates.js | Modified | `timeSlots`, `createHourPicker`, exports |
| public/i18n.js | Modified | PL/EN hp.* and range.to keys |
| test/dates.test.js | Modified | timeSlots test |
| test/picker.test.js | Modified | 6 hour picker tests |

### Docs Changed
None

### Standard Candidates
- Query with single-element selectors (data attributes), not descendant combinators, in code driven by the hand-rolled fake DOM — why: the fake matcher treats `a b` as one compound and silently finds nothing; where: any module tested through the fake page in test/; shown by: the first failing run of the hour picker tests.
- A failed `assert.equal` on fake DOM elements can exhaust memory printing cyclic nodes (45 s, "Array buffer allocation failed"); compare ids or attributes instead; where: any test asserting on fake elements.

### Implementation Notes
- Contract for group 2: `chips` is `{ from, to }` (the two buttons); `get()` returns `{from,to}` strings; `onApply(from,to)` is called after every pick (the page applies `orderTimes`, sets part=custom, `syncButtons(); render()`). Picking "od" keeps it open and switches to "Do"; picking "do" closes. A chip click on the open picker's active column closes it; on the other column it switches. The picker sets `role=dialog`, aria-label from `hp.label`, and `root.hidden = true` itself. Backdrop reuses `.pk-backdrop`. `.hp-list` needs a fixed height and overflow-y auto.
- Empty value scrolls to 18:00; an off-grid value (Teraz) scrolls to the next slot with nothing marked.
- `range.clear` is left in i18n.js for group 2 to remove together with `#clearHours` (app.js and index.html still use it). The mockup shows lists from 06:00; followed the spec's 00:00.
- Picking "od" later than an existing "do" passes both through; the page's `orderTimes` swaps them.

### Issues Encountered
None remaining.

### Recommendations for Main Agent
Group 2: close the date picker when the hour picker opens and vice versa using the returned `close`/`isOpen`; remove `range.clear` with `#clearHours`.
