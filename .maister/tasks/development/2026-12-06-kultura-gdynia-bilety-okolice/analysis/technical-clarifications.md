## TL;DR
- Pages that show events only through JavaScript are read through their internal JSON or embedded event data, never a headless browser.
- The app is prepared for Render's free plan.

## Key Decisions
- JavaScript-rendered sites (GCF cinema, some ticket sites) are read through their internal JSON endpoints or JSON-LD; a source that cannot be read that way shows the empty-source warning and is deferred — your answer (tech-js-sources).
- Hosting target: Render free plan (render.yaml, PORT from env, module-relative paths) — your answer (tech-hosting-target).

## Questions and answers

### tech-js-sources (technical)
**Q:** What to do with pages that only show events after running JavaScript?
**Recommended / Answer:** Look for their internal JSON data, no browser.

### tech-hosting-target (technical)
**Q:** Which free host to prepare the app for?
**Recommended / Answer:** Render.
