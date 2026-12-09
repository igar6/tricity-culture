# Requirements

## TL;DR
- Replace the bordered from–to box and its × with two chip-style "od"/"do" buttons that open an hour list.
- Desktop gets a popover, phones a bottom sheet, in the date picker's style; 15-minute steps.
- "Cały dzień" (and the other daypart chips) stay the way to reset or preset the hours.

## Key Decisions
- Custom hour picker, popover on desktop and bottom sheet on phones — your answer at analysis.
- 15-minute step kept — your answer at analysis.
- No × clear button — the task asks for it; "Cały dzień" already clears the hours.

## Open Questions / Risks
- The phone sheet dims the page behind it, which today's date sheet does not → add the same dim to the date sheet too, or drop it here.

## Initial description
nie podoba mi sie wyszukiwanie godziny na telefonie … teraz jest obwodka obok wyboru godzin (naokolo od-do). guzik close jest niepotrzebny, bo mozna zresetowac go wybierajac opcje "caly dzien" … wybor w webie wydaje sie dosc archaiczny (na komputerze). napraw to prosze.

## User stories

### user-story-pick-hours — settled by your analysis answers (hour-input-style, hour-granularity)
- **Actor:** a visitor filtering events, on a computer or a phone.
- **Entry point:** the "Pora" row: daypart chips, then two chip-style buttons "od —:—" and "do —:—" (no surrounding border box, no ×).
- **Action:** taps "od" (or "do"); a popover (desktop) or bottom sheet (phone, ≤640px) opens with two columns "Od" / "Do", each a scrollable list of times every 15 minutes plus "dowolnie" (no limit) at the top; the tapped column is active and the current value is scrolled into view and highlighted. Picking a time applies it at once.
- **State change:** `tFrom` / `tTo` change as before (no storage, no audit); daypart chip goes off; an end before the start swaps the two (existing `orderTimes`). After picking "od" the "Do" column becomes active.
- **Visible afterwards:** the set button is lit (accent fill) and shows its time, e.g. "od 18:00"; the event list is filtered. Click outside, Esc, or tapping the dimmed background closes it; focus returns to the button.

### user-story-reset-hours — settled by existing code (daypart click clears tFrom/tTo) and the task text
- **Actor:** same visitor. **Entry point:** "Cały dzień" chip. **Action:** taps it. **State:** `tFrom = tTo = ''`, part = all. **Visible:** both buttons back to "od —:—" / "do —:—", unlit. Other daypart chips (Rano, Popołudnie, Wieczór) fill the buttons with their hours as today. "Teraz" still sets "od" to 30 minutes ago (shown even if not on the 15-minute grid).

## Assumptions (stated, not confirmed)
1. The hour picker reuses the date picker's popover / bottom-sheet geometry and chip styles.
2. Only one picker (dates or hours) is open at a time; opening one closes the other.
3. The phone sheet has a dimmed backdrop; tapping it closes the sheet.
4. Labels and aria texts go through i18n (PL and EN); the obsolete `range.clear` key is removed.
5. The list runs 00:00–23:45 (full day), scrolled to the current value or to 18:00 when empty.
6. Keyboard: arrow keys move within a list, Enter picks, Esc closes.

## Similar features / reuse
- `public/dates.js` date range picker (popover + phone sheet, `.picker`, `.pk-*` styles, `orderTimes`).
- Chip styles `.chips button`, `.on`.

## Functional requirements
- FR1 Remove the `.range` bordered pill and the × (`#clearHours`) with its handler and styles.
- FR2 Two chip-style buttons "od"/"do" showing the time or "—:—"; lit when set.
- FR3 Hour popover on desktop / bottom sheet on phones with two 15-minute lists and "dowolnie".
- FR4 Picking applies the filter immediately; daypart chips and "Teraz" keep filling the buttons.
- FR5 Close on outside click, Esc, backdrop tap; focus returns to the trigger.
- FR6 PL/EN strings; works in the Silesia theme (accent colours).
- FR7 Tests updated for the new markup; existing filter tests keep passing.

## Scope boundaries
- In: the Pora hour controls, their styles, i18n keys, tests.
- Out: the date range picker's behaviour (only shared styling), the server, the stray tag in index.html.

## Technical considerations
- Vanilla JS, no build step; node:test. Mobile breakpoint 640px.
- No visual assets beyond the mockups at analysis/design-context/mockups/versions/v001.
