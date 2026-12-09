# Spec conformance review, cycle 2

TL;DR: The change follows the spec. The one finding is info: the hour dialog's aria-label is not refreshed on language switch.
Profile: source inferred (web-app, static front end, no server change, ui web).

## Rules (quoted) and enforcement
- "The bordered .range box and the x button (#clearHours) ... are gone" (req 1): enforced. index.html, style.css and app.js no longer contain them; grep finds no leftovers.
- "Filter logic and state (tFrom, tTo, part) stay as they are": enforced. onApply goes through orderTimes, sets part='custom', then syncButtons() and render().
- "An end before the start swaps the two": enforced in app.js onApply. The 'do' entries earlier than 'od' are disabled and pick() ignores them.
- "Only one picker open at a time": enforced. The date chip closes the hour picker and the hour chips close the date picker.
- "Click outside, Esc, or backdrop tap closes; focus returns": enforced. Esc and a pick on 'do' return focus; outside click and backdrop do not, as the date picker does.
- "After picking od the Do column becomes active": enforced in pick().
- "'Cały dzień' resets": the existing daypart handler sets both hours to '' (PARTS), unchanged.
- "'Teraz' time shown even off the 15-minute grid": the button text shows the raw value, and the list scrolls to the next slot.
- "range.clear removed; PL/EN strings": enforced in i18n.js, with the test updated.
- The dim on the date sheet: createPicker already has a pk-backdrop (dates.js:207), so the open risk is moot. The hour picker reuses the same class and the 640px rule.

## Findings
- info, public/dates.js:330 / public/index.html: the aria-label of #hourPicker is set once at init and stays in the old language after an EN/PL switch (assumption 4 says aria texts go through i18n). Fix: add data-i18n-attr="aria-label:hp.label" to the element.

Requirements 1-7 and both stories are built. Work-log claims are backed by test/picker.test.js and test/i18n.test.js, and the tests pass. No docs made false (README grep clean).
