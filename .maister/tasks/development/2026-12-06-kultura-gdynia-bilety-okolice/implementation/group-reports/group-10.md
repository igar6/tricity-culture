## Group 10 Execution Report

### Status: SUCCESS

### Steps Completed
- [x] 10.1 - test/ics.test.js: 6 tests (winter/summer/DST-day UTC; +2 h default and past-midnight end; all-day and multi-day; UID/LOCATION/URL/DESCRIPTION; escaping and byte-aware folding with CRLF; `/api/ics` 200 attachment and 400 cases). Confirmed failing before implementation (module missing).
- [x] 10.2 - src/ics.js: `toIcs(event)` builds VCALENDAR/VEVENT with CRLF, RFC 5545 text escaping, 75-octet folding (never splits a UTF-8 character), UID = sha1(url|date|time) + `@kultura-trojmiasto` (title added only when there is no url), LOCATION from venue, address, city; URL and DESCRIPTION ("Szczegóły i bilety: <url>") only for http(s) links.
- [x] 10.3 - `warsawToUtc(date, time)` via `Intl.DateTimeFormat` (Europe/Warsaw, h23) offset with a second pass across DST changes; no libraries.
- [x] 10.4 - server.js: `GET /api/ics` inside `createHandler`, before static files; validates input, answers 400 JSON `{ error }` or 200 `text/calendar; charset=utf-8` with `Content-Disposition: attachment; filename="<ascii-slug>.ics"`. CRLF line endings kept (111/111).
- [x] 10.5 - group tests pass.

### Standards Applied

| File | Rule | Source | How it was applied |
|------|------|--------|--------------------|
| none | | | no INDEX.md or standards in the project; followed existing code conventions (Polish comments, ESM, `send()` JSON errors, CRLF in server.js) |

### Test Results

**Command**: `node --test test/ics.test.js`
**Result**: 6 passed, 0 failed, 0 skipped
Regression check: `node --test test/server.test.js` — 2 passed, 0 failed.

### Files Modified

| File | Action | Description |
|------|--------|-------------|
| src/ics.js | Created | `toIcs`, `warsawToUtc`, `icsInputError`, `icsFileName`, `isValidDate`, `isValidTime`, `escapeText`, `foldLine` |
| server.js | Modified | import from ./src/ics.js; `/api/ics` route |
| test/ics.test.js | Created | 6 tests, no network (local server on port 0, closed in finally) |

### Docs Changed
None

### Standard Candidates
- Text that goes into an iCalendar file is escaped (`\ ; , newline`) and folded at 75 bytes, not characters — why: a fold inside a multi-byte Polish letter corrupts the line on import; where: any generated line-based format with an octet limit (ics, vCard, e-mail headers); shown by: the folding test with "Żółć gęślą jaźń".

### Implementation Notes
- **Exact `/api/ics` query parameters** (for the page group): `title` (required), `date` (required, `YYYY-MM-DD`, must be a real date), `time` (optional `HH:MM`), `endTime` (optional `HH:MM`), `endDate` (optional `YYYY-MM-DD`), `venue`, `address`, `city`, `url` (all optional). Names are camelCase as listed. Example: `/api/ics?title=Koncert&date=2026-07-15&time=19:00&venue=Klub&city=Gdynia&url=https%3A%2F%2F...`. Build it with `URLSearchParams` and skip empty values.
- 400 when: missing/blank title, invalid date, malformed time, endTime or endDate. Body is `{ "error": "..." }` in Polish.
- No time: all-day entry; DTEND is the day after `endDate || date` (exclusive). With time: end = endTime on `endDate || date`, moved one day forward if it is not after the start (past midnight); no endTime = start + 2 h.
- An `endDate` earlier than `date` is ignored.
- Text fields are truncated to 1000 characters; a `url` that is not http(s) or contains spaces/quotes/angle brackets is dropped (URL is a URI value, so it is not text-escaped).
- Filename: title transliterated to ASCII (ł→l, diacritics stripped), lowercase, non-alphanumerics → `-`, max 60 chars, fallback `wydarzenie.ics`.
- A non-existent local time (02:30 on the spring-forward day) resolves to 03:30 CEST.

### Issues Encountered
None. (One self-inflicted regex escape slip while editing src/ics.js was fixed before the test run.)

### Recommendations for Main Agent
- The page group should link with `<a href="/api/ics?...">` (a served file, as the spec intends for iOS) rather than build the file in the browser.
