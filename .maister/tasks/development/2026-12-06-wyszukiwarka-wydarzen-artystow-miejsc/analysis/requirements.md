# Requirements: Wyszukiwarka (nazwa wydarzenia, artysta, miejsce)

## TL;DR
The one search box moves to the top of the filters, gets a clearer hint and a magnifier icon, and finds events by name, artist or venue.
It forgives missing Polish letters, part of a word and inflected forms, and works only on the days and cities already chosen.
When nothing is found, it says so, names the search and offers a button to clear it.

## Key Decisions
- One search box, moved higher and made prominent — your answer to scope-existing-search.
- Only the chosen days and cities are searched, and the search is not kept after reload — your answers to search-reach and remember-search.
- Artists are found through the title and note text, no new artist field — your answer to artist-data.
- Polish letters, case, part of a word and inflected forms all match — your answers to polish-letters, partial-word-match and inflected-forms.
- The approach is browser-only plain JavaScript with no new dependency — the page has no build step and already filters in the browser.

## Open Questions / Risks
- Some inflected forms with a changed last consonant ("teatrze" for "teatr") will not match, so a visitor typing them sees fewer results → a richer suffix list later; the stated suffix list in Assumptions is what this run builds.
- An artist named only in a second ticket site's note can be missed, because merging duplicates keeps the first note → follow-up, out of scope.

## Initial description
"dodaj wyszukiwarke ktora bedzie szukac w nazwie wydarzenia artysty miejsca" — add a search over the event name, the artist and the venue. The page already has a search box (`#q`, `matches()` in `public/app.js`), so the task improves and moves it.

## Technical questions (Part A)
Skipped: one obvious approach — client-only filtering of loaded events, plain JavaScript, no new dependency (vanilla front end, no build step).

## User stories
Part B asked nothing: each story comes from answers you already gave.

### user-story-search (confirmed)
Confirmed by scope-existing-search, artist-data, polish-letters, search-reach, partial-word-match, inflected-forms and the approved mockup v002 (screen:strona-glowna-wyszukiwarka, screen:strona-glowna-wyszukiwarka-telefon).
- **Actor**: a visitor of the events page (desktop or phone).
- **Entry point**: the search box in the first row of the filter bar.
- **Action**: types one or more words — part of an event name, an artist or a venue, with or without Polish letters, in any inflected form (e.g. "muzyczny").
- **State change**: the list is filtered in the browser; nothing is stored or audited, not in the address and not in saved preferences.
- **Visible afterwards**: only events among the loaded days and cities that match every typed word and all other filters (e.g. events at "Teatr Muzyczny" and "Teatru Muzycznego").

### user-story-clear-search (confirmed)
Confirmed by search-wording and the approved mockup v002 (screen:brak-wynikow-wyszukiwania).
- **Actor**: a visitor whose search found nothing.
- **Entry point**: the empty results message.
- **Action**: reads the message and presses "Wyczyść wyszukiwanie" / "Clear search".
- **State change**: the search text is emptied in the box and in the page state; nothing is stored.
- **Visible afterwards**: the list filtered by the other filters only, without the search.

## Functional requirements
1. The existing search box is the only one; it moves to the first row of the filter bar, full width, larger, with a thin outline magnifier icon (grey at rest, sea blue while focused) and no emoji.
2. Placeholder and accessible label say "Szukaj: wydarzenie, artysta, miejsce…" in Polish and "Search: event, artist, venue…" in English, switching with the language.
3. The search looks in the event title, venue, city, note and stage; artists are found through title and note text.
4. Every typed word must match (all of them, not any).
5. Letter case and Polish letters are ignored ("lodz" finds "Łódź", "zak" finds "Żak").
6. Part of a word matches ("muzyczny" finds "Teatr Muzyczny").
7. Inflected forms match ("muzyczny" finds "Teatru Muzycznego" and "muzycznym"), while very short words are not shortened.
8. The search filters only the loaded days and cities, together with all other filters, after a 150 ms typing pause.
9. The search is not kept in the address or in saved preferences; a reload empties it.
10. When a search is active and nothing matches, the message names the search text, suggests clearing it first and shows a "Wyczyść wyszukiwanie" / "Clear search" button that clears it; without a search the current message stays.
11. On a phone the search box keeps the full-width first row, as in the phone mockup.

## Reuse opportunities
- `matches(e, st)` in `public/app.js` — already builds the searched text and the all-words rule; extend it.
- `#q` listener with 150 ms debounce and `state.q` — kept unchanged.
- `applyLang()` with `data-i18n-attr` and `t()` from `public/i18n.js` — placeholder and label texts.
- `.ghost` button and `.empty` box styles in `public/style.css`.
- `globalThis.kulturaApp` export and `test/client.test.js`, `test/i18n.test.js` (PL/EN key parity).

## Scope boundaries
In: requirements 1–11. Out (follow-ups): an artist field read from sources; `merge()` keeping a second source's note; category counts that follow the search; filters kept in the page address; search beyond the loaded days and cities.

## Technical considerations
- Folding: lowercase, `ł`→`l` mapped explicitly, then NFD with combining marks removed.
- Light stemming of typed words only; the searched text is folded, not stemmed (a stem is a prefix, so stemming the searched text adds no match).
- Texts through `public/i18n.js`; code comments in English, interface texts in Polish and English.

## Assumptions
- The suffix list and the minimum stem length of 4 letters are a stated assumption: you asked for inflected forms, not for these exact rules.
- The clear button puts the cursor back in the search box — stated assumption.
- Events that last several days (the folded "ongoing" box) keep their current behaviour: they are filtered by the search but do not change when the empty message shows — stated assumption.
- Category counts keep ignoring the search — confirmed as a follow-up in the gap analysis risks you saw.
- Mockup v002 is the binding look — confirmed by your approval ("Continue to the specification").
