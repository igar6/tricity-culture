# Test suite results: time picker (mobile and desktop)

**Status: passed**

- Test command: `npm test` (`node --test test/*.test.js`)
- Exit code: 0
- Run stopped early at the user's request after the test suite and the source check, so no further checks were run.

## Metrics

| Metric | Value |
|---|---|
| Total | 141 |
| Passing | 140 |
| Failing | 0 |
| Errors | 0 |
| Skipped | 0 |
| Todo | 1 (pre-existing, `test/gaps.test.js:90`) |
| Pass rate | 100% of executed tests (140 of 140); 140 of 141 counting the todo |

## Failures

None. The node runner prints the todo test's assertion under "failing tests", but its counter reports `fail 0` and the process exits 0. The todo is pre-existing: `test/gaps.test.js` is not among the files changed in this task.

## Regressions in unrelated areas

None. Every test file passed, including the unrelated suites (sources, ticket sites, ICS export, static files, i18n plural forms, region handling). The new picker tests in `test/picker.test.js`, `test/dates.test.js` and `test/i18n.test.js` passed.

## Other checks

- `package.json` has no `lint`, `format:check`, `typecheck` or `build` script, and there is no `.github` CI workflow. `render.yaml` uses `npm install` as its build command, which was not run.
- `npm run check` (`scripts/check-sources.js`) was run. It fetches live sources, so its results depend on the network and the sites. Exit 0. Every source in both regions reported OK (trojmiasto region: 24 sources, Silesia: 11 sources).

## Processes

Nothing was left running. Both commands ran to completion.
