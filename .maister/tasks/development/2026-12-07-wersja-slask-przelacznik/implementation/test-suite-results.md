# Test suite results

**Status:** ✅ All passing (0 failures; 1 pre-existing todo)
**Test command:** `npm test` (`node --test test/*.test.js`)
**Run date:** 2026-12-07
**Scope:** full suite, all 124 tests across `test/*.test.js` (not only the feature's tests)

## Metrics

| Metric | Value |
|---|---|
| Total | 124 |
| Passing | 123 |
| Failing | 0 |
| Errors | 0 |
| Skipped | 0 |
| Todo | 1 |
| Pass rate | 100% (123/123 of non-todo tests) |
| Duration | ~503 ms |

Matches the implementer's report (124 tests, 123 pass, 0 fail, 1 pre-existing todo).

## The todo test

`test/gaps.test.js:90` — "łączenie prawdziwych tytułów: ten sam spektakl z nazwą teatru przed i po tytule to jedna karta".

- Marked `{ todo: '...' }` at HEAD as well (`git show HEAD:test/gaps.test.js` line 90), so it is pre-existing and not introduced by this change.
- Its assertion fails (`2 !== 1`, duplicate card remains), and the runner prints that failure block under "failing tests". Node counts it as **todo**, not fail (`fail 0`, `todo 1`).
- Not a regression. Recorded as a known open problem: `titlesMatch` requires one title to contain the whole other title.

## Other checks

| Check | Command | Result |
|---|---|---|
| Source diagnostics | `npm run check` (`node scripts/check-sources.js`) | Passed, exit 0. All 33 sources returned events (22 trojmiasto region, 11 slask region). |

No lint, format-check, typecheck or build scripts exist in `package.json`, and there is no `.github/workflows` directory or Makefile. Nothing was skipped for write-safety reasons.

Note: `npm run check` performs live network requests to the venue and ticket sites. It uses a no-op cache and writes nothing. Its result depends on live sites on the day it runs.

## Failures and regressions

None. No failing tests, so no regression classification is needed and no base comparison (Phase 4) was required.

## Issue summary

| Severity | Count | Notes |
|---|---|---|
| critical | 0 | |
| warning | 0 | |
| info | 1 | Pre-existing todo `gaps.test.js:90` (duplicate card for same play with theatre name before and after title). Known, not caused by this change. |

## Processes

Only `node --test` and one `node scripts/check-sources.js` run were started, both ran to completion and exited. No server, watcher or container was started, so nothing needed stopping.
