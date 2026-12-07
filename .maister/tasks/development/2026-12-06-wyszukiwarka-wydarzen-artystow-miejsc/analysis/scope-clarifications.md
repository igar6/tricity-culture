# Scope clarifications

## TL;DR
Keep one search box, move it to a prominent place and make it find artists and names typed without Polish letters.
It searches only the days and cities already chosen, and is not kept in the page address.
Hint and "nothing found" texts mention artists and suggest clearing the search, in Polish and English.

## Key Decisions
- The existing search box is moved higher and made more visible, and improved — no second search box (your answer).
- The search looks only at the loaded days and cities (your answer).
- Polish letters and letter case are ignored, so "lodz" finds "Łódź" and "zak" finds "Żak" (your answer).
- Artists are found through the event title and note text; no new artist field is added to the sources (your answer).
- The typed search is not saved in the page address and clears on reload (your answer).
- The search hint and the "nothing found" message mention artists and suggest clearing the search, in PL and EN (your answer).
- Search filters loaded events in the browser, every typed word must appear, and it combines with all other filters — this is how the page already works.

## Decisions asked

| Id | Question | Answer | Recommended |
|---|---|---|---|
| scope-existing-search | Improve the existing box, or add a separate search? | Move the existing box higher and make it prominent (improved as in option 1) | Improve the existing box |
| search-reach | Where should a search look? | Only the chosen days and cities | same |
| polish-letters | Ignore Polish letters and case? | Yes | same |
| artist-data | Search title and note text, or add an artist field? | Title and note text | same |
| remember-search | Keep the search in the page address? | No, clear on reload | same |
| search-wording | Update hint and empty message? | Yes, new PL and EN texts | same |

## Added by you during the run
- Typing part of a name finds the whole name: "muzyczny" must show events at "Teatr Muzyczny" (and any title, venue or note containing that word). The current search already matches parts of words, so this is kept and must be covered by a test.
- Inflected forms are found too (your answer): "muzyczny" also finds "Teatru Muzycznego", "Muzycznym" etc. Plain part-of-word matching does not do this, so matching uses a shortened Polish word stem (light suffix stripping on both the typed words and the searched text), still ignoring Polish letters and case.

## Scope
scope_expanded: false — moving the box is within the task of adding a search for events, artists and venues.
