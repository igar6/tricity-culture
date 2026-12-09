## Fix Report: fix-1-1 (verification cycle 1)

### Status: SUCCESS

### Fixes

- {finding: 1, change: "createHourPicker.pick() now re-reads the pair from get() after onApply, so the open lists show the swapped values. A new `readSel()` helper (used by pick() and open()) reads get() into `sel`. Added test 'picking \"od\" later than \"do\" swaps them, and the open lists show the swapped values' in test/picker.test.js. setupHours() onApply now mirrors app.js by running D.orderTimes before storing the pair, and setupHours returns `state`."}

### Test Results

**Command**: `npm test` (run from C:/Users/rygie/projects/kultura-trojmiasto)
**Result**: 142 tests: 141 passed, 1 failed, 1 todo, 0 skipped. All hour-picker and date-picker tests pass, including the new swap test.
**Failing test (not in scope, pre-existing)**: `test/gaps.test.js:90`, "łączenie prawdziwych tytułów: ten sam spektakl z nazwą teatru przed i po tytule to jedna karta". It fails with `2 !== 1` at gaps.test.js:95. It tests title matching in the event-source modules and does not touch the picker. `gaps.test.js` only reads `public/dates.js` as text at lines 181 and 251. The file is not in the working-tree diff. It was not changed by this fix and was left alone.

### Files Modified

| File | Action | Description |
|------|--------|-------------|
| public/dates.js | Modified | createHourPicker: new readSel() helper; pick() refreshes `sel` from get() after onApply; open() uses readSel() too. |
| test/picker.test.js | Modified | setupHours onApply mirrors app.js (orderTimes before storing); setupHours returns state; new regression test for picking "od" later than "do". |

### Docs Changed

None

### Standard Candidates

None

### Implementation Notes

- The fix works whatever pair the app stores, because `sel` is taken from the app's own reader rather than assumed to equal what was passed to onApply.
- The new test fails without the fix: the "od" list would keep 20:00 highlighted and the "do" list would highlight the disabled 18:00.
- The test's onApply now swaps like app.js. Existing assertions still hold, since the swap only changes results when both values are set and the end is earlier than the start.
- `.maister/docs/INDEX.md` does not exist in this project and there is no `.maister/docs/standards/` folder, so no standard was applied. Only the brief's rules applied: English comments, Polish UI strings, no edits under `.maister/docs/`.
- No process was started. Nothing was committed.

### Issues Encountered

- The pre-existing `test/gaps.test.js:90` failure described above. Not caused by this change and out of scope.

### Recommendations for Main Agent

- Look into `test/gaps.test.js:90` (title matching in the event sources, which expects one card for the same show with the theatre name before and after the title) as a separate item.
- Git warns that "CRLF will be replaced by LF" for public/dates.js. HEAD and the working copy both use LF, so the warning comes from the local git config, not from this change.
