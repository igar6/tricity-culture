# Test suite results: full run after the search folding/stemming change

Task: wyszukiwarka-wydarzen-artystow-miejsc (search folding and stemming in `public/app.js`, `emptyHtml` helper with clear-search button, new i18n keys in `public/i18n.js`, search box moved in `public/index.html` and `public/style.css`, tests in `test/client.test.js`).

## Status

**Passed.** No failing tests and no errors. One test is marked `todo` in `test/gaps.test.js` and fails by design; it is not counted as a failure and it is not a regression (see below).

## Test command

`npm test` (defined in `package.json` as `node --test test/*.test.js`), Node v26.14.0 (project engine `>=20`). Exit code 0.

## Metrics (full suite, all 16 test files)

| Metric | Value |
|---|---|
| total | 90 |
| passing | 89 |
| failing | 0 |
| errors | 0 |
| skipped | 0 |
| todo | 1 |
| pass_rate (passing / total) | 98.9% |
| pass_rate (passing / executed, non-todo) | 100% (89 / 89) |

The one todo is the known open test below. It is counted in `total` but not in `failing`.

## Client suite (the changed file)

`test/client.test.js`: 15 tests, 15 passing, 0 failing. Includes the search tests (case and Polish letters, inflected forms, every typed word required, artist found through note and stage, short words not stemmed, stem keeps at least 4 letters, capitalised inflected adjective with Polish letters) and the `emptyHtml` tests (no search keeps the old message, search names the text and has a clear button, text is escaped, English clear-search label).

## Failures

None.

## Known open item (todo, not a failure)

- Test: `łączenie prawdziwych tytułów: ten sam spektakl z nazwą teatru przed i po tytule to jedna karta` at `test/gaps.test.js:90`, marked `todo` with the reason "duplikat zostaje – titlesMatch wymaga, by jeden tytuł zawierał cały drugi".
- Output: `AssertionError: 2 !== 1` at `test/gaps.test.js:95`. The assertion runs and fails as the todo predicts. Node reports it under "failing tests" but counts it as todo, so `fail` stays 0.
- Classification: unit test of the aggregation merge (`src/aggregate.js` title matching). Unrelated to the implementation.
- Base check: `test/gaps.test.js` has no diff against HEAD, and `src/` has no diff either, so the base runs the same code and the same assertion fails. This is pre-existing, not a regression. No base re-run was needed because the item is not a failure in the node counts.

## Regression analysis

- Regressions in unrelated areas: **none**. All 89 passing tests and the 1 todo are unchanged in outcome by the diff (the changed files are `public/*`, `test/client.test.js`, and the design-context docs).
- Related failures: none.

## Other project checks

| Check | Command | Result |
|---|---|---|
| test | `npm test` | passed (exit 0), 89 pass, 0 fail, 1 todo |
| source health | `npm run check` (`node scripts/check-sources.js`) | passed (exit 0), all 28 sources reported `OK`. This check fetches live third-party sites, so counts vary by day. |
| lint | none defined | not run: no `lint` script in `package.json`, no Makefile, no `.github` workflow |
| format check | none defined | not run: no `format:check` script |
| typecheck | none defined | not run: no typecheck script, plain JavaScript project |
| build | none defined | not run: the only build step is `render.yaml` `buildCommand: npm install`. The project has no dependencies, but running it writes a lock file, so it was skipped as not read-only. |

## Processes

Both `npm test` and `npm run check` ran to completion and exited. No dev server, watcher or container was started, so nothing was left running and no pid or port needs reporting.

## Notes

- The Node run prints an `ExperimentalWarning` about `localStorage` (`--localstorage-file`). It is a warning, not a failure, and it appears in the baseline as well.
- No files in the project were modified by this run.
