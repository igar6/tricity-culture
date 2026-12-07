# Spec conformance review — cycle 1

**TL;DR:** The change follows the spec, the scope decisions and the recorded key decisions. I found no issues.

Profile: source inferred. This is a web app with a static browser client (`public/`). It reads the loaded events in the browser, stores only localStorage preferences and runs for a single user. No profile-based checks were ruled out, because this review checks the change against its rules and not against a checklist.
Range: `0cf5f44` to the working tree. Files: `public/app.js`, `public/i18n.js`, `public/index.html`, `public/style.css`, `test/client.test.js`.

## Rules

| # | Rule (quoted) | Source | Enforced |
|---|---|---|---|
| 1 | "One search box, moved and improved, never a second one" | spec Key Decisions; scope-existing-search | `public/index.html:24-26`. The single `#q` was moved into `.search-row` and removed from the old row (old line 69). |
| 2 | "not kept in the address or saved preferences" / "nothing is stored" | spec Req 9; remember-search | `savePrefs()` (`public/app.js:352-354`) saves only cities, cats, okolice and lang. The search adds nothing to the URL or to storage. The clear handler (`app.js:400-407`) stores nothing. |
| 3 | "Only typed words are shortened to a stem; the searched text is only folded" | spec Key Decisions | `app.js:109-112`. The haystack is only `fold`ed and each typed word goes through `searchStem`. The clarification's "both" wording is replaced by this decision. |
| 4 | "A word is shortened only when at least 4 letters remain" | spec Key Decisions | `searchStem` `app.js:93-96` (`w.length - x.length >= 4`), with the suffix list in the spec's order (`app.js:89-90`). |
| 5 | "every word's stem must be a substring of the haystack"; "Other filter checks unchanged" | spec Matching rules; Req 4 | `app.js:111-112`. Empty words are dropped with `filter(Boolean)`. The checks before `q` are unchanged. |
| 6 | "Case and Polish letters ignored" / "`ł`→`l`, NFD, strip combining marks (U+0300–U+036F)" | spec Req 5 | `fold` `app.js:84-86`. I checked the bytes of the regex class: it is U+0300–U+036F. |
| 7 | "Searches title, venue, city, note and stage" | spec Req 3; artist-data | `app.js:109` |
| 8 | "`state.q`, the 150 ms debounce and `savePrefs()` stay as they are" | spec Matching rules; Req 8 | `app.js:398` is unchanged. |
| 9 | "Category counts keep ignoring the search" | spec Assumptions (confirmed) | `app.js:279-280` counts from `data.events` filtered by `timeOk` only. |
| 10 | Empty state: "no `q` → current `empty` text; with `q` → `empty.search` (escaped `q`) plus `<button class="ghost" data-clear-search>`" | spec Empty state; Req 10 | `emptyHtml` `app.js:117-121`. Escaping goes through `esc`. |
| 11 | Clear: "empties `#q`, cancels the pending debounce, sets `state.q = ''`, renders and focuses `#q`" | spec Empty state; user-story-clear-search | `app.js:400-407`. One delegated listener on `#results` is set up once in `init()`. |
| 12 | Texts "in PL and EN, switching with the language" | spec Req 2; search-wording | `i18n.js`. All four keys are in both languages and match the spec word for word. `aria-label` goes through `data-i18n-attr`, which `applyLang()` handles for several attributes (`app.js:331-336`). |
| 13 | "No new dependency and no server change" | spec Key Decisions | Only `public/` and the tests changed. |

## Findings

None at critical, warning or info level.

## Requirements and stories

- Requirements 1–11 are all built. Requirements 1 and 11: the markup and the CSS are the mockup v002 rules word for word, and `.empty .ghost` matches the mockup. The existing 640 px rule does not affect the search row.
- user-story-search: typing goes to the debounced `state.q`, then to `matches`, which filters the loaded events, and then to `render`. Nothing is stored.
- user-story-clear-search: `render` builds the empty message with `emptyHtml(state.q, …)`. A click on the button goes to the delegated handler, which empties the box and the state, renders again and focuses `#q`.

## Claims against evidence

- The claim "test/i18n.test.js parity covers the new keys" holds: `test/i18n.test.js:8` compares the sorted key lists of `en` and `pl`.
- The tests named in the Success Criteria are in `test/client.test.js`: "muzyczny" in both directions, "lodz"→"Łódź", "kino" does not match "Kinga", and both branches of the empty helper with escaping. Each test asserts a negative or an exact value, so each one can fail.
- Two open items are already listed in the work log, so I did not report them again: the clear click, the language switch and the 390 px layout have not been seen in a browser.

## Docs

No project document describes the search box, so none was made false.
