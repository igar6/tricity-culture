## TL;DR
- Tickets: besides ticket links, pull events from ticket-selling sites too.
- Towns near Trójmiasto are hidden unless a "Okolice" toggle is on.
- The app should run online and work well on a phone.

## Key Decisions
- Tickets mean also ingesting events from ticket-selling sites (e.g. Ebilet, Biletyna) for Trójmiasto — your answer.
- Events from Rumia, Reda, Wejherowo, Pruszcz, Kosakowo, Żukowo are hidden by default and shown with an "Okolice" toggle — your answer.
- The app is to be deployed online and usable on a phone — your answer.

## Open Questions / Risks
- Ticket-selling sites often block automated fetching, so some may give no events → the specification decides which sites and how to degrade.
- Hosting online needs an account on a hosting service and the cache must work on its disk → the specification and plan settle the target and setup.

## Questions and answers

### clarifications-tickets
**Q:** What should "bilety" mean in the app?
**Recommended:** Ticket links on every event.
**Answer:** Also events from ticket-selling sites.

### clarifications-nearby-towns
**Q:** Should events from towns next to Trójmiasto appear?
**Recommended / Answer:** Hide them unless an "Okolice" toggle is on.

### clarifications-hosting
**Q:** Where should the app run?
**Recommended:** On my computer.
**Answer:** Online, also on the phone.

## Unsettled (left to scope)
- Which additional Gdynia venues to add (GCF, Muzeum Miasta Gdyni, Muzeum Emigracji, Gdynia Arena, Polski Teatr Tańca) — scope, decided in gap analysis.
- Calendar (.ics) export — scope, decided in gap analysis.
