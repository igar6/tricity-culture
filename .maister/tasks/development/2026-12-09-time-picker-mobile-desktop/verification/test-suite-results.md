# Test Suite Results: cycle 2

**Status: All passing.** No failing tests, no failing checks. One known-open todo test in an unchanged file, which fails the same way on the base.

## Test command

`npm test` (runs `node --test test/*.test.js`). Exit code 0.

## Metrics

| Metric | Value |
|---|---|
| Total | 142 |
| Passing | 141 |
| Failing | 0 |
| Errors | 0 |
| Skipped | 0 |
| Todo (known open, not counted as failing) | 1 |
| Pass rate | 100% of executed tests (141/141); 99.3% of all 142 counting the todo |

## Failures

None in the cycle's run. The changed test files (`test/dates.test.js`, `test/i18n.test.js`, `test/picker.test.js`) all pass.

## Known-open todo (not a failure)

- `test/gaps.test.js:90`: "łączenie prawdziwych tytułów: ten sam spektakl z nazwą teatru przed i po tytule to jedna karta". The test is marked `todo`, so node counts it as todo, not as failing. Its assertion fails with `2 !== 1`.
- Base check: the base commit `224e09382e8680f45372aba752d52433799a95e2` gives the same result for this one test (`todo 1`, `2 !== 1`), run from an export outside the repository. The file is unchanged by this change, and `src/` is unchanged too. Treated as the base's: `fails_on_base: true`, info, recorded in the findings file.

## Other checks

| Check | Command | Result |
|---|---|---|
| Project check script | `npm run check` (`scripts/check-sources.js`) | Passed: all 39 registered sources (Trójmiasto 28 incl. trojmiasto.pl day list; Silesia 11) returned events. This script reads live websites, so its result depends on the network and on those sites. |
| Syntax check | `node --check` on `server.js` and every `.js` in `public/`, `src/`, `scripts/` | Passed. Used as the typecheck substitute, since the project has none. |

Not run, and why:
- **Lint, format check, typecheck, build**: the project defines none of them. `package.json` has only `start`, `test` and `check`. No Makefile, no CI workflow (`.github/workflows` is absent), no lint or format config, no `tsconfig.json`.
- **Build**: `render.yaml` sets `buildCommand: npm install`. The project has no dependencies, so there is nothing to build. The command was not run, because it would write a `package-lock.json` into the repository.

## Processes

No process was left running. The test and check commands ran to completion in the foreground. The base run used a temporary export directory, which was deleted afterwards.

## Summary

- Status: all passing. Suite exit code 0, syntax check passed, `npm run check` passed.
- Regressions: none. No failure in unrelated areas.
- Findings file: `verification/test-suite-findings.json`, with one info finding for the known-open todo (fails on base).
