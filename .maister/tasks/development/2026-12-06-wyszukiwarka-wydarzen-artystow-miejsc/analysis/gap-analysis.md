# Gap Analysis: Wyszukiwarka (nazwa wydarzenia, artysta, miejsce)

## TL;DR
The page already has a search box that looks in the event name and the venue; what is missing is artist search as its own thing, forgiving Polish letters, and reach beyond the chosen days and cities.
Events carry no artist field: the artist is only inside the title, or for a few sources in a side note.
Recommended: improve the existing box (accents, artist wording, tests) rather than build a second one.

## Key Decisions
- The search stays in the browser on the events already loaded — the existing filter runs there and the server has no search parameter.
- Words are matched all-of, case-insensitive, after a 150 ms pause — that is how the current filter works.
- The placeholder text goes through the PL/EN dictionary — the project's language standard and the existing search placeholder key.

## Open Questions / Risks
- You have not yet chosen whether searching for an artist should look past the selected days and cities; today a concert next month or in Gdańsk is invisible while only "Dziś" in Gdynia is chosen → decides whether the server changes.
- Typing "lodz" or "slowik" finds nothing today because Polish letters are compared exactly; "ł" needs its own mapping, a plain accent strip misses it.
- When two sources list one event, only the first one's side note survives the merge, so an artist named only in a ticket site's note can be lost.

## Codebase Context
- JavaScript (Node ≥20, ES modules, no framework, no dependencies); tests `node --test test/*.test.js`.
- `public/app.js:87-101` — `matches(e, st)`: search over `title venue city note stage`, `toLowerCase`, every word must appear; exported via `globalThis.kulturaApp`.
- `public/app.js:362-363` — `#q` input listener, debounced, `state.q` (not saved, not in URL).
- `public/index.html:71` — `<input type="search" id="q">` in the last controls row.
- `public/i18n.js:27,103` — `search.placeholder` "Szukaj: tytuł, miejsce…" / "Search: title, place…"; `empty` message (47,123) never mentions the search.
- `src/aggregate.js:114-138` — `merge()` keeps the first record's `note`.
- `src/sources/biletyna.js:45-50` (artist → title, show name → note), `operaBaltycka.js:33` (author in note), `atelier.js:19-21` (performer appended to title).
- `server.js:13,49-52` — range capped at 31 days.
- `test/client.test.js:65` — `matches` tests; none with a non-empty `q`.
- Pattern: pure helper in `app.js`, exported and tested in `test/client.test.js`; texts via `t()`.

## Summary
- **Risk Level**: Low
- **Estimated Effort**: Low (Medium if search reaches beyond the loaded range)
- **Detected Characteristics**: modifies_existing_code, ui_heavy

## Task Characteristics
- Has reproducible defect: no
- Modifies existing code: yes
- Creates new entities: no
- Involves data operations: no (read-only filter over loaded events)
- UI heavy: yes

## Gaps Identified
### Incomplete Features
- Artist: no `artist`/`performer` field in any reader; artist text is reachable only through title or note.
- Polish letters: "lodz" ≠ "łódź", "zak" ≠ "Żak".
- Reach: filters only the loaded range/cities.
### Behavioral Changes Needed
- Placeholder says "tytuł, miejsce" — should name the artist too.
- Empty-result message does not suggest clearing the search.
- Category counts ignore the search text.

## User Journey Impact Assessment
| Dimension | Current | After | Assessment |
|---|---|---|---|
| Reachability | 5th controls row | same, or moved higher | ⚠️ |
| Discoverability | 6/10 | 7-8/10 with clearer wording | +1-2 |
| Flow Integration | combines with all filters | same | ✅ |

## Issues Requiring Decisions
### Critical
1. **What "add a search" means here**: a box already exists.
   - Options: improve the existing box | add a separate, more prominent search | both
   - Recommendation: improve the existing box — one search, no duplicate controls.
### Important
1. **Search reach**: within chosen days/cities | across all cities and 31 days while typing — Default: within chosen.
2. **Polish letters**: forgiving match | exact — Default: forgiving.
3. **Artist data**: title/note text only | add an artist field to the readers that have one — Default: text only.
4. **Remember the search**: no | in the address bar — Default: no.

## Recommendations
- Add a `fold()` helper (lowercase, NFD strip, ł→l) used on both sides in `matches`; test it.
- Update placeholder PL/EN and the empty message.

## Risk Assessment
- **Complexity Risk**: Low
- **Integration Risk**: Low (Medium if the server must load more for a search)
- **Regression Risk**: Low — `matches` is covered by tests.
