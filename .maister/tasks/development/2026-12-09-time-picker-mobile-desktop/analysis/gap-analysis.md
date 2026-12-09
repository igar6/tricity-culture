## TL;DR
The hour filter is two native time boxes inside a bordered pill with an extra × button. It looks dated on desktop and cluttered on phones.
Fix is a front-end only restyle and rework of that one control; no server or data change.

## Key Decisions
- This is a UI redesign of existing code, not a bug — the control works, only its look and the × are the problem.
- The "Cały dzień" chip already resets the hours, so the × is redundant — the daypart click handler sets both times to empty.
- UI text stays Polish and English (the project has a PL/EN switch), code comments English — project convention.
- The final time and token estimate is a report for the end of the run, not a code requirement.

## Open Questions / Risks
- You have not yet chosen how hours are picked (see clarifications); a native box on phones is the least work but keeps some of the look you dislike.
- Existing tests assert the current markup (`input type="time"` with `id="tFrom"`/`tTo"`, the `.range` group, `#clearHours`), so they must be rewritten with the change.
- Native time inputs render differently per browser; a custom control needs touch and keyboard care.

## Codebase Context
- Language: JavaScript (Node server, vanilla browser JS, no framework, no build step); tests use node:test.
- `public/index.html` lines 47-62: the "Pora" row: four daypart chips (`#daypart`, data-part all/morning/afternoon/evening) plus `.range#hours` with `input[type=time]#tFrom`, `#tTo` (step 900) and `button#clearHours` (x, hidden until an hour is set).
- `public/style.css` lines 48-56: `.range` pill (border, radius 999px), `.range.on`, `.range-clear`, native-input styling; mobile rules in `@media (max-width: 640px)` at lines 144 and 187.
- `public/app.js`: `PARTS` (line 9); state `tFrom`/`tTo`/`part`; `syncButtons` (417-429) writes values and toggles `.on`/clear button; handlers 481-497 (daypart click, input change with `DATES.orderTimes` swap, clear). Filter at lines 269-270.
- `public/dates.js`: the date range picker (popover on desktop, bottom sheet on phones, `.pk-close`) and `orderTimes`; the established pattern for a custom picker, and a reuse candidate.
- `public/i18n.js`: strings `range.from/clear/label/fromLabel/toLabel`, `part.*`, PL and EN.
- `test/i18n.test.js` lines 45-62 and `test/dates.test.js` 61-66: tests tied to the current markup and `orderTimes`.
- Patterns to follow: chip buttons with `.on`, the existing date picker's sheet/popover split, string keys in i18n.js with both languages.

## Summary
- **Risk Level**: Low
- **Estimated Effort**: Low to Medium
- **Detected Characteristics**: modifies existing code, UI heavy

## Task Characteristics
- Has reproducible defect: no
- Modifies existing code: yes
- Creates new entities: no (possibly a small custom picker, same pattern as the date picker)
- Involves data operations: no (client-side filter state only; nothing stored)
- UI heavy: yes

## Gaps Identified
### Incomplete Features
- Mobile: the bordered pill around "od [..] – [..]" plus × is visually heavy, and the × duplicates "Cały dzień".
- Desktop: the native time input (typed segments, small clock icon) feels archaic next to the chip styling.

### Behavioral Changes Needed
- Remove `#clearHours` and its handler; reset stays via "Cały dzień" (already works).
- Keep fifteen-minute granularity, the swap of an end earlier than the start, the `part = custom` state and the "Teraz" behaviour.

## User Journey Impact Assessment
| Dimension | Current | After | Assessment |
|-----------|---------|-------|------------|
| Reachability | Pora row, always visible | same | ok |
| Discoverability | 7/10 | 8/10 if chips-based | improved |
| Flow Integration | reset via x or chip | reset via chip only | ok, simpler |

## Issues Requiring Decisions
### Important
1. **Hour picking style**: options in clarifications; recommended chips/steppers or a custom list rather than native boxes.
2. **Removing x**: confirmed by the task text; no decision needed.

## Recommendations
- Reuse the date picker's popover/bottom-sheet pattern or a select-like list of quarter-hour times.
- Update `test/i18n.test.js` markup tests together with the change.

## Risk Assessment
- **Complexity Risk**: low-medium (custom control, accessibility)
- **Integration Risk**: low (one filter, three state fields)
- **Regression Risk**: low; the filter logic at app.js 269-270 is untouched
