# Specification: Hour picker for the "Pora" filter

## TL;DR
The bordered from-to box with its × is replaced by two chip buttons, "od" and "do".
They open a list of hours: a popover on a computer, a bottom sheet on a phone.
"Cały dzień" stays the way to reset the hours.

## Key Decisions
- Custom picker built the way the date picker is, in `public/dates.js` — one pattern, no new library.
- 15-minute steps, "dowolnie" (no limit) first in each list — your analysis answers.
- No × button — "Cały dzień" already clears both hours.
- Filter logic and state (`tFrom`, `tTo`, `part`) stay as they are — only the control changes.

## Open Questions / Risks
- The phone sheet dims the page behind it and the date sheet does not today, so the two look slightly different → add the same dim to the date sheet, or drop it here; settled during implementation review.

## Goal
Let a visitor pick "od" and "do" hours with a modern chip-and-list control on computer and phone, with no outline box and no × button.

## User Stories

### user-story-pick-hours (drafted, not confirmed)
- **Actor:** a visitor filtering events, on a computer or a phone.
- **Entry point:** the "Pora" row: daypart chips, then two chip-style buttons "od —:—" and "do —:—" (no surrounding border box, no ×).
- **Action:** taps "od" (or "do"); a popover (desktop) or bottom sheet (phone, up to 640px) opens with two columns "Od" / "Do", each a scrollable list of times every 15 minutes plus "dowolnie" (no limit) at the top; the tapped column is active and the current value is scrolled into view and highlighted. Picking a time applies it at once.
- **State change:** `tFrom` / `tTo` change as before (no storage, no audit); daypart chip goes off; an end before the start swaps the two (existing `orderTimes`). After picking "od" the "Do" column becomes active.
- **Visible afterwards:** the set button is lit (accent fill) and shows its time, e.g. "od 18:00"; the event list is filtered. Click outside, Esc, or tapping the dimmed background closes it; focus returns to the button.

### user-story-reset-hours (drafted, not confirmed)
- **Actor:** same visitor.
- **Entry point:** the "Cały dzień" chip.
- **Action:** taps it.
- **State change:** `tFrom = tTo = ''`, part = all (no storage, no audit). Other daypart chips (Rano, Popołudnie, Wieczór) fill the buttons with their hours as today; "Teraz" sets "od" to 30 minutes ago.
- **Visible afterwards:** both buttons back to "od —:—" / "do —:—", unlit. "Teraz" time is shown even when off the 15-minute grid.

## Assumptions
1. The hour picker reuses the date picker's popover / bottom-sheet geometry and chip styles (stated assumption, not confirmed).
2. Only one picker (dates or hours) is open at a time (stated assumption).
3. The phone sheet has a dimmed backdrop; tapping it closes the sheet (stated assumption).
4. Labels and aria texts go through i18n, PL and EN; `range.clear` is removed (stated assumption).
5. The list runs 00:00–23:45, scrolled to the current value or to 18:00 when empty (stated assumption).
6. Keyboard: arrow keys move within a list, Enter picks, Esc closes (stated assumption).

## Core Requirements
| Id | Requirement | Serves | Settled in |
|---|---|---|---|
| 1 | The bordered `.range` box and the × button (`#clearHours`) with handler and styles are gone. | user-story-pick-hours, user-story-reset-hours | Markup and wiring |
| 2 | Two chip-style "od"/"do" buttons show the time or "—:—" and are lit when set. | user-story-pick-hours | Markup and wiring; Styling |
| 3 | A popover (desktop) or bottom sheet (phone) offers two 15-minute lists with "dowolnie" first. | user-story-pick-hours | Hour picker module; Styling |
| 4 | Picking applies the filter at once; daypart chips and "Teraz" keep filling the buttons. | all | Hour picker module; Markup and wiring |
| 5 | Outside click, Esc or backdrop tap closes it; focus returns to the trigger; keyboard moves within lists. | user-story-pick-hours | Hour picker module |
| 6 | PL/EN strings; looks right in the Silesia theme. | all | Styling; Strings |
| 7 | Tests follow the new markup; existing filter tests keep passing. | all | Testing Approach |

## Visual Design
- `screen:pora-godziny` — desktop Pora row with the popover; `screen:pora-godziny-telefon` — phone bottom sheet.
- `component:hour-chips` — two chip buttons, lit when set; `component:hour-popover` — two scrollable lists, "dowolnie" first.
- Mockups in `analysis/design-context/mockups/` (v001) are binding inputs — implementation-planner will attach `Visual References` to UI task groups.
- Fidelity: sketch; reuse the date picker's tokens, not the sketch's exact pixels.

## Reusable Components

### Existing Code to Leverage
- `public/dates.js` `createPicker`: backdrop, open/close, focus return, outside-tap guard, Esc; `orderTimes`.
- `public/style.css` `.picker`, `.pk-*`, the 640px sheet rule (line ~151), `.chips button.on`.
- `public/app.js` `PARTS`, `syncButtons`, daypart handler, "Teraz" logic.

### New Components Required
- `createHourPicker` and a pure `timeSlots()` helper in `dates.js`: the date picker draws a calendar grid and cannot show hour lists.
- `.hp-*` styles for the two columns, sharing popover/sheet geometry with `.picker`.

## Technical Approach

### Hour picker module
- `createHourPicker({ chips, root, t, get, onApply })` in `dates.js`, exposed on `kulturaDates` beside `createPicker`; `timeSlots()` returns 00:00–23:45.
- Picking "od" makes the "Do" column active; "do" entries earlier than "od" are disabled (mockup); `onApply` receives both values.

### Markup and wiring
- In `index.html` the `.range#hours` block becomes two buttons `#hFrom`/`#hTo` plus a `.picker`-like root.
- `syncButtons` sets their text and `.on`; `onApply` goes through `orderTimes`, sets `part = custom`, then `syncButtons(); render()`.
- Opening either picker closes the other (a public `close` on both).

### Styling
- Chip look from `.chips button`; `.hp-*` lists scroll; the 640px rule turns the root into a bottom sheet with the dimmed backdrop; Silesia accent text rule kept for lit chips.

### Strings
- New PL/EN keys for chip labels, column heads, "dowolnie" and aria texts in `public/i18n.js`; `range.clear` removed.

## Implementation Guidance

### Testing Approach
- 2-8 focused tests per step group, run only the new ones per group, full suite at the end.
- Group 1: `timeSlots`, open/pick/close via the fake DOM in `test/picker.test.js`. Group 2: rewrite the markup tests in `test/i18n.test.js`.

### Standards Compliance
- No dev-flow-lite standards index found for this project; follow existing conventions: English comments, Polish UI via i18n, no build step.

## Out of Scope
- Date picker behaviour (only shared styling), the server, the stray tag in `index.html`, other step sizes, the time and token report.

## Success Criteria
- No outline box and no × in the Pora row on desktop and phone.
- Any quarter-hour or "dowolnie" can be picked in two taps; the event list filters at once.
- `npm test` passes.
