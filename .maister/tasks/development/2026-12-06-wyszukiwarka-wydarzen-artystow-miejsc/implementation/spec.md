# Specification: Wyszukiwarka wydarzeń, artystów i miejsc

## TL;DR
The existing search box moves to the top of the filters, larger, with an outline magnifier and a hint naming events, artists and venues.
Matching forgives case, Polish letters, part of a word and common Polish word endings, and needs every typed word.
A search that finds nothing says so and offers a button that clears it.

## Key Decisions
- One search box, moved and improved, never a second one — your answer to scope-existing-search.
- Only typed words are shortened to a stem; the searched text is only folded — a stem is a prefix, so shortening the searched text adds no match.
- A word is shortened only when at least 4 letters remain — keeps "kino" or "gala" whole and avoids far-fetched matches.
- The empty message is built by one small exported helper — it can be tested the way the footer helper is.
- No new dependency and no server change — the page filters loaded events in the browser already.

## Open Questions / Risks
- Forms with a changed last consonant ("teatrze") will not find "teatr", so some visitors see fewer results → a longer suffix list later; tests pin today's list.
- Very short typed stems still match inside longer words ("opera" finds "operator"), so a few extra results can show → accepted as part-of-word matching, which you asked for.

## Goal
Let a visitor find an event among the loaded days and cities by typing part of its name, an artist or a venue, in any case, with or without Polish letters, in any common inflected form.

## User Stories

### user-story-search (confirmed)
- **Actor**: a visitor of the events page, desktop or phone
- **Entry point**: the search box in the first row of the filter bar
- **Action**: types one or more words — part of an event name, an artist or a venue, with or without Polish letters, in any inflected form (e.g. "muzyczny")
- **State change**: the list is filtered in the browser; nothing is stored or audited, not in the address and not in saved preferences
- **Visible afterwards**: only events among the loaded days and cities that match every typed word and all other filters (e.g. events at "Teatr Muzyczny" and "Teatru Muzycznego")

### user-story-clear-search (confirmed)
- **Actor**: a visitor whose search found nothing
- **Entry point**: the empty results message
- **Action**: reads the message and presses "Wyczyść wyszukiwanie" / "Clear search"
- **State change**: the search text is emptied in the box and in the page state; nothing is stored
- **Visible afterwards**: the list filtered by the other filters only, without the search

## Assumptions
- Suffix list and minimum stem length of 4 letters below — stated assumption.
- The clear button puts the cursor back in the search box — stated assumption.
- The folded "ongoing" box keeps its current behaviour beside the empty message — stated assumption.
- Category counts keep ignoring the search — confirmed as a follow-up.
- Mockup v002 is the binding look — confirmed by your approval.

## Core Requirements
| Id | Requirement | Serves | Settled in |
|---|---|---|---|
| 1 | One search box, first row of the filter bar, full width, larger, outline magnifier, no emoji | user-story-search | Search box placement |
| 2 | Placeholder and accessible label in PL and EN, switching with the language | user-story-search | Texts |
| 3 | Searches title, venue, city, note and stage; artists through title and note | user-story-search | Matching rules |
| 4 | Every typed word must match | user-story-search | Matching rules |
| 5 | Case and Polish letters ignored | user-story-search | Matching rules |
| 6 | Part of a word matches | user-story-search | Matching rules |
| 7 | Inflected forms match; very short words are not shortened | user-story-search | Matching rules |
| 8 | Filters only loaded days and cities, with all other filters, after 150 ms | user-story-search | Matching rules |
| 9 | Not kept in the address or saved preferences | user-story-search, user-story-clear-search | Matching rules |
| 10 | Empty state with an active search names it and offers a clear button | user-story-clear-search | Empty state; Texts |
| 11 | Phone layout keeps the full-width first row | user-story-search | Search box placement |

## Visual Design
- `screen:strona-glowna-wyszukiwarka` — `analysis/design-context/mockups/versions/v002/strona-glowna-wyszukiwarka.html`: search row leads `.controls`, typed "muzyczny".
- `component:search-box` — same file, lines 177–183 (styles) and 200–201 (markup): `label.search` wrapping the SVG icon and `#q`.
- `screen:brak-wynikow-wyszukiwania` — `.../v002/brak-wynikow-wyszukiwania.html`, lines 239–240: message naming „Podsiadło” plus button.
- `component:clear-search` — same file: `.ghost` button inside `.empty`, style line 184.
- `screen:strona-glowna-wyszukiwarka-telefon` — `.../v002/strona-glowna-wyszukiwarka-telefon.html`: 390 px width, search row full width.
- Fidelity: high, built on the product's own styles. Mockups in `analysis/design-context/` are binding inputs — implementation-planner will attach `Visual References` to UI task groups.

## Reusable Components

### Existing Code to Leverage
- `public/app.js` `matches(e, st)` — searched text and all-words rule; extended, not replaced.
- `public/app.js` `#q` listener (150 ms debounce, `state.q`) — unchanged; `state.q` is never saved by `savePrefs()`.
- `public/app.js` `applyLang()` — sets several attributes from `data-i18n-attr="a:key;b:key"`.
- `public/app.js` `footerHtml()` pattern — pure HTML helper exported on `globalThis.kulturaApp`.
- `public/i18n.js` `t()` with `{param}` placeholders; keys `search.placeholder`, `empty`.
- `public/style.css` `.ghost`, `.empty`, `--muted`, `--accent`, `--accent-soft`.
- `test/client.test.js` (matches tests), `test/i18n.test.js` (PL/EN key parity).

### New Components Required
- `fold(s)` and `searchStem(word)` helpers in `public/app.js` — no folding or stemming exists anywhere in the project.
- `emptyHtml(q, lang)` helper — the empty message is a bare string today and gains a button.
- Three i18n keys: `search.label`, `search.clear`, `empty.search`.

## Technical Approach

### Search box placement
- `public/index.html`: move `#q` out of the last row into a new first row `div.row.search-row` inside `.controls`, wrapped in `label.search` with the inline SVG from the mockup (`stroke="currentColor"`, `aria-hidden="true"`).
- `public/style.css`: copy mockup rules (search row, icon at left, `color: var(--muted)`, `:focus-within` → `var(--accent)`, padded larger input, `.empty .ghost` spacing). Existing 640 px rule needs no change.

### Texts
- `search.placeholder`: "Szukaj: wydarzenie, artysta, miejsce…" / "Search: event, artist, venue…".
- `search.label` (aria-label, no ellipsis): "Szukaj: wydarzenie, artysta, miejsce" / "Search: event, artist, venue".
- `search.clear`: "Wyczyść wyszukiwanie" / "Clear search".
- `empty.search`: "Nic nie pasuje do wyszukiwania „{q}” i filtrów. Wyczyść wyszukiwanie albo spróbuj poszerzyć porę dnia, dodać miasto, włączyć „Okolice” lub wyczyścić kategorie." / "Nothing matches the search “{q}” and the filters. Clear the search, or try a wider time of day, add a city, turn on “Nearby” or clear the categories."

### Matching rules
- `fold(s)`: lowercase, `ł`→`l`, NFD, strip combining marks (U+0300–U+036F).
- `searchStem(w)`: on a folded word, try suffixes longest first — `owego, owymi, owych, owej, owym, ego, emu, ich, ych, imi, ymi, ami, ach, owi, owy, owa, owe, om, em, ej, ym, im, ow, ie, a, e, i, o, u, y`; strip the first one that leaves at least 4 letters; otherwise return the word unchanged.
- `matches`: haystack = `fold` of title, venue, city, note, stage; typed text folded, split on whitespace, empty words dropped; every word's stem must be a substring of the haystack. Other filter checks unchanged.
- `state.q`, the 150 ms debounce and `savePrefs()` stay as they are; no URL or storage change.

### Empty state
- `emptyHtml(q, lang)`: no `q` → current `empty` text; with `q` → `empty.search` (escaped `q`) plus `<button class="ghost" data-clear-search>` labelled `search.clear`.
- `render()` uses it when no dated events remain; one delegated click handler on `#results` empties `#q`, cancels the pending debounce, sets `state.q = ''`, renders and focuses `#q`.

## Implementation Guidance

### Testing Approach
- 2-8 focused tests per implementation step group, in `test/client.test.js` (`node --test`).
- Matching: folding ("lodz"→"Łódź"), all words, part of word, inflected forms both ways, short-word guard ("kino" stays "kino", does not match "Kinga").
- Empty helper both branches, escaping of `q`; i18n parity test covers the new keys.
- Test verification runs only new tests, not entire suite.

### Standards Compliance
- No dev-flow-lite standards found (`.maister/docs/standards/` absent).
- Project rule: comments, logs and errors in English; interface texts Polish with English beside them.

## Out of Scope
- Artist field read from sources.
- `merge()` keeping a second source's note.
- Category counts that follow the search.
- Filters kept in the page address.
- Searching beyond the loaded days and cities; server changes.

## Success Criteria
- "muzyczny" finds "Teatr Muzyczny" and "Teatru Muzycznego"; "lodz" finds "Łódź".
- "kino" does not match "Kinga".
- Clear button empties the search and restores the list in one click.
- Search box looks as in mockup v002 on desktop and at 390 px.
- `npm test` passes.
