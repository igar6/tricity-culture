# Code risk review — cycle 1

**TL;DR:** The change is a small client-side search improvement. It brings no correctness, security or CI risk. There is one standards warning: two new comments are in Polish.

## Profile (source: inferred; the brief has `source: none`, and `.maister/docs/project/` does not exist)
- kind: `web-app` (from `package.json`, `server.js` and `public/`)
- runtime: Node >= 20 (from `package.json` engines and `render.yaml` NODE_VERSION)
- deploy: hosted web service on Render's free plan, auto-deployed on push (from `render.yaml` and the README); the closest profile value is `container`
- exposure: `public` (README, "Hosting na Render (publicznie)")
- data: files only (`data/cache.json`, from the README); this change writes nothing
- scale: `unknown`
- ui: `web`
- Ruled out by the profile: migrations, pooling, transactions, N+1 queries and indexes (no database).

## Findings

### Critical
None.

### Warning
- **cr-1, standards:** `public/app.js:117` and `public/app.js:399`. Both new comments are in Polish. The spec's Standards Compliance section states the project rule: "comments, logs and errors in English". The other new comments in this change already follow it. Fix: translate the two comments.

### Info
None.

## What was checked and found sound
- **XSS (ui: web, exposure: public).** `emptyHtml` escapes the interpolated message, which contains the user's `q`, and the button label with `esc()`. `I18N.t`'s `fill` replaces through a function callback, so `$&`-style patterns in `q` cannot inject anything. A test pins the escaping of `<img onerror>`.
- **Matching correctness.** `fold` lowercases first, then maps `ł` to `l`, which also covers `Ł`. It strips U+0300 to U+036F after NFD; the byte check confirmed those code points in the regex. A stem is always a prefix of the typed word, so stemming can only widen a match and never loses one the old substring search found. Empty words are dropped. The haystack is folded but never stemmed, as the spec decided.
- **Clear handler.** It is one delegated listener on `#results`, registered once in `init()`. It cancels the pending debounce, so a late timer cannot restore the old query. It empties both `#q` and `state.q`, then renders and restores focus to the input. Nothing reaches `savePrefs()` or the URL.
- **Accessibility.** The input is wrapped in a `<label>`, and its `aria-label` is localised through the existing multi-pair `data-i18n-attr` parser, which `applyLang()` already supports. The SVG is `aria-hidden`.
- **Performance.** Folding runs per event per debounced render over the loaded days only. This is negligible at this project's size.
- **CI and build.** The repository has no CI configuration, and Render's build is `npm install` with no build step. The change adds no new files, and `public/` is served as-is. The new tests sit in `test/client.test.js`, which the `npm test` glob `test/*.test.js` already picks up.
- **Errors, dead code and duplication.** The change adds no async paths and no swallowed errors. `fold` and `searchStem` are exported for tests, following the existing `kulturaApp` pattern. No logic is duplicated.
