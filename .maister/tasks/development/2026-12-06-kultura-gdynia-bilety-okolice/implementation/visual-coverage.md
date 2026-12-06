# Visual Coverage Matrix

## TL;DR
All six screens and six components of mockups v001 are covered by the plan.
The page group builds all of them; the reader and server groups supply the data they show.
The new language switch is not in the mockups; the page group builds it.

## Key Decisions
- One page group covers every screen — all page changes edit the same client script.

## Open Questions / Risks
- The PL | EN language switch is not drawn in mockups v001, so its look is not fixed by a picture → the page group (group 11) builds it small in the header from the existing chip style.
- The footer's Gdańsk and Sopot groups are not drawn in the mockups, so their look could drift from the Gdynia group → the page group copies the "Miejsca w Gdyni" markup for them.

Source: `analysis/design-context/INDEX.md`

| Screen/Component ID | Covered By Task Group(s) | Status |
|---------------------|--------------------------|--------|
| screen:strona-glowna | Group 11 (Page), data from Group 2 (Aggregation core) | ✅ |
| component:chip-okolice | Group 11 (Page), filter in Group 2 | ✅ |
| component:tag-okolice | Group 11 (Page), `nearby` flag from Group 2 | ✅ |
| screen:strona-glowna-telefon | Group 11 (Page) | ✅ |
| screen:wczytywanie-po-wybudzeniu | Group 11 (Page), pending list from Group 2 | ✅ |
| component:partial-loading-bar | Group 11 (Page), Group 2 | ✅ |
| screen:wczytywanie-po-wybudzeniu-telefon | Group 11 (Page) | ✅ |
| screen:karta-wydarzenia | Group 11 (Page), Bilety links from Groups 3, 4, 5, 6, 7, 8 | ✅ |
| component:btn-calendar | Group 11 (Page), Group 10 (Calendar file) | ✅ |
| screen:stopka-ze-statusem-zrodel | Group 11 (Page), sources and groups from Group 9 (Registration) | ✅ |
| component:source-warning | Group 11 (Page), empty status from Group 2 | ✅ |
| component:refresh-throttled | Group 11 (Page), throttle from Group 2 | ✅ |

## Uncovered Items

All screens covered.

## Not in the mockups
- The "PL | EN" language switch in the header (requirement 20, added at the plan checkpoint) is not in mockups v001; Group 11 (Page) builds it, and every Polish text the mockups show is its PL value.
