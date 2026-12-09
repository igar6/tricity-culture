# Simplicity review, cycle 2

TL;DR: the hour picker is proportionate for a single-page static app. No critical or warning findings; 3 info.

Profile: brief profile is `{source: none}`; inferred from the repo: kind web-app (static public/ files plus a small Node server), scale single-user/unknown, deploy and exposure unknown. No infrastructure was judged against an unknown field.

## Info
- sm-1 `public/i18n.js:40`: `range.fromLabel` and `range.toLabel` are now unused and duplicate `hp.fromList` and `hp.toList`. Drop them or reuse them; saves 4 strings.
- sm-2 `public/dates.js:258-380`: the local `sel` mirror next to `get()` needs a `readSel` re-sync after each pick, and it caused the cycle-1 stale-value bug. Reading `get()` directly removes a state variable.
- sm-3 `public/dates.js:345-378`: backdrop, outside-tap (with the `insideTap` workaround) and Escape handling repeat `createPicker`, and app.js adds cross-close listeners. A shared popover helper would save the duplicate block. Risky, optional.
