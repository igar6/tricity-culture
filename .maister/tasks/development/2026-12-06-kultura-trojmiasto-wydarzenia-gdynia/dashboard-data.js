window.MAISTER_DATA = {
 "generated": "2026-12-06T10:34:46Z",
 "task": {
  "title": "Aplikacja webowa z wydarzeniami kulturalnymi w Trójmieście (głównie Gdynia)",
  "type": "development",
  "status": "stopped",
  "description": "zrob mi aplikacje webowa ktora bedzie brala info z roznych stron (teatry, centra kultury, wydarzenia, bilety) i bedzie mi dawala opcje kulturalne\n  na dany czas. trojmiasto. najchetniej gdynia.",
  "path": ".maister/tasks/development/2026-12-06-kultura-trojmiasto-wydarzenia-gdynia",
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
   "started": "2026-12-06T01:30:04Z",
   "completed": "2026-12-06T01:30:13Z",
   "skip_reason": null,
   "summary": "The task names no mockups, design links, architecture document or context pack, and the project has no documentation index yet. The run goes on from the task description and the code already in the folder.",
   "headline": "Nothing to import: no mockups, architecture or context pack were given.",
   "decisions": [],
   "risks": [],
   "artifacts": [],
   "absent": [
    {
     "artifact": "work_context",
     "path": "analysis/work-context",
     "reason": "No context pack was named."
    },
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
   "id": "codebase-analysis",
   "name": "Codebase analysis",
   "status": "completed",
   "started": "2026-12-06T01:30:13Z",
   "completed": "2026-12-06T10:21:17Z",
   "skip_reason": null,
   "summary": "The folder already holds a working app with no dependencies: it gathers events from trojmiasto.pl and four Gdynia venues (Teatr Muzyczny, Teatr Miejski, Teatr Gdynia Główna, GCK) and shows them filtered by day, time, city and category. Missing are more Gdynia venues, ticket coverage, sturdier scrapers, a few small server bugs, tests, and anything for running online. You chose ticket-site events, a hidden-by-default 'Okolice' toggle for nearby towns, and an online, phone-friendly app.",
   "headline": "A working Gdynia-first event app already exists; the work is more sources, tickets, reliability and going online.",
   "decisions": [
    {
     "decision": "Build on the existing app rather than starting over.",
     "by": "run",
     "rationale": "The folder already holds a working aggregator covering what the task asks (server.js, src/aggregate.js, public/app.js); starting over would change nothing the product does.",
     "question_id": "clarifications-base"
    },
    {
     "decision": "Tickets also mean pulling events from ticket-selling sites, not only ticket links.",
     "by": "operator",
     "question_id": "clarifications-tickets",
     "question": "What should 'bilety' mean in the app?",
     "answer": "Also events from ticket-selling sites",
     "recommended": "Ticket links on every event",
     "as_recommended": false,
     "via": "terminal"
    },
    {
     "decision": "Nearby towns are hidden unless an 'Okolice' toggle is on.",
     "by": "operator",
     "question_id": "clarifications-nearby-towns",
     "question": "Should events from towns next to Trójmiasto appear?",
     "answer": "Hide them unless 'Okolice' is on",
     "recommended": "Hide them unless 'Okolice' is on",
     "as_recommended": true,
     "via": "terminal"
    },
    {
     "decision": "The app runs online and works well on a phone.",
     "by": "operator",
     "question_id": "clarifications-hosting",
     "question": "Where should the app run?",
     "answer": "Online, also on the phone",
     "recommended": "On my computer",
     "as_recommended": false,
     "via": "terminal"
    }
   ],
   "risks": [
    {
     "risk": "Ticket-selling sites often block automated fetching, so some may return no events.",
     "tag": "later",
     "change": "The specification picks the sites and how the app behaves when one is blocked.",
     "step": "specification",
     "step_title": "Specification and plan"
    },
    {
     "risk": "The scrapers read page layouts directly, so a site redesign silently empties that source.",
     "tag": "later",
     "change": "Saved-page tests and a visible 'source empty' warning in the footer.",
     "step": "specification",
     "step_title": "Specification and plan"
    },
    {
     "risk": "Running online needs a hosting account and a disk for the cache that the hosting may wipe.",
     "tag": "later",
     "change": "The specification chooses the hosting target and how the cache survives restarts.",
     "step": "specification",
     "step_title": "Specification and plan"
    }
   ],
   "artifacts": [
    {
     "path": "analysis/codebase-analysis.md",
     "role": "primary"
    },
    {
     "path": "analysis/clarifications.md",
     "role": "review"
    }
   ],
   "gate": null
  },
  {
   "id": "gap-analysis",
   "name": "Analysis",
   "icon_hint": "analysis",
   "status": "completed",
   "started": "2026-12-06T10:21:17Z",
   "completed": "2026-12-06T10:33:41Z",
   "skip_reason": null,
   "summary": "The app already lets you pick a time, but lacks the new Gdynia places, ticket-site events, the Okolice switch, calendar export and online readiness; today every extra source is assumed to be in Gdynia, which ticket sites break. There is no reproducible defect, so no failing test is written first. Mockups are on because the change reshapes the page (Okolice switch, calendar button, source warnings) and no mockups were imported.",
   "headline": "The app needs four Gdynia places, five ticket sites, an Okolice switch and online hosting; ticket sites change city…",
   "decisions": [
    {
     "decision": "Add four Gdynia places: GCF cinema, Muzeum Miasta Gdyni, Muzeum Emigracji, Gdynia Arena.",
     "by": "operator",
     "question_id": "scope-venues",
     "question": "Which Gdynia places should the app add?",
     "answer": "The four Gdynia places",
     "recommended": "The four Gdynia places",
     "as_recommended": true,
     "via": "terminal"
    },
    {
     "decision": "Pull events from five ticket sites: Ebilet, Biletyna, Eventim, Kupbilecik and Alebilet.",
     "by": "operator",
     "question_id": "scope-ticket-sites",
     "question": "Which ticket-selling sites should the app read Trójmiasto events from?",
     "answer": "cztery plus alebilet.",
     "recommended": "Ebilet and Biletyna",
     "as_recommended": false,
     "via": "terminal"
    },
    {
     "decision": "Host the app on a free hosting plan.",
     "by": "operator",
     "question_id": "scope-hosting",
     "question": "Where should the app be hosted online?",
     "answer": "A free hosting plan",
     "recommended": "A small paid always-on server",
     "as_recommended": false,
     "via": "terminal"
    },
    {
     "decision": "Add an 'add to calendar' button on each event.",
     "by": "operator",
     "question_id": "scope-ics",
     "question": "Add an 'add to calendar' button on each event?",
     "answer": "Yes",
     "recommended": "Yes",
     "as_recommended": true,
     "via": "terminal"
    },
    {
     "decision": "Keep the refresh button but allow it at most once every few minutes.",
     "by": "operator",
     "question_id": "scope-refresh",
     "question": "Who may force a data refresh once the app is online?",
     "answer": "Keep the button, at most once every few minutes",
     "recommended": "Remove the button and refresh automatically every few hours",
     "as_recommended": false,
     "via": "terminal"
    },
    {
     "decision": "Add ticket links for Teatr Gdynia Główna and GCK where their sites give them.",
     "by": "operator",
     "question_id": "scope-ticket-links-existing",
     "question": "Add ticket links for Teatr Gdynia Główna and GCK?",
     "answer": "Yes, where their sites give them",
     "recommended": "Yes, where their sites give them",
     "as_recommended": true,
     "via": "terminal"
    },
    {
     "decision": "Show a warning next to a source that returns no events.",
     "by": "operator",
     "question_id": "scope-empty-source",
     "question": "Show a warning when a source returns no events?",
     "answer": "Yes",
     "recommended": "Yes",
     "as_recommended": true,
     "via": "terminal"
    },
    {
     "decision": "Keep a plain Node app with no framework and no added libraries.",
     "by": "run",
     "rationale": "package.json lists no dependencies and the earlier answer chose to build on the existing app.",
     "question_id": "architecture-base"
    },
    {
     "decision": "Each new place or ticket site is one reader file registered in the source list.",
     "by": "run",
     "rationale": "All five existing sources follow the meta/parse/fetchAll contract in src/sources and aggregate.js VENUE_SOURCES.",
     "question_id": "source-contract"
    },
    {
     "decision": "Choosing a time needs no new work.",
     "by": "run",
     "rationale": "public/index.html time chips and app.js rangeFor/timeOk already do it.",
     "question_id": "time-selection"
    },
    {
     "decision": "Ticket-site events carry their own city and obey the city choice and the Okolice switch.",
     "by": "run",
     "rationale": "Follows from the earlier answer clarifications-nearby-towns; aggregate.js currently drops non-Gdynia sources.",
     "question_id": "ticket-site-city-filter"
    },
    {
     "decision": "Nearby towns are hidden unless Okolice is on; off by default and saved in preferences.",
     "by": "run",
     "rationale": "Earlier answer clarifications-nearby-towns; trojmiasto.js:8 already detects these towns.",
     "question_id": "okolice-filter"
    },
    {
     "decision": "No phone redesign is needed.",
     "by": "run",
     "rationale": "index.html has a mobile viewport and style.css a max-width 640px layout.",
     "question_id": "phone-layout"
    },
    {
     "decision": "Fix the server's city check, binary static files, working-directory paths and all-or-nothing regional fetch.",
     "by": "run",
     "rationale": "Defects confirmed in server.js and trojmiasto.js fetchRange; fixing them changes nothing the user decides.",
     "question_id": "server-hardening"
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
     "change": "The specification sets the merge rules and how a blocked site degrades.",
     "step": "specification",
     "step_title": "Specification and plan"
    },
    {
     "risk": "Whether each ticket site and new Gdynia place can actually be read is still unchecked.",
     "tag": "later",
     "change": "Planning probes each site and drops or swaps one that cannot be read.",
     "step": "planning",
     "step_title": "Planning"
    },
    {
     "risk": "Polski Teatr Tańca gets no reader of its own; its Trójmiasto shows come only through listings and ticket sites.",
     "tag": "tradeoff",
     "change": null
    }
   ],
   "artifacts": [
    {
     "path": "analysis/gap-analysis.md",
     "role": "primary"
    },
    {
     "path": "analysis/scope-clarifications.md",
     "role": "review"
    },
    {
     "path": "analysis/clarifications.md",
     "label": null,
     "html": null
    }
   ],
   "gate": null
  },
  {
   "id": "gap-approval",
   "name": "Gap approval",
   "status": "pending",
   "started": null,
   "completed": null,
   "skip_reason": null,
   "summary": "Stopped at the gap approval: the plugin definition changed mid-run, and you chose to start a new run on the new definition carrying this run's analysis and answers.",
   "decisions": [
    {
     "decision": "Stop this run and start a new one on the updated definition, with this run's answers as context.",
     "by": "operator",
     "question_id": "gap-approval",
     "question": "The definition changed mid-run; how to go on?",
     "answer": "New run on the lite version, with my answers",
     "recommended": "New run on the lite version, with my answers",
     "as_recommended": true,
     "via": "terminal"
    }
   ],
   "risks": [],
   "artifacts": [],
   "gate": null
  },
  {
   "id": "tdd-red",
   "name": "Failing test",
   "icon_hint": "verify",
   "status": "pending",
   "started": null,
   "completed": null,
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
   "status": "pending",
   "started": null,
   "completed": null,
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
   "status": "pending",
   "started": null,
   "completed": null,
   "skip_reason": null,
   "summary": null,
   "decisions": [],
   "risks": [],
   "artifacts": [],
   "gate": null
  },
  {
   "id": "mockup-approval",
   "name": "Approve UI mockups",
   "icon_hint": "spec",
   "status": "pending",
   "started": null,
   "completed": null,
   "skip_reason": null,
   "summary": null,
   "decisions": [],
   "risks": [],
   "artifacts": [],
   "gate": null
  },
  {
   "id": "specification",
   "name": "Specification and plan",
   "icon_hint": "spec",
   "status": "pending",
   "started": null,
   "completed": null,
   "skip_reason": null,
   "summary": null,
   "decisions": [],
   "risks": [],
   "artifacts": [],
   "gate": null
  },
  {
   "id": "spec-audit",
   "name": "Spec audit",
   "status": "pending",
   "started": null,
   "completed": null,
   "skip_reason": null,
   "summary": null,
   "decisions": [],
   "risks": [],
   "artifacts": [],
   "gate": null
  },
  {
   "id": "specification-approval",
   "name": "Specification approval",
   "status": "pending",
   "started": null,
   "completed": null,
   "skip_reason": null,
   "summary": null,
   "decisions": [],
   "risks": [],
   "artifacts": [],
   "gate": null
  },
  {
   "id": "planning",
   "name": "Planning",
   "status": "pending",
   "started": null,
   "completed": null,
   "skip_reason": null,
   "summary": null,
   "decisions": [],
   "risks": [],
   "artifacts": [],
   "gate": null
  },
  {
   "id": "planning-approval",
   "name": "Approve specification and plan",
   "icon_hint": "plan",
   "status": "pending",
   "started": null,
   "completed": null,
   "skip_reason": null,
   "summary": null,
   "decisions": [],
   "risks": [],
   "artifacts": [],
   "gate": null
  },
  {
   "id": "planning-approval-publish",
   "name": "Approve specification and plan, and publish",
   "icon_hint": "plan",
   "status": "pending",
   "started": null,
   "completed": null,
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
   "status": "pending",
   "started": null,
   "completed": null,
   "skip_reason": null,
   "summary": null,
   "decisions": [],
   "risks": [],
   "artifacts": [],
   "gate": null,
   "delegation": "nested"
  },
  {
   "id": "implementation-approval",
   "name": "Implementation approval",
   "status": "pending",
   "started": null,
   "completed": null,
   "skip_reason": null,
   "summary": null,
   "decisions": [],
   "risks": [],
   "artifacts": [],
   "gate": null
  },
  {
   "id": "tdd-green",
   "name": "Passing test",
   "icon_hint": "verify",
   "status": "pending",
   "started": null,
   "completed": null,
   "skip_reason": null,
   "summary": null,
   "decisions": [],
   "risks": [],
   "artifacts": [],
   "gate": null
  },
  {
   "id": "verification-options",
   "name": "Verification options",
   "status": "pending",
   "started": null,
   "completed": null,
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
   "status": "pending",
   "started": null,
   "completed": null,
   "skip_reason": null,
   "summary": null,
   "decisions": [],
   "risks": [],
   "artifacts": [],
   "gate": null,
   "delegation": "nested"
  },
  {
   "id": "verification-approval",
   "name": "Approve verification",
   "icon_hint": "verify",
   "status": "pending",
   "started": null,
   "completed": null,
   "skip_reason": null,
   "summary": null,
   "decisions": [],
   "risks": [],
   "artifacts": [],
   "gate": null
  },
  {
   "id": "e2e-verification",
   "name": "Browser checks",
   "icon_hint": "verify",
   "status": "pending",
   "started": null,
   "completed": null,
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
   "status": "pending",
   "started": null,
   "completed": null,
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
   "status": "pending",
   "started": null,
   "completed": null,
   "skip_reason": null,
   "summary": null,
   "decisions": [],
   "risks": [],
   "artifacts": [],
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
   "written": false,
   "changing": false
  },
  {
   "kind": "document",
   "name": "Implementation plan",
   "href": "implementation/implementation-plan.html",
   "phase": "specification",
   "written": false,
   "changing": true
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
  }
 ]
};
