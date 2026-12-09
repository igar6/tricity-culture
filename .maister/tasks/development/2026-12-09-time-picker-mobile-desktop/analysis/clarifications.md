# Clarifications

## TL;DR
- Hours get a custom picker matching the date picker: popover on desktop, bottom sheet on phones.
- The 15-minute step stays.

## Key Decisions
- Custom picker for "od" / "do" hours — your answer (hour-input-style).
- Quarter-hour step kept — your answer (hour-granularity).
- Open-ended ranges ("od 18:00") stay allowed — the existing presets "Wieczór" and "Teraz" rely on them.

## Answers

| Id | Question | Answer | Recommended |
|---|---|---|---|
| hour-input-style | How should from/to hours be chosen? | Custom picker (chip-style buttons, popover on desktop, bottom sheet on phones) | same |
| hour-granularity | What step should the hours use? | Every 15 minutes, as now | Every 30 minutes |
| open-ended-range | Allow an open end? | Yes — settled by the existing presets that set only one end | — |
