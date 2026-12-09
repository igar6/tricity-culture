# Architecture diagrams

## TL;DR
- One new small part: an hour picker beside the existing date picker.
- Picking an hour updates the same filter values as before, so the event list logic does not change.

## Key Decisions
- The hour picker follows the date picker's pattern (popover on desktop, bottom sheet on phones) — the user's answer at analysis.

## Components

The new hour picker (new) sits beside the date range picker and writes the same `tFrom` / `tTo` filter state the native time inputs wrote before; the filter and render code stay as they are.

```mermaid
flowchart LR
  idx[index.html: Pora row] --> app[app.js: state, syncButtons, filter]
  idx --> hp[hours picker — NEW: od/do chips + popover/sheet]
  hp -- sets tFrom / tTo --> app
  dp[dates.js: date range picker] -. same popover/sheet pattern .-> hp
  dp -- orderTimes --> app
  app --> list[render: event list]
```

## Picking an hour

```mermaid
sequenceDiagram
  actor U as User
  participant C as od/do chip
  participant P as Hour popover / sheet
  participant A as app.js state
  U->>C: click "od"
  C->>P: open, "Od" column active
  U->>P: pick 18:00
  P->>A: tFrom = 18:00, part = '' (orderTimes)
  A->>A: syncButtons + render
  P->>P: switch to "Do" column
  U->>P: click outside / Esc
  P-->>C: close, focus back on chip
  U->>A: click "Cały dzień" → tFrom = tTo = ''
```
