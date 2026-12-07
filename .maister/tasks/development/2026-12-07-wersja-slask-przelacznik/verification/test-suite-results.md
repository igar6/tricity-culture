# Test suite results (re-check, cycle 2)

status: cancelled by the user before completion

## Summary

The user cancelled the re-check while it was running. The run is incomplete: no base comparison was done, and the project check (`npm run check`) did not finish.

## Test suite (`npm test`)

Command: `node --test test/*.test.js`

Completed run output:

- tests 125
- pass 124
- fail 0 (as counted by the runner)
- todo 1
- skipped 0

One issue needs attention. The runner printed a "failing tests" section for `test/gaps.test.js:90`. The assertion at `test/gaps.test.js:95` failed with `2 !== 1` (strictEqual). The test is marked as a todo case, so the runner did not count it as a failure. The case is titled "łączenie prawdziwych tytułów: ten sam spektakl z nazwą teatru przed i po tytule to jedna karta" and carries the note "duplikat zostaje – titlesMatch wymaga, by jeden tytuł zawierał cały drugi". Its failure is a real duplicate-merge behaviour gap, not a counted test failure. It was not checked against the base.

Base comparison (Phase 4): not done. The gaps.test.js todo case was not re-run at the base commit `4cceb8d3cc583244e3ae2ad458b479624f2b3aee`.

## Other checks

- `npm run check` (`node scripts/check-sources.js`): started, then stopped on the user's cancellation. No result was captured. Status: not completed.

## Processes

- The background `npm run check` task (ID b3kdft89s) was stopped with TaskStop. Confirmed stopped.
- No other processes were started by this run.

## Base comparison

Not performed (run cancelled). Any failure above is treated as the change's own until a base run shows otherwise.

## Findings file

Not written. The cancellation came before the verification findings file was produced, so `verification/test-suite-findings.json` was not written.
