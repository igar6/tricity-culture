# Code Risk Review – Wersja Śląsk (cycle 1)

**TL;DR:** No critical issues. One warning: the Spodek reader takes the ticket-sale or TV-broadcast hour as the event's start time. I confirmed this on the live site. The other three findings are hygiene (info).

## Profile (source: inferred; the brief has none and `.maister/docs/project/` does not exist)
- kind: web-app (`server.js`, `public/`, from `package.json`)
- runtime: Node >= 20 (`package.json` engines; `render.yaml` sets NODE_VERSION 20)
- deploy: Render free web service with `healthCheckPath: /` (`render.yaml`), treated as a managed container
- exposure: public (Render web service; basic auth is optional through env, `server.js`)
- data: files (`data/cache.json`, `src/aggregate.js`); no database
- scale: unknown
- ui: web

Ruled out by this profile: database checks (transactions, N+1 queries, pooling, migrations). There is no CI configuration (no `.github/workflows`), so there are no CI or build checks. There is no `.maister/docs/INDEX.md`; the only standard in play is the memory rule (technical text in English, UI text in Polish and English). The new code follows it.

## Critical
None.

## Warning
- **src/sources/spodek.js:55-63: `pageTime` picks up the wrong hours.** The `godz.` fallback takes the first hour anywhere on the page, and the `start` pattern also matches "Start sprzedaży". A live probe of 12 event pages showed:
  - UFO Metal Festival gets 10:00, the hour ticket sales open ("trafią do sprzedaży … o godz. 10:00");
  - Sylwester z Dwójką gets 19:50, the TV broadcast hour.

  Why it matters: the wrong hour appears on the card and in the .ics export, and it decides which events the "Pora" and "Teraz" filters show. Fix: read the hour only from the organiser block, skip matches near "sprzeda", "bilet" or "transmisj", add a fixture test, and leave the time null when unsure.

## Info
- **public/app.js:11-23: the client keeps its own copy of the region registry.** It repeats the cities, default city and Okolice from `src/region.js`, so the two can drift apart. The work log lists this as a known open problem. Fix: serve the region data from the API, or add a test that compares the two tables.
- **src/aggregate.js:123-128: old cache entries are never cleaned up.** Entries without a region prefix, written by the previous version, are never read or deleted, and expired entries are never pruned. This is minor on Render's ephemeral disk. Fix: prune them when the cache loads.
- **src/sources/ultramaryna.js:31-33: no URL scheme check on links (outside the change).** Links from the new GraphQL feed are rendered as `href` with HTML escaping only (`public/app.js:296`). Every source already works this way. Fix: keep only http(s) URLs.

Things I checked that showed no issue:
- the region-prefixed cache and job keys;
- `parseRegion` and `parseCities` own-key checks;
- the warm-up running one region after another, with its failures logged;
- late answers from the other region being dropped;
- `readPrefs` moving old preferences and coping with bad localStorage data;
- date-picker range capping and the "Pora" time-order swap;
- picker strings coming only from static i18n text.
