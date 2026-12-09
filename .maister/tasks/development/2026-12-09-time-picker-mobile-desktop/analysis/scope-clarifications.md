# Scope clarifications

## TL;DR
- No scope widening: only the time-of-day controls change.
- The × clear button goes; "Cały dzień" resets the hours.

## Key Decisions
- Remove the × clear button — the task asks for it, and "Cały dzień" already clears both hours.
- Tests that check the old markup are updated to the new control — housekeeping that follows from the change.
- Filtering stays client-side; no server or data change.

scope_expanded: false
