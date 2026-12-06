window.MAISTER_DATA = {
 "generated": "2026-12-06T16:20:37Z",
 "task": {
  "title": "Aplikacja webowa z wydarzeniami kulturalnymi w Trójmieście (głównie Gdynia)",
  "type": "development",
  "status": "completed",
  "description": "zrob mi aplikacje webowa ktora bedzie brala info z roznych stron (teatry, centra kultury, wydarzenia, bilety) i bedzie mi dawala opcje kulturalne\n  na dany czas. trojmiasto. najchetniej gdynia.",
  "path": ".maister/tasks/development/2026-12-06-kultura-gdynia-bilety-okolice",
  "current_activity": null
 },
 "characteristics": {
  "has_reproducible_defect": false,
  "modifies_existing_code": true,
  "creates_new_entities": true,
  "involves_data_operations": true,
  "ui_heavy": true
 },
 "phases": [
  {
   "id": "intake",
   "name": "Intake",
   "icon_hint": "analysis",
   "status": "completed",
   "started": "2026-12-06T10:35:14Z",
   "completed": "2026-12-06T10:44:10Z",
   "skip_reason": null,
   "summary": "The earlier run's analysis folder (code analysis, gap analysis, your clarification and scope answers) was copied in as background for this run, so those questions need not be asked again. No mockups, design links or architecture document were given, and the project has no documentation index.",
   "headline": "Brought in the earlier run's code analysis and all your answers as background.",
   "decisions": [],
   "risks": [],
   "artifacts": [
    {
     "path": "analysis/work-context",
     "label": null,
     "html": null
    }
   ],
   "absent": [
    {
     "artifact": "design_index",
     "path": "analysis/design-context/INDEX.md",
     "reason": "No mockup page or design-tool link was given."
    },
    {
     "artifact": "architecture_context",
     "path": "analysis/architecture-context",
     "reason": "No architecture document was given."
    }
   ],
   "gate": null
  },
  {
   "id": "gap-analysis",
   "name": "Analysis",
   "icon_hint": "analysis",
   "status": "completed",
   "started": "2026-12-06T10:44:10Z",
   "completed": "2026-12-06T11:11:00Z",
   "skip_reason": null,
   "summary": "The code is unchanged since the earlier run, so its findings hold: the app assumes every extra source is in Gdynia, lets nearby towns through, shows a tick for empty sources, loses all trojmiasto.pl results when one day fails, and has no tests. No reproducible defect, so no failing test first; mockups are on because the page changes (Okolice switch, calendar button, source warnings, progressive loading) and no mockups were imported. The free hosting plan raised one new choice, answered: show the Gdynia places first after a wake-up.",
   "headline": "The app works but lacks the agreed Gdynia places, ticket sites, Okolice switch and online readiness.",
   "decisions": [
    {
     "decision": "After the free host wakes up, show the Gdynia places first and add the rest as it arrives, with a 'still loading' note.",
     "by": "operator",
     "question_id": "scope-cold-start",
     "question": "What should the phone show while a sleeping free host reads all sites again?",
     "answer": "Show what is ready first, the rest arrives",
     "recommended": "Show what is ready first, the rest arrives",
     "as_recommended": true,
     "via": "terminal"
    },
    {
     "decision": "Keep saved events on the app's own disk only and re-read after each restart.",
     "by": "operator",
     "question_id": "hosting-cache-store",
     "question": "Where to keep saved events on the free host?",
     "answer": "Only the app's own disk",
     "recommended": "Only the app's own disk",
     "as_recommended": true,
     "via": "terminal"
    },
    {
     "decision": "Build on the existing app: plain Node, no framework, no added libraries, one reader file per source.",
     "by": "run",
     "rationale": "Earlier run's answer (work context scope-clarifications.md); package.json lists no dependencies.",
     "question_id": "scope-architecture"
    },
    {
     "decision": "Also ingest events from ticket-selling sites.",
     "by": "run",
     "rationale": "Your earlier answer in the work context clarifications.md.",
     "question_id": "clarifications-tickets"
    },
    {
     "decision": "Ticket sites: Ebilet, Biletyna, Eventim, Kupbilecik and Alebilet.",
     "by": "run",
     "rationale": "Your earlier answer in the work context scope-clarifications.md.",
     "question_id": "scope-ticket-sites"
    },
    {
     "decision": "Nearby towns hidden unless an 'Okolice' toggle is on, off by default, saved in preferences.",
     "by": "run",
     "rationale": "Your earlier answer in the work context clarifications.md.",
     "question_id": "clarifications-nearby-towns"
    },
    {
     "decision": "Ticket-site events from towns outside Trójmiasto and the six Okolice towns are dropped.",
     "by": "run",
     "rationale": "The task asks for Trójmiasto and the Okolice answer names the only extra towns.",
     "question_id": "scope-region-bounds"
    },
    {
     "decision": "Online on a free hosting plan, usable on a phone; no phone redesign needed.",
     "by": "run",
     "rationale": "Your earlier answers in the work context; index.html has a viewport meta and style.css a phone layout.",
     "question_id": "scope-hosting"
    },
    {
     "decision": "Add GCF cinema, Muzeum Miasta Gdyni, Muzeum Emigracji and Gdynia Arena.",
     "by": "run",
     "rationale": "Your earlier answer in the work context scope-clarifications.md.",
     "question_id": "scope-venues"
    },
    {
     "decision": "An 'add to calendar' button on each event.",
     "by": "run",
     "rationale": "Your earlier answer in the work context scope-clarifications.md.",
     "question_id": "scope-ics"
    },
    {
     "decision": "The refresh button stays but works at most once every few minutes.",
     "by": "run",
     "rationale": "Your earlier answer in the work context scope-clarifications.md.",
     "question_id": "scope-refresh"
    },
    {
     "decision": "Ticket links for Teatr Gdynia Główna and GCK where their sites give them.",
     "by": "run",
     "rationale": "Your earlier answer in the work context scope-clarifications.md.",
     "question_id": "scope-ticket-links-existing"
    },
    {
     "decision": "A footer warning when a source returns no events.",
     "by": "run",
     "rationale": "Your earlier answer in the work context scope-clarifications.md.",
     "question_id": "scope-empty-source"
    },
    {
     "decision": "Ticket-site events carry their own city and obey the city choice and Okolice.",
     "by": "run",
     "rationale": "Follows from the Okolice answer; aggregate.js:107 assumes extra sources are in Gdynia.",
     "question_id": "ticket-events-city"
    },
    {
     "decision": "No new time-picking work.",
     "by": "run",
     "rationale": "public/index.html time chips and app.js rangeFor/timeOk already cover it.",
     "question_id": "time-selection"
    }
   ],
   "risks": [
    {
     "risk": "On the free plan the first visit after a quiet spell is slow and saved events are lost on every restart.",
     "tag": "tradeoff",
     "change": null
    },
    {
     "risk": "Five ticket sites bring many duplicates of the same show and some may block automated reading.",
     "tag": "later",
     "change": "The specification sets the merge priority and how a blocked site degrades, and probes each site.",
     "step": "specification",
     "step_title": "Specification and plan"
    },
    {
     "risk": "The scrapers read page layouts directly, so a site redesign silently empties a source.",
     "tag": "later",
     "change": "Saved-page tests plus the footer warning for an empty source.",
     "step": "specification",
     "step_title": "Specification and plan"
    }
   ],
   "artifacts": [
    {
     "path": "analysis/gap-analysis.md",
     "role": "primary"
    },
    {
     "path": "analysis/clarifications.md",
     "role": "review"
    },
    {
     "path": "analysis/scope-clarifications.md",
     "role": "review"
    }
   ],
   "gate": null
  },
  {
   "id": "tdd-red",
   "name": "Failing test",
   "icon_hint": "verify",
   "status": "skipped",
   "started": null,
   "completed": "2026-12-06T11:11:00Z",
   "skip_reason": null,
   "summary": null,
   "decisions": [],
   "risks": [],
   "artifacts": [],
   "gate": null
  },
  {
   "id": "tdd-red-approval",
   "name": "Approve the failing test",
   "icon_hint": "verify",
   "status": "skipped",
   "started": null,
   "completed": "2026-12-06T11:11:00Z",
   "skip_reason": null,
   "summary": null,
   "decisions": [],
   "risks": [],
   "artifacts": [],
   "gate": null
  },
  {
   "id": "ui-mockups",
   "name": "UI mockups",
   "icon_hint": "spec",
   "status": "completed",
   "started": "2026-12-06T11:11:00Z",
   "completed": "2026-12-06T11:16:53Z",
   "skip_reason": null,
   "summary": "Open analysis/design-context/mockups/versions/v001/index.html. The main page gains a dashed '+ Okolice' chip after the cities and a '📅 Do kalendarza' button on every card; the loading screen shows Gdynia places first with a 'Wczytuję dalej…' bar naming the sources still loading; the card page shows every card state including Teatr Gdynia Główna with Bilety; the footer groups Gdynia places and listing/ticket sites, marks an empty source with '⚠ 0 wydarzeń' and locks the refresh button for a few minutes after use. Pictures of v001: 0 taken, 0 copied, 6 not pictured (6 no-browser-tool).",
   "headline": "v001 of the mockups — six screens: main page, loading after wake-up (each also on phone), event card and footer.",
   "decisions": [],
   "risks": [
    {
     "risk": "Pictures of v001: 0 taken, 0 copied, 6 not pictured (6 no-browser-tool).",
     "tag": "followup",
     "change": "Run /dev-flow-lite:mockup-studio --capture to take the pictures where a browser tool is available."
    },
    {
     "risk": "The pages were not looked at in a browser, so a layout slip at phone width could go unnoticed.",
     "tag": "open",
     "change": "Open the gallery and send the screens back with a note on anything that looks wrong."
    }
   ],
   "artifacts": [
    {
     "path": "analysis/design-context/mockups/versions/v001/index.html",
     "role": "primary"
    },
    {
     "path": "analysis/design-context/INDEX.md",
     "role": "review"
    },
    {
     "path": "analysis/design-context",
     "label": null,
     "html": null
    }
   ],
   "gate": null
  },
  {
   "id": "mockup-approval",
   "name": "Approve UI mockups",
   "icon_hint": "spec",
   "status": "completed",
   "started": null,
   "completed": "2026-12-06T11:31:47Z",
   "skip_reason": null,
   "summary": null,
   "decisions": [
    {
     "option": "continue-to-specification",
     "decision": "Continue to the specification",
     "by": "operator",
     "via": "terminal"
    }
   ],
   "risks": [],
   "artifacts": [],
   "gate": null
  },
  {
   "id": "specification",
   "name": "Specification and plan",
   "icon_hint": "spec",
   "status": "completed",
   "attempt": 2,
   "started": "2026-12-06T15:29:31Z",
   "completed": "2026-12-06T15:33:05Z",
   "skip_reason": null,
   "summary": "Changed after your note: a 'PL | EN' switch in the header translates every interface text (filters, buttons, footer, messages, dates) from one small dictionary file, Polish by default and saved in the browser; event titles and venues stay as the sources give them; no server change. It is folded into the page group (11), which now has 11 steps. Everything else is unchanged: 4 new Gdynia, 9 Gdańsk and 5 Sopot places, 5 ticket sites, Okolice, calendar button, ticket links for Teatr Gdynia Główna and GCK, empty-source warnings, a 5-minute refresh lock, Gdynia-first loading and Render setup. Groups: 1 test setup and server fixes; 2 aggregation core; 3 ticket links; 4 Gdynia places; 5 ticket sites; 6 Gdańsk theatres and music; 7 Gdańsk clubs and culture centres; 8 Sopot places; 9 source registration; 10 calendar file; 11 the page and PL | EN switch; 12 Render and README; 13 test review. Complexity high.",
   "headline": "20 requirements in 13 task groups over 5 waves, now with a simple PL | EN switch for the page's own texts.",
   "decisions": [
    {
     "decision": "Read JavaScript-rendered sites through internal JSON or JSON-LD, never a headless browser.",
     "by": "operator",
     "question_id": "tech-js-sources",
     "question": "What to do with pages that only show events after running JavaScript?",
     "answer": "Look for their internal JSON data, no browser",
     "recommended": "Look for their internal JSON data, no browser",
     "as_recommended": true,
     "via": "terminal"
    },
    {
     "decision": "Prepare the app for Render's free plan.",
     "by": "operator",
     "question_id": "tech-hosting-target",
     "question": "Which free host to prepare the app for?",
     "answer": "Render",
     "recommended": "Render",
     "as_recommended": true,
     "via": "terminal"
    },
    {
     "decision": "Add Gdańsk places as their own sources: Teatr Wybrzeże, Gdański Teatr Szekspirowski, Opera Bałtycka, Filharmonia Bałtycka, Teatr Miniatura, Klub Żak, Nadbałtyckie Centrum Kultury, B90, Stary Maneż.",
     "by": "operator",
     "question_id": "scope-gdansk-venues",
     "question": "Should Gdańsk places get their own sources, beyond trojmiasto.pl and ticket sites?",
     "answer": "Yes: the seven suggested plus B90 and Stary Maneż",
     "recommended": "Leave Gdańsk to trojmiasto.pl and ticket sites for now",
     "as_recommended": false,
     "via": "terminal"
    },
    {
     "decision": "Add Sopot places as their own sources: Teatr Atelier, Państwowa Galeria Sztuki, Opera Leśna, Muzeum Sopotu, Dworek Sierakowskich; Wybrzeże's Scena Kameralna counts as Sopot.",
     "by": "operator",
     "question_id": "scope-sopot-venues",
     "question": "Same for Sopot?",
     "answer": "Yes, the same for Sopot",
     "recommended": "Leave Sopot to trojmiasto.pl and ticket sites for now",
     "as_recommended": false,
     "via": "terminal"
    },
    {
     "decision": "Place readers declare their cities and are read only when one is chosen; every event is filtered by its own city plus Okolice.",
     "by": "run",
     "rationale": "Follows from the Okolice and Gdynia-first answers; keeps Gdynia-only visits as fast as today.",
     "question_id": "approach-city-scoped-readers"
    },
    {
     "decision": "Readers never edit aggregate.js; one small group registers all sources after the readers are built.",
     "by": "run",
     "rationale": "Lets the seven reader groups run in parallel without touching the same file.",
     "question_id": "plan-registration-order"
    },
    {
     "decision": "The calendar file waits for the aggregation core, and the whole page, language switch included, is one group.",
     "by": "run",
     "rationale": "Both calendar and core edit server.js; every page change, the switch included, edits public/app.js and index.html.",
     "question_id": "plan-shared-files"
    }
   ],
   "risks": [
    {
     "risk": "Some of the 23 new sites may be unreadable without a browser and will show '⚠ 0 wydarzeń' from the start.",
     "tag": "later",
     "change": "Each reader is probed live; an unreadable one ships empty and is listed as deferred in the README.",
     "step": "implementation",
     "step_title": "Implementation"
    },
    {
     "risk": "The same show on several ticket sites may still appear twice, or two different shows may be joined.",
     "tag": "later",
     "change": "Merge tests use real titles from saved pages.",
     "step": "verification",
     "step_title": "Verification"
    },
    {
     "risk": "With Okolice on, nearby towns may look thin, because trojmiasto.pl is not read for them; only ticket sites bring their events.",
     "tag": "open",
     "change": "Also read trojmiasto.pl for Rumia, Reda, Wejherowo, Pruszcz, Kosakowo and Żukowo when Okolice is on."
    },
    {
     "risk": "The 4-second first answer, 2-second polling and 90-second polling cap are the specification's own choices.",
     "tag": "open",
     "change": "Change the numbers if loading feels too slow or too chatty on the phone."
    },
    {
     "risk": "In English, event titles, venues and source names stay Polish, and an interface text the dictionary misses shows in Polish.",
     "tag": "tradeoff",
     "change": null
    },
    {
     "risk": "The PL | EN switch and the Gdańsk and Sopot footer groups are not drawn in the mockups; they reuse the existing chip and footer styles.",
     "tag": "tradeoff",
     "change": null
    },
    {
     "risk": "Many readers mean ongoing upkeep: a site redesign empties its source until the reader is fixed.",
     "tag": "tradeoff",
     "change": null
    }
   ],
   "artifacts": [
    {
     "path": "implementation/spec.md",
     "role": "primary",
     "html": "implementation/spec.html"
    },
    {
     "path": "implementation/implementation-plan.md",
     "role": "primary",
     "html": "implementation/implementation-plan.html"
    },
    {
     "path": "implementation/visual-coverage.md",
     "role": "review"
    },
    {
     "path": "analysis/requirements.md",
     "role": "review"
    },
    {
     "path": "analysis/technical-clarifications.md",
     "role": "review"
    }
   ],
   "gate": null
  },
  {
   "id": "planning-approval",
   "name": "Approve specification and plan",
   "icon_hint": "plan",
   "status": "completed",
   "attempt": 2,
   "started": null,
   "completed": "2026-12-06T15:33:55Z",
   "skip_reason": null,
   "summary": null,
   "decisions": [
    {
     "option": "revise-plan",
     "via": "terminal",
     "at": "2026-12-06T15:29:28Z",
     "attempt": 1,
     "reruns": "specification",
     "note": "chce tez zeby byla opcja zmiany jezyka na angielski (na froncie tylko). prosto to zrob.",
     "decision": "Revise the specification or plan",
     "by": "operator"
    },
    {
     "option": "continue-to-implementation",
     "decision": "Continue to the implementation",
     "by": "operator",
     "via": "terminal"
    }
   ],
   "risks": [],
   "artifacts": [],
   "gate": null
  },
  {
   "id": "planning-approval-publish",
   "name": "Approve specification and plan, and publish",
   "icon_hint": "plan",
   "status": "skipped",
   "started": null,
   "completed": "2026-12-06T15:33:56Z",
   "skip_reason": null,
   "summary": null,
   "decisions": [],
   "risks": [],
   "artifacts": [],
   "gate": null
  },
  {
   "id": "implementation",
   "name": "Implementation",
   "icon_hint": "code",
   "status": "completed",
   "started": "2026-12-06T15:33:56Z",
   "completed": "2026-12-06T16:19:52Z",
   "skip_reason": null,
   "summary": "Groups 1-13 done: test setup and server fixes, aggregation core, ticket links, 4 Gdynia, 9 Gdańsk and 5 Sopot places, 5 ticket sites, registration, calendar file, the page with PL | EN, Render and README, test review. Full suite run in the main session: 79 tests, 78 pass, 0 fail, 1 todo. Models: host default for all groups (dispatch-model failed to load).",
   "headline": "All 13 task groups landed; 78 of 79 tests pass, 1 marked as a known limitation, 0 fail.",
   "decisions": [],
   "risks": [
    {
     "risk": "The same show can appear twice when a ticket site adds the company name to the title (e.g. Między nami psami from GCK and Biletyna).",
     "tag": "followup",
     "change": "Improve titlesMatch to strip company names or compare shared words, then remove the todo in test/gaps.test.js."
    },
    {
     "risk": "The page has not been seen in a real browser against the running server.",
     "tag": "open",
     "change": "Run npm start and open http://localhost:3000."
    }
   ],
   "artifacts": [
    {
     "path": "implementation/work-log.md",
     "label": null,
     "html": null
    }
   ],
   "gate": null,
   "progress": {
    "groups_done": 13,
    "groups_total": 13,
    "current_wave": 5,
    "skipped": [],
    "reverted": [],
    "running_wave": null,
    "groups": [
     {
      "group": 1,
      "state": "done",
      "at": "2026-12-06T15:39:07Z"
     },
     {
      "group": 2,
      "state": "done",
      "at": "2026-12-06T15:45:12Z"
     },
     {
      "group": 3,
      "state": "done",
      "at": "2026-12-06T15:45:38Z"
     },
     {
      "group": 4,
      "state": "done",
      "at": "2026-12-06T15:50:12Z"
     },
     {
      "group": 5,
      "state": "done",
      "at": "2026-12-06T15:56:24Z"
     },
     {
      "group": 6,
      "state": "done",
      "at": "2026-12-06T15:46:15Z"
     },
     {
      "group": 7,
      "state": "done",
      "at": "2026-12-06T15:47:29Z"
     },
     {
      "group": 8,
      "state": "done",
      "at": "2026-12-06T15:50:20Z"
     },
     {
      "group": 9,
      "state": "done",
      "at": "2026-12-06T15:58:48Z"
     },
     {
      "group": 10,
      "state": "done",
      "at": "2026-12-06T15:58:59Z"
     },
     {
      "group": 11,
      "state": "done",
      "at": "2026-12-06T16:06:01Z"
     },
     {
      "group": 12,
      "state": "done",
      "at": "2026-12-06T16:01:14Z"
     },
     {
      "group": 13,
      "state": "done",
      "at": "2026-12-06"
     }
    ],
    "waves_total": 5,
    "waves": [
     {
      "wave": 1,
      "started": "2026-12-06T15:34:55Z",
      "groups": [
       1
      ]
     },
     {
      "wave": 2,
      "started": "2026-12-06T15:39:13Z",
      "groups": [
       2,
       3,
       4,
       5,
       6,
       7,
       8
      ]
     },
     {
      "wave": 3,
      "started": "2026-12-06T15:56:29Z",
      "groups": [
       9,
       10
      ]
     },
     {
      "wave": 4,
      "started": "2026-12-06T15:59:02Z",
      "groups": [
       11,
       12
      ]
     },
     {
      "wave": 5,
      "started": "2026-12-06T16:06:05Z",
      "groups": [
       13
      ]
     }
    ]
   },
   "delegation": "nested"
  },
  {
   "id": "tdd-green",
   "name": "Passing test",
   "icon_hint": "verify",
   "status": "skipped",
   "started": null,
   "completed": "2026-12-06T16:19:52Z",
   "skip_reason": null,
   "summary": null,
   "decisions": [],
   "risks": [],
   "artifacts": [],
   "gate": null
  },
  {
   "id": "verification",
   "name": "Verification",
   "icon_hint": "verify",
   "status": "completed",
   "started": "2026-12-06T16:19:52Z",
   "completed": "2026-12-06T16:20:01Z",
   "skip_reason": null,
   "summary": "The full suite ran in the main session: 79 tests, 78 pass, 0 fail, 1 todo for a known duplicate-title limitation. You asked to close the flow on the remaining budget, so the three code reviews (spec conformance, code risk, simplicity) and their fix loop were not run. No browser tool in this session.",
   "headline": "Tests pass (78 of 79, 0 fail); the code reviews were not run because the budget ran out.",
   "decisions": [
    {
     "decision": "Close verification on the test suite alone, without the code reviews, to finish on the remaining budget.",
     "by": "operator",
     "question_id": "verification-go-on",
     "question": "How to go on with almost no budget left?",
     "answer": "Go on and close the whole flow",
     "recommended": "Go on and close the whole flow",
     "as_recommended": true,
     "via": "terminal"
    }
   ],
   "risks": [
    {
     "risk": "No code review checked the change against the spec, for risks or for needless complexity.",
     "tag": "followup",
     "change": "Run a verification later, for example /code-review on the change."
    },
    {
     "risk": "The same show can still appear twice when a ticket site adds the company name to the title.",
     "tag": "followup",
     "change": "Improve titlesMatch and remove the todo in test/gaps.test.js."
    }
   ],
   "artifacts": [],
   "gate": null,
   "delegation": "nested"
  },
  {
   "id": "verification-approval",
   "name": "Approve verification",
   "icon_hint": "verify",
   "status": "completed",
   "started": null,
   "completed": "2026-12-06T16:20:21Z",
   "skip_reason": null,
   "summary": null,
   "decisions": [
    {
     "option": "continue-past-verification",
     "decision": "Continue without browser checks",
     "by": "operator",
     "via": "terminal"
    }
   ],
   "risks": [],
   "artifacts": [],
   "gate": null
  },
  {
   "id": "e2e-verification",
   "name": "Browser checks",
   "icon_hint": "verify",
   "status": "skipped",
   "started": null,
   "completed": "2026-12-06T16:20:21Z",
   "skip_reason": null,
   "summary": null,
   "decisions": [],
   "risks": [],
   "artifacts": [],
   "gate": null
  },
  {
   "id": "e2e-approval",
   "name": "Approve browser checks",
   "icon_hint": "verify",
   "status": "skipped",
   "started": null,
   "completed": "2026-12-06T16:20:21Z",
   "skip_reason": null,
   "summary": null,
   "decisions": [],
   "risks": [],
   "artifacts": [],
   "gate": null
  },
  {
   "id": "finalization",
   "name": "Finalization",
   "icon_hint": "done",
   "status": "completed",
   "started": "2026-12-06T16:20:22Z",
   "completed": "2026-12-06T16:20:37Z",
   "skip_reason": null,
   "summary": "All 13 task groups landed and 78 of 79 tests pass (1 known limitation). The code reviews, browser checks and the change explainer were skipped to finish on the remaining budget, at your request. The commit message is in commit-message.txt; the project is not a git repository yet.",
   "headline": "The app is extended and its tests pass; code reviews and a browser check are left for later.",
   "decisions": [
    {
     "decision": "Skip the change explainer and the standard-candidate consolidation to save budget.",
     "by": "operator",
     "via": "terminal"
    }
   ],
   "risks": [
    {
     "risk": "No code review checked the change.",
     "tag": "followup",
     "change": null
    },
    {
     "risk": "The page has not been seen in a real browser against the running server.",
     "tag": "open",
     "change": null
    },
    {
     "risk": "One standard candidate from the work log (browser scripts testable without the DOM) was not filed.",
     "tag": "open",
     "change": null
    }
   ],
   "artifacts": [],
   "absent": [
    {
     "artifact": "explainer",
     "path": "verification/change-explainer.html",
     "reason": "Skipped to finish on the remaining budget, at your request."
    }
   ],
   "gate": null
  }
 ],
 "verification": {
  "status": null,
  "suite_run": null,
  "issues": [],
  "fixes": [],
  "reverify_count": 0
 },
 "pages": [
  {
   "kind": "dashboard",
   "name": "Dashboard",
   "href": "dashboard.html",
   "written": true,
   "changing": false
  },
  {
   "kind": "document",
   "name": "Specification",
   "href": "implementation/spec.html",
   "phase": "specification",
   "written": true,
   "changing": false
  },
  {
   "kind": "document",
   "name": "Implementation plan",
   "href": "implementation/implementation-plan.html",
   "phase": "specification",
   "written": true,
   "changing": false
  },
  {
   "kind": "document",
   "name": "Verification report",
   "href": "verification/implementation-verification.html",
   "phase": "verification",
   "written": false,
   "changing": false
  },
  {
   "kind": "document",
   "name": "Browser check report",
   "href": "verification/e2e-verification-report.html",
   "phase": "e2e-verification",
   "written": false,
   "changing": false
  },
  {
   "kind": "document",
   "name": "Visual fidelity",
   "href": "verification/visual-fidelity.html",
   "phase": "e2e-verification",
   "written": false,
   "changing": false
  },
  {
   "kind": "mockups",
   "name": "UI mockups v001",
   "href": "analysis/design-context/mockups/index.html#v001",
   "phase": "ui-mockups",
   "written": true,
   "changing": false
  }
 ]
};
