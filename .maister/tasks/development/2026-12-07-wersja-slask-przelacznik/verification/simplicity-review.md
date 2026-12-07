# Simplicity review, cycle 1

**TL;DR:** The change is sized right for a small single-server web app. The region registry, one aggregator per region on a shared cache, the per-region `meta.urls`, the hand-built range picker and the old Trójmiasto exports all come from decisions recorded in the spec. One `info` finding only.

## Profile (source: inferred; the brief's profile has `source: none` and `.maister/docs/project/` does not exist)
- `kind`: `web-app`. Inferred from `server.js`, which serves `public/` and `/api/*`.
- `runtime`: Node >= 20, ES modules, no dependencies. From `package.json`.
- `deploy`: `container`, one free Render web service. From `render.yaml`.
- `exposure`: `public` behind optional basic auth. From `render.yaml` and `server.js` `authorized()`.
- `data`: `[files]`, the JSON cache file. From the `createCache` file in `src/aggregate.js`.
- `scale`: `single-user`/small, one process on a free plan. From `render.yaml`.
- `ui`: `web`.

Checks this profile rules out: migrations, pooling, transactions, N+1 and indexes (no database).

## Findings

### Critical
None.

### Warning
None.

### Info
- **si-1** `public/app.js:244`: the late-answer region guard repeats what the request id already does. A region switch calls `load()`, which bumps `reqId` (`app.js:224`). `app.js:242` already drops any answer, polls included, whose id is not the current one. So the `json.region !== state.region` check can never be the guard that drops an answer. The simpler form is the `reqId` guard alone. It saves one condition and a second staleness rule that readers have to square with the first.

## Choices checked and not reported (each covered by a recorded decision or fitting the profile)
- `REGIONS` in `src/region.js`, including the Biletyna and KupBilecik ids, and the kept `TROJMIASTO`/`OKOLICE`/`REGION_TOWNS` exports. Both are named in the spec's Technical Approach ("today's exports remain for Trójmiasto").
- One aggregator per region on one cache, with region-prefixed keys, and `cache.clear(prefix)`. This is the spec's key architecture decision. It is no heavier than the decision needs.
- `public/dates.js`, a hand-built calendar popover with presets and keyboard navigation. Requirement 15 asks for exactly this, and native date fields could not keep the end from coming before the start.
- `warmUp` and `createHandler` take `getEvents` as an injectable parameter. These are small defaults for tests, with no extra layer.
- The client's copy of the region table in `public/app.js` duplicates the server's. That is a duplication question and is left to the code risk review.
