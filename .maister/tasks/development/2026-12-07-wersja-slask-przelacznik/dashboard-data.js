window.MAISTER_DATA = {
 "generated": "2026-12-07T19:57:50Z",
 "task": {
  "title": "Wersja Śląsk: przełącznik regionu",
  "type": "development",
  "status": "completed",
  "description": "zrob tak zeby byla tez wersja dla Aglomeracji Slaskiej - przelacznik ktory zrobi tak, ze wtedy zmienia sie Kultura Trojmiasto na Kultura Slask, kolor niebieski na zolty, i zrob wyszukiwanie w glownych miastach (katowice tychy itd.).",
  "path": ".maister/tasks/development/2026-12-07-wersja-slask-przelacznik",
  "current_activity": null
 },
 "characteristics": {
  "has_reproducible_defect": false,
  "modifies_existing_code": true,
  "creates_new_entities": true,
  "involves_data_operations": false,
  "ui_heavy": true
 },
 "phases": [
  {
   "id": "intake",
   "name": "Intake",
   "icon_hint": "analysis",
   "status": "completed",
   "started": "2026-12-07T18:56:19Z",
   "completed": "2026-12-07T18:56:28Z",
   "skip_reason": null,
   "summary": "Opis zadania nie wskazuje makiet ani linków do narzędzi projektowych. Projekt nie ma indeksu dokumentacji (.maister/docs/INDEX.md), więc nie zapisano ścieżek dokumentacji.",
   "headline": "Zadanie przyjęte; brak makiet, kontekstu i dokumentu architektury do zaimportowania.",
   "decisions": [],
   "risks": [],
   "artifacts": [],
   "absent": [
    {
     "artifact": "work_context",
     "path": "analysis/work-context",
     "reason": "Nie podano pakietu kontekstu."
    },
    {
     "artifact": "design_index",
     "path": "analysis/design-context/INDEX.md",
     "reason": "Nie zaimportowano żadnej makiety ani linku projektowego."
    },
    {
     "artifact": "architecture_context",
     "path": "analysis/architecture-context",
     "reason": "Nie podano dokumentu architektury."
    }
   ],
   "gate": null
  },
  {
   "id": "gap-analysis",
   "name": "Analysis",
   "icon_hint": "analysis",
   "status": "completed",
   "started": "2026-12-07T18:56:29Z",
   "completed": "2026-12-07T19:01:24Z",
   "skip_reason": null,
   "summary": "Region jest dziś jedną stałą (Trójmiasto) wpisaną w serwer, czytniki serwisów biletowych, stronę i teksty; trzeba z niej zrobić rejestr regionów, dodać śląskie źródła (serwisy biletowe po mieście, 4–6 dużych miejsc, śląski serwis z wydarzeniami), przełącznik w nagłówku, motyw żółty i filtr miasta w wyszukiwarce. Brak odtwarzalnego błędu, więc bez testu pisanego przed poprawką; zmiana mocno dotyczy interfejsu, a w zadaniu nie było makiet, więc makiety są potrzebne. Testy zakładające jeden region (region, trojmiasto, registration, client) trzeba będzie dostosować.",
   "headline": "Region Śląsk zmieści się w obecnym serwerze; brakuje rejestru regionów, śląskich źródeł i motywu żółtego",
   "decisions": [
    {
     "decision": "Przełącznik działa w przeglądarce; nie trzeba osobnej kompilacji danych",
     "by": "run",
     "rationale": "Serwer zbiera wydarzenia na bieżąco przy każdym zapytaniu (server.js, src/aggregate.js); brak gotowych plików danych",
     "question_id": "toggle-client-side"
    },
    {
     "decision": "Każdy nowy napis dostaje tekst polski i angielski",
     "by": "run",
     "rationale": "public/i18n.js trzyma PL i EN dla każdego tekstu",
     "question_id": "bilingual-strings"
    },
    {
     "decision": "Wyszukiwanie: zbieranie wydarzeń ze śląskich miast plus filtr miasta w wyszukiwarce",
     "by": "operator",
     "question_id": "wyszukiwanie-meaning",
     "question": "Co znaczy „wyszukiwanie w głównych miastach”?",
     "answer": "Dodatkowo filtr miasta w wyszukiwarce",
     "recommended": "Zbieranie wydarzeń z tych miast",
     "as_recommended": false,
     "via": "terminal"
    },
    {
     "decision": "Źródła Śląska: serwisy biletowe + 4–6 dużych miejsc + śląski serwis z wydarzeniami",
     "by": "operator",
     "question_id": "scope-silesia-sources",
     "question": "Skąd brać wydarzenia na Śląsku?",
     "answer": "Jak wyżej + śląski serwis z wydarzeniami",
     "recommended": "Na start tylko serwisy biletowe",
     "as_recommended": false,
     "via": "terminal"
    },
    {
     "decision": "Przyciski: Katowice, Gliwice, Zabrze, Bytom, Chorzów, Sosnowiec, Tychy; reszta pod „+ Okolice”; start: Katowice",
     "by": "operator",
     "question_id": "silesia-cities",
     "question": "Które śląskie miasta dostać jako przyciski i które ma być wybrane na start?",
     "answer": "7 głównych + Okolice, start: Katowice",
     "recommended": "7 głównych + Okolice, start: Katowice",
     "as_recommended": true,
     "via": "terminal"
    },
    {
     "decision": "Jasny żółty akcent z ciemnym napisem na pasku w trybie Śląsk",
     "by": "operator",
     "question_id": "yellow-contrast",
     "question": "Jak ma wyglądać żółty w trybie Śląsk?",
     "answer": "Jasny żółty + ciemny napis",
     "recommended": "Jasny żółty + ciemny napis",
     "as_recommended": true,
     "via": "terminal"
    },
    {
     "decision": "Region pamiętany tylko w przeglądarce, bez regionu w adresie",
     "by": "operator",
     "question_id": "region-persistence",
     "question": "Jak zapamiętywać wybrany region?",
     "answer": "Tylko w przeglądarce",
     "recommended": "W przeglądarce + osobny link",
     "as_recommended": false,
     "via": "terminal"
    },
    {
     "decision": "Oba regiony z jednego serwera, z parametrem regionu",
     "by": "operator",
     "question_id": "one-server",
     "question": "Obsługiwać oba regiony z tego samego serwera czy postawić drugą kopię?",
     "answer": "Ten sam serwer, parametr regionu",
     "recommended": "Ten sam serwer, parametr regionu",
     "as_recommended": true,
     "via": "terminal"
    }
   ],
   "risks": [
    {
     "risk": "Śląskie strony miejsc i serwis z wydarzeniami nie były jeszcze otwierane; któraś może nie dać się czytać.",
     "tag": "later",
     "change": "specyfikacja sprawdza strony i ustala ostateczną listę miejsc i serwisu",
     "step": "specification",
     "step_title": "Specification and plan"
    },
    {
     "risk": "Pamięć podręczna miejsc i pierwsze ładowanie (najpierw Gdynia) nie uwzględniają regionu, więc Śląsk mógłby dostać dane Trójmiasta.",
     "tag": "later",
     "change": "klucze pamięci i rozgrzewanie serwera z regionem",
     "step": "specification",
     "step_title": "Specification and plan"
    },
    {
     "risk": "Darmowy hosting (Render) może nie wytrzymać podwojonej liczby zapytań do źródeł przy zimnym starcie.",
     "tag": "followup",
     "change": "obserwować czasy ładowania po wdrożeniu"
    }
   ],
   "artifacts": [
    {
     "path": "analysis/gap-analysis.md",
     "label": null,
     "html": null
    },
    {
     "path": "analysis/clarifications.md",
     "label": null,
     "html": null
    },
    {
     "path": "analysis/scope-clarifications.md",
     "label": null,
     "html": null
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
   "completed": "2026-12-07T19:01:24Z",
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
   "completed": "2026-12-07T19:01:24Z",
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
   "started": "2026-12-07T19:01:24Z",
   "completed": "2026-12-07T19:03:41Z",
   "skip_reason": null,
   "summary": "Pictures of v001: 0 taken, 0 copied, 3 not pictured (3 no-browser-tool). Narysowano stronę główną w trybie Śląsk (marka „Kultura Śląsk”, jasny żółty pasek z ciemnym napisem, przełącznik Trójmiasto | Śląsk nad PL | EN, przyciski Katowice, Gliwice, Zabrze, Bytom, Chorzów, Sosnowiec, Tychy + Okolice, lista miasta obok wyszukiwarki, śląskie miejsca i serwisy w stopce), tę samą stronę w trybie Trójmiasto z przełącznikiem oraz wersję na telefon. Wszystkie trzy wychodzą z obecnej strony głównej i zachowują jej układ.",
   "headline": "v001 makiet: 3 ekrany (Śląsk, Trójmiasto, Śląsk na telefonie); analysis/design-context/mockups/versions/v001/index.html",
   "decisions": [],
   "risks": [
    {
     "risk": "Dochodzi nowy kolor tekstu (ciemny żółty #7a5a00) dla linków i tagów w trybie Śląsk, bo jasny żółty jest nieczytelny na białym tle.",
     "tag": "open",
     "change": "linki i tagi w trybie Śląsk w kolorze ciemnego tekstu zamiast ciemnego żółtego"
    },
    {
     "risk": "Lista miasta przy wyszukiwarce jest osobnym polem obok wyszukiwania; mogłaby też być przyciskami.",
     "tag": "open",
     "change": "filtr miasta jako przyciski pod polem wyszukiwania zamiast listy rozwijanej"
    },
    {
     "risk": "Pictures of v001: 0 taken, 0 copied, 3 not pictured (3 no-browser-tool).",
     "tag": "followup",
     "change": "zrobić zdjęcia ekranów przez /dev-flow-lite:mockup-studio --capture"
    }
   ],
   "artifacts": [
    {
     "path": "analysis/design-context/mockups/versions/v001/index.html",
     "role": "primary"
    },
    {
     "path": "analysis/design-context/INDEX.md",
     "role": "evidence"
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
   "completed": "2026-12-07T19:04:15Z",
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
   "started": "2026-12-07T19:04:15Z",
   "completed": "2026-12-07T19:14:54Z",
   "skip_reason": null,
   "summary": "Specyfikacja „Wersja Śląsk z przełącznikiem regionu i nowym wyborem dat” obejmuje przełącznik Trójmiasto | Śląsk, żółty motyw, siedem śląskich miast z Okolicami, śląskie źródła (serwisy biletowe po mieście oraz NOSPR, Teatr Śląski, Spodek, Opera Śląska, Teatr Rozrywki i ultramaryna.pl, wszystkie sprawdzone jako czytelne), filtr miasta przy wyszukiwarce i nowy kalendarz zakresu dat. Plan: 1) rejestr regionów i serwer (fala 1); 2) kalendarz zakresu dat i kolejność godzin w „Pora” (fala 1, równolegle); 3) śląskie źródła (fala 2); 4) przełącznik, motyw, filtr miasta i przegląd testów (fala 3). Złożoność średnio-wysoka; limit 4 grup to wartość domyślna (brak ustawienia w uruchomieniu i w .maister/config.yml).",
   "headline": "Specyfikacja: 16 wymagań (region Śląsk, śląskie źródła, filtr miasta, nowy wybór dat); plan: 4 grupy w 3 falach",
   "decisions": [
    {
     "decision": "Rejestr regionów + jeden agregator na region w tym samym serwerze, region w kluczach pamięci i parametrem /api/events",
     "by": "run",
     "rationale": "Wynika z odpowiedzi „ten sam serwer, parametr regionu” i z budowy src/aggregate.js (jeden SOURCE_GROUPS, klucze venue:${id})",
     "question_id": "architecture-approach"
    },
    {
     "decision": "Grupa 2 (daty) idzie równolegle z grupą 1, bo nie dzielą plików; grupa 4 na końcu, bo dzieli pliki strony z grupą 2 i potrzebuje regionu z grupy 1",
     "by": "run",
     "rationale": "Zależności plików w planie (index.html, app.js, i18n.js, style.css)",
     "question_id": "plan-ordering"
    },
    {
     "decision": "Filtr miasta zawęża wyniki wśród zaznaczonych miast; nic nie jest dopobierane",
     "by": "operator",
     "question_id": "user-story-filtr-miasta",
     "question": "Jak ma działać lista miasta obok wyszukiwarki?",
     "answer": "Zawęża wśród zaznaczonych miast",
     "recommended": "Zawęża wśród zaznaczonych miast",
     "as_recommended": true,
     "via": "terminal"
    },
    {
     "decision": "Każdy region pamięta swoje miasta i Okolice; Kiedy, Pora, kategorie i przełączniki są wspólne",
     "by": "operator",
     "question_id": "user-story-filtry-przy-zmianie-regionu",
     "question": "Co się dzieje z filtrami przy przełączaniu Trójmiasto ↔ Śląsk?",
     "answer": "Miasta osobno, reszta wspólna",
     "recommended": "Miasta osobno, reszta wspólna",
     "as_recommended": true,
     "via": "terminal"
    },
    {
     "decision": "Po angielsku: „Kultura Silesia” i „Kultura Tricity”, przełącznik „Tricity | Silesia”",
     "by": "operator",
     "question_id": "nazwa-en",
     "question": "Jak ma się nazywać wersja śląska po angielsku?",
     "answer": "Kultura Silesia. Ale wtedy tez Kultura Tricity.",
     "recommended": "„Kultura Śląsk” bez zmian",
     "as_recommended": false,
     "via": "terminal"
    },
    {
     "decision": "Zakres rozszerzony: nowocześniejszy wybór dat, bez możliwości końca przed początkiem",
     "by": "operator",
     "question_id": "user-story-wybor-dat",
     "question": "(prośba w trakcie) poprawić wybieranie dat",
     "answer": "i troche popraw wybieranie dat.. bo jest takie kiepskie to od do (mozna do miec przed od, w ogole malo ux friendly ten wybor dat. zrob to nowoczesniej)",
     "recommended": "",
     "as_recommended": false,
     "via": "terminal"
    }
   ],
   "risks": [
    {
     "risk": "Wybór dat nie ma zatwierdzonej makiety; zobaczysz go pierwszy raz na gotowej stronie.",
     "tag": "open",
     "change": "narysować makietę kalendarza przed budową",
     "option": "revise-plan",
     "note": "Najpierw makieta kalendarza zakresu dat"
    },
    {
     "risk": "Godziny w „Pora”: gdy koniec jest przed początkiem, godziny zamieniają się miejscami.",
     "tag": "open",
     "change": "zamiast zamiany wyczyścić godzinę końca albo zablokować wcześniejsze godziny"
    },
    {
     "risk": "Spodek nie podaje godziny na liście; godzina będzie czytana ze strony każdego wydarzenia (najwyżej 25 na odczyt).",
     "tag": "open",
     "change": "wydarzenia Spodka jako trwające cały dzień albo bez Spodka"
    },
    {
     "risk": "Filtr miasta przy wyszukiwarce nie jest zapamiętywany i wraca do „Wszystkie wybrane miasta” po odświeżeniu i zmianie regionu.",
     "tag": "open",
     "change": "zapamiętywać filtr miasta w ustawieniach regionu"
    },
    {
     "risk": "ultramaryna.pl buduje stronę skryptem; czytamy jej publiczne API, a nazwy pól dat i miasta trzeba jeszcze ustalić z próbki.",
     "tag": "later",
     "change": "grupa 3 ustala pola z zapisanej próbki; bez nich ultramaryna wypada ze źródeł",
     "step": "implementation",
     "step_title": "Implementation"
    },
    {
     "risk": "Biletyna: identyfikator Chorzowa nie został pobrany (błąd połączenia).",
     "tag": "later",
     "change": "grupa 3 odczytuje go ze strony biletyna.pl/Chorzow",
     "step": "implementation",
     "step_title": "Implementation"
    },
    {
     "risk": "Rozgrzewanie serwera obejmie oba regiony (najpierw Trójmiasto), co wydłuża start na darmowym hostingu.",
     "tag": "tradeoff",
     "change": null
    },
    {
     "risk": "Trzy grupy zmieniają po kolei te same pliki strony, więc grupa 4 musi czekać na grupy 1–3.",
     "tag": "tradeoff",
     "change": null
    }
   ],
   "artifacts": [
    {
     "path": "implementation/spec.md",
     "html": "implementation/spec.html",
     "role": "primary"
    },
    {
     "path": "implementation/implementation-plan.md",
     "html": "implementation/implementation-plan.html",
     "role": "primary"
    },
    {
     "path": "analysis/requirements.md",
     "role": "review"
    },
    {
     "path": "implementation/visual-coverage.md",
     "role": "evidence"
    }
   ],
   "absent": [
    {
     "artifact": "technical_clarifications",
     "path": "analysis/technical-clarifications.md",
     "reason": "Jedna oczywista architektura; jedyny wybór techniczny (jeden serwer) rozstrzygnięty w analizie."
    }
   ],
   "gate": null
  },
  {
   "id": "planning-approval",
   "name": "Approve specification and plan",
   "icon_hint": "plan",
   "status": "completed",
   "started": null,
   "completed": "2026-12-07T19:16:34Z",
   "skip_reason": null,
   "summary": null,
   "decisions": [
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
   "completed": "2026-12-07T19:16:34Z",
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
   "started": "2026-12-07T19:16:34Z",
   "completed": "2026-12-07T19:45:08Z",
   "skip_reason": null,
   "summary": "Gotowe grupy: 1) rejestr regionów i serwer z regionem w kluczach pamięci; 2) kalendarz zakresu dat (public/dates.js) i kolejność godzin w „Pora”; 3) śląskie źródła: NOSPR, Teatr Śląski, Spodek, Opera Śląska, Teatr Rozrywki i ultramaryna.pl, z zapisanymi próbkami; 4) przełącznik regionu, żółty motyw, filtr miasta, nazwy PL/EN, linki serwisów zależne od regionu i poprawka test/gaps.test.js. Zmienione pliki: server.js, src/region.js, src/aggregate.js, pięć czytników serwisów biletowych, scripts/check-sources.js, public/index.html, app.js, i18n.js, style.css, a do tego nowe dates.js, sześć czytników i ich testy. Modele: deep 1, standard 3, bez eskalacji. Cały zestaw testów: 123 ze 124 przechodzi, 0 błędów.",
   "headline": "Wszystkie 4 grupy gotowe; 123 ze 124 testów przechodzi, 1 to wcześniejszy test oznaczony jako do zrobienia",
   "decisions": [
    {
     "decision": "Grupa 4 dostaje też test/gaps.test.js i dopisuje do niego dates.js",
     "by": "operator",
     "question_id": "implementation-group-2",
     "question": "2 testy w test/gaps.test.js nie ładują nowego dates.js. Co robimy?",
     "answer": "Add test/gaps.test.js to Group 4's files",
     "chosen": [
      "fix"
     ],
     "recommended": "Add test/gaps.test.js to Group 4's files",
     "as_recommended": true,
     "via": "terminal"
    },
    {
     "decision": "Grupa 4 daje pięciu serwisom biletowym linki zależne od regionu (Śląsk np. strona Katowic)",
     "by": "operator",
     "question_id": "implementation-group-1",
     "question": "Linki pięciu serwisów biletowych prowadzą do Gdyni. Co robimy?",
     "answer": "Let Group 4 make the links follow the region",
     "chosen": [
      "fix"
     ],
     "recommended": "Let Group 4 make the links follow the region",
     "as_recommended": true,
     "via": "terminal"
    }
   ],
   "risks": [],
   "artifacts": [
    {
     "path": "implementation/work-log.md",
     "role": "log"
    },
    {
     "path": "implementation/test-suite-results.md",
     "role": "evidence"
    }
   ],
   "gate": null,
   "progress": {
    "groups_done": 4,
    "groups_total": 4,
    "current_wave": 3,
    "skipped": [],
    "reverted": [],
    "running_wave": null,
    "groups": [
     {
      "group": 1,
      "state": "done",
      "at": "2026-12-07T19:23:34Z"
     },
     {
      "group": 2,
      "state": "done",
      "at": "2026-12-07T19:20:13Z"
     },
     {
      "group": 3,
      "state": "done",
      "at": "2026-12-07T19:30:15Z"
     },
     {
      "group": 4,
      "state": "done",
      "at": "2026-12-07T19:42:58Z"
     }
    ],
    "waves_total": 3,
    "waves": [
     {
      "wave": 1,
      "started": "2026-12-07T19:17:08Z",
      "groups": [
       1,
       2
      ]
     },
     {
      "wave": 2,
      "started": "2026-12-07T19:23:39Z",
      "groups": [
       3
      ]
     },
     {
      "wave": 3,
      "started": "2026-12-07T19:39:00Z",
      "groups": [
       4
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
   "completed": "2026-12-07T19:45:08Z",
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
   "started": "2026-12-07T19:45:08Z",
   "completed": "2026-12-07T19:52:04Z",
   "skip_reason": null,
   "summary": "Znaleziono 6 uwag: 1 ostrzeżenie (Spodek brał złą godzinę ze strony wydarzenia, np. godzinę sprzedaży biletów), poprawione i pokryte testem, oraz 5 uwag informacyjnych, które zostają. Testy: 124 ze 125 przechodzi, 1 to wcześniejszy test oznaczony jako do zrobienia; sprawdzenie źródeł na żywo w 1. cyklu dało 23 źródła Trójmiasta i 11 Śląska działające. Poprawka Spodka nie została ponownie przejrzana, bo ponowny przegląd przerwano.",
   "headline": "Weryfikacja przechodzi z uwagami: 1 ostrzeżenie poprawione (godzina Spodka), 5 drobnych uwag zostaje",
   "decisions": [],
   "risks": [
    {
     "risk": "Linki i tagi w trybie Śląsk mają ciemny żółto-brązowy kolor #7a5a00, którego nikt jeszcze nie zatwierdził.",
     "tag": "open",
     "change": "linki i tagi w trybie Śląsk w kolorze ciemnego tekstu zamiast żółto-brązowego",
     "option": "fix-findings",
     "note": "Linki i tagi w trybie Śląsk w kolorze ciemnego tekstu zamiast żółto-brązowego"
    },
    {
     "risk": "Poprawka godziny Spodka nie została ponownie przejrzana, a sprawdzenie źródeł na żywo nie było powtórzone po poprawce.",
     "tag": "open",
     "change": "powtórzyć przegląd ryzyk i sprawdzenie źródeł na żywo",
     "option": "fix-findings",
     "note": "Powtórz przegląd poprawki Spodka i sprawdzenie źródeł na żywo"
    },
    {
     "risk": "Strona trzyma własną kopię listy regionów (public/app.js), więc zmiana miast wymaga edycji w dwóch miejscach.",
     "tag": "followup",
     "change": "pobierać listę regionów z serwera"
    },
    {
     "risk": "Sprawdzenie regionu w odpowiedzi powtarza zabezpieczenie numerem zapytania (public/app.js:244).",
     "tag": "followup",
     "change": "usunąć zdublowane sprawdzenie"
    },
    {
     "risk": "Obsługa kliknięcia przełącznika regionu nie ma własnego testu.",
     "tag": "followup",
     "change": "dodać test przełączenia regionu"
    },
    {
     "risk": "Stare wpisy pamięci podręcznej bez regionu w kluczu nie są nigdy usuwane (do restartu serwera).",
     "tag": "followup",
     "change": "czyścić stare klucze przy starcie"
    }
   ],
   "fixes": [
    {
     "finding": "Spodek: godzina wydarzenia brana ze złego miejsca strony (sprzedaż biletów, transmisja)",
     "change": "godzina czytana tylko z bloku organizatora, pusta gdy niepewna; dodany test"
    }
   ],
   "artifacts": [
    {
     "path": "verification/implementation-verification.md",
     "role": "primary",
     "html": "verification/implementation-verification.html"
    }
   ],
   "gate": null,
   "delegation": "nested"
  },
  {
   "id": "verification-approval",
   "name": "Approve verification",
   "icon_hint": "verify",
   "status": "completed",
   "started": null,
   "completed": "2026-12-07T19:53:20Z",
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
   "completed": "2026-12-07T19:53:20Z",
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
   "completed": "2026-12-07T19:53:20Z",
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
   "started": "2026-12-07T19:53:21Z",
   "completed": "2026-12-07T19:57:50Z",
   "skip_reason": null,
   "summary": "Zbudowano przełącznik Trójmiasto | Śląsk z żółtym motywem, śląskie miasta i źródła, filtr miasta przy wyszukiwarce oraz kalendarz zakresu dat, w 4 grupach prac; weryfikacja zaliczona z uwagami (0 krytycznych, 0 ostrzeżeń otwartych, 5 drobnych uwag), poziom ryzyka z analizy: średni. Pominięto test przed poprawką (brak odtwarzalnego błędu) i sprawdzenie w przeglądarce (wybrałaś przejście bez niego; w sesji nie ma przeglądarki). Refreshed the grounding pack (digest `44bd6848`): `public/style.css, public/index.html, public/i18n.js, public/app.js, src/aggregate.js` changed. Na prośbę kod został wypchnięty bezpośrednio na main jako commit 670a220; projekt nie ma roadmapy do odhaczenia.",
   "headline": "Wersja Śląsk z przełącznikiem regionu i nowy wybór dat gotowe i wypchnięte na main (670a220)",
   "decisions": [
    {
     "decision": "Kod wypchnięty bezpośrednio na main (commit 670a220), a odświeżony pakiet wyglądu i dokumenty zadania w osobnym commicie",
     "by": "operator",
     "question_id": "push-to-main",
     "question": "(prośba w trakcie) wypushuj w międzyczasie do maina",
     "answer": "wypushuj w miedzyczasie do maina",
     "recommended": "",
     "as_recommended": false,
     "via": "terminal"
    }
   ],
   "risks": [
    {
     "risk": "Zmiana trafiła na main bez pull requesta i bez sprawdzenia w przeglądarce; jeśli strona wdraża się automatycznie z main, wersja Śląsk jest już na produkcji.",
     "tag": "followup",
     "change": "otworzyć stronę po wdrożeniu i sprawdzić przełącznik, kalendarz i śląskie wydarzenia"
    },
    {
     "risk": "Kolor linków i tagów #7a5a00 w trybie Śląsk nadal czeka na Twoją akceptację.",
     "tag": "followup",
     "change": "zmienić na ciemny tekst, jeśli kolor się nie podoba"
    }
   ],
   "artifacts": [
    {
     "path": "verification/change-explainer.html",
     "role": "primary",
     "label": "Podsumowanie zmian"
    },
    {
     "path": "commit-message.txt",
     "role": "evidence"
    },
    {
     "path": "standard-candidates.json",
     "role": "log"
    }
   ],
   "gate": null
  }
 ],
 "verification": {
  "status": "passed_with_issues",
  "suite_run": "not_run",
  "issues": [],
  "fixes": [
   {
    "finding": 1,
    "change": "Spodek pageTime reads the hour only from the organiser block, skips ticket-sale/broadcast hours, null when unsure; test added"
   }
  ],
  "reverify_count": 1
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
   "written": true,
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
   "kind": "explainer",
   "name": "Explainer",
   "href": "verification/change-explainer.html",
   "phase": "finalization",
   "written": true,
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
