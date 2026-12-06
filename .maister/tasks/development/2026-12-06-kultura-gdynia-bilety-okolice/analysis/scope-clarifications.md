## TL;DR
- Scope from the earlier run stands: four new Gdynia places, five ticket sites, Okolice toggle, calendar button, ticket links for Teatr Gdynia Główna and GCK, empty-source warning, throttled refresh, free hosting.
- New: after the free host wakes up, the phone shows the Gdynia places first and the rest streams in.
- Saved events live only on the app's own disk and are re-read after a restart.

## Key Decisions
- After a wake-up, show what is ready first (Gdynia places) and add the rest as it arrives, with a "still loading" note — your answer (scope-cold-start).
- Keep saved events on the app's own disk only; re-read after each restart — your answer (hosting-cache-store, technical).
- All earlier scope answers carry over unchanged — your earlier answers, listed in the work context.
- Ticket-site events from towns outside Trójmiasto and the six Okolice towns are dropped — settled by the task (Trójmiasto) and the Okolice answer.

## Open Questions / Risks
- Five ticket sites bring duplicates and some may block automated reading → the specification sets merge priority and how a blocked site degrades.
- Whether each new site can actually be read is unchecked → the specification step probes them.

## Scope expanded
No.
