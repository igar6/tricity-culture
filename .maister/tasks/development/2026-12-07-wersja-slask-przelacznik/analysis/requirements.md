# Requirements: Wersja Śląsk – przełącznik regionu (+ wybór dat)

## TL;DR
- A header switch turns the site into "Kultura Śląsk": yellow colours, Silesian cities, Silesian sources; Trójmiasto stays the default and works as today.
- A city list beside the search box narrows results to one of the chosen cities; each region keeps its own chosen cities.
- Added during this run: picking a date range becomes a modern calendar where the end can never come before the start.

## Key Decisions
- Region switch works in the browser and is remembered there only, with no region in the address — your answers in the analysis.
- In English the brands are "Kultura Tricity" and "Kultura Silesia" — your answer (not the suggested one).
- The city list narrows among the cities already chosen; nothing extra is fetched — your answer.
- Each region keeps its own cities and "Okolice"; time, categories and toggles are shared — your answer.
- Silesian sources: five venues and ultramaryna.pl were opened and can be read — checked in this step.

## Open Questions / Risks
- The date picker has no approved mockup; you will see it first in the built page → draw a mockup of the picker before building it.
- Chorzów's Biletyna page could not be reached during the check → its id is looked up the same way during building.

## Initial description
"zrob tak zeby byla tez wersja dla Aglomeracji Slaskiej - przelacznik ktory zrobi tak, ze wtedy zmienia sie Kultura Trojmiasto na Kultura Slask, kolor niebieski na zolty, i zrob wyszukiwanie w glownych miastach (katowice tychy itd.)."

Added in this run by the person (scope expansion): "i troche popraw wybieranie dat.. bo jest takie kiepskie to od do (mozna do miec przed od, w ogole malo ux friendly ten wybor dat. zrob to nowoczesniej)".

## User stories

### user-story-przelacznik-regionu (confirmed by the person)
- Actor: any visitor.
- Entry point: the header, switch "Trójmiasto | Śląsk" (EN "Tricity | Silesia") beside PL | EN.
- Action: clicks "Śląsk".
- State change: the region is stored in the browser (localStorage) only; nothing on the server, nothing in the address. First visit: Trójmiasto.
- Visible afterwards: brand "Kultura Śląsk" (EN "Kultura Silesia"), bright yellow bar with dark text, chips Katowice … Tychy + "+ Okolice", Silesian events and Silesian sources in the footer.
- Settled by: the analysis answers (silesia-cities, yellow-contrast, region-persistence, one-server).

### user-story-filtr-miasta (confirmed by the person)
- Actor: a visitor searching.
- Entry point: a list beside the search box.
- Action: picks one city (or "Okolice") instead of the default "Wszystkie wybrane miasta".
- State change: none stored; nothing extra is fetched.
- Visible afterwards: only events of that city among the loaded ones; the list offers only the cities chosen under "Gdzie" (plus Okolice when on).
- Settled by: question "Jak ma działać lista miasta obok wyszukiwarki?" — "Zawęża wśród zaznaczonych miast".

### user-story-filtry-przy-zmianie-regionu (confirmed by the person)
- Actor: a visitor switching regions.
- Entry point: the region switch.
- Action: switches Trójmiasto ↔ Śląsk and back.
- State change: each region remembers its own chosen cities and "Okolice" in the browser; Silesia starts with Katowice.
- Visible afterwards: the region's own chips as left last time; Kiedy, Pora, categories and the toggles unchanged.
- Settled by: question "Co się dzieje z filtrami przy przełączaniu?" — "Miasta osobno, reszta wspólna".

### user-story-wybor-dat (confirmed by the person; the concrete design below is drafted, not confirmed)
- Actor: a visitor planning ahead.
- Entry point: the "Zakres…" chip in the "Kiedy" row.
- Action: picks a start and an end day in a calendar.
- State change: none stored beyond the current page; the range is used for the next request.
- Visible afterwards: the chip reads the range (e.g. "6–12 grudnia"); events of that range load. The end can never come before the start.
- Settled by: the person's added request (intent confirmed); design drafted in this step.

## Questions and answers
| Id | Question | Answer | Recommended | As recommended |
|---|---|---|---|---|
| wyszukiwanie-meaning | Co znaczy „wyszukiwanie w głównych miastach”? | Zbieranie wydarzeń z miast + filtr miasta w wyszukiwarce | Zbieranie wydarzeń | no |
| scope-silesia-sources | Źródła Śląska | Serwisy biletowe + 4–6 miejsc + śląski serwis | Serwisy biletowe | no |
| silesia-cities | Przyciski miast | Katowice, Gliwice, Zabrze, Bytom, Chorzów, Sosnowiec, Tychy; reszta pod Okolice; start Katowice | same | yes |
| yellow-contrast | Żółty i napis | Jasny żółty z ciemnym napisem | same | yes |
| region-persistence | Pamięć regionu | Tylko w przeglądarce | Przeglądarka + adres | no |
| one-server | Jeden serwer czy dwa | Jeden, z parametrem regionu | same | yes |
| user-story-filtr-miasta | Lista miasta przy wyszukiwarce | Zawęża wśród zaznaczonych miast | same | yes |
| user-story-filtry-przy-zmianie-regionu | Filtry przy zmianie regionu | Miasta osobno, reszta wspólna | same | yes |
| nazwa-en | Nazwa po angielsku | "Kultura Silesia. Ale wtedy tez Kultura Tricity." | other | no |

## Similar features
- PL | EN switch in the header (button pair, `on` class, saved in `kultura-prefs`) — pattern for the region switch.
- City chips and "+ Okolice" — pattern for Silesian chips.
- Venue readers with recorded fixtures (e.g. Teatr Muzyczny, Opera Bałtycka) — pattern for Silesian venues.

## Functional requirements
1. Region switch Trójmiasto | Śląsk beside PL | EN; remembered in localStorage; Trójmiasto on first visit; no region in the address.
2. Brands: PL "Kultura Trójmiasto" / "Kultura Śląsk"; EN "Kultura Tricity" / "Kultura Silesia"; switch labels PL "Trójmiasto | Śląsk", EN "Tricity | Silesia".
3. Yellow theme in Silesia: bright yellow accent, dark header text, darker yellow text for links and tags.
4. Silesian chips Katowice, Gliwice, Zabrze, Bytom, Chorzów, Sosnowiec, Tychy; "+ Okolice" = Ruda Śląska, Dąbrowa Górnicza, Siemianowice Śląskie, Mysłowice, Piekary Śląskie, Świętochłowice, Jaworzno, Mikołów; Katowice chosen first.
5. Each region remembers its own cities and Okolice; everything else is shared.
6. The events request carries the region; unknown region means Trójmiasto; cities are checked against the region's cities.
7. The five ticket sites read Silesian towns in Silesia mode.
8. Silesian venues: NOSPR, Teatr Śląski, Spodek, Opera Śląska, Teatr Rozrywki.
9. Silesian listing site: ultramaryna.pl.
10. Stored data and server warm-up are kept apart per region, so Silesia never shows Trójmiasto data.
11. City list beside the search box narrows to one chosen city or Okolice.
12. Search finds Silesian events by title, venue and city.
13. Trójmiasto behaves as today (apart from the EN brand "Kultura Tricity").
14. Every new label has Polish and English text.
15. Date range picker: calendar, two clicks, end never before start, past days disabled, quick presets, range shown on the chip, works on phone and keyboard, both regions.
16. "Pora" from/to: the end time can never be before the start time.

## Reuse
- `src/region.js` (city spelling, Okolice), `src/aggregate.js` (registry, cache, merge), ticket readers in `src/sources/`, `src/util.js` (`fetchText`, `inferYear`, `MONTHS_GEN`, `stripTags`), PL | EN switch markup and CSS, `I18N.t`, `test/helpers/readers.js`.

## Scope boundaries
- In: everything above, both regions, PL and EN.
- Out: region in the address, a second deployment, more Silesian venues than the five, Filharmonia Śląska and other theatres, a time picker redesign beyond the end-before-start rule.
- Scope expanded: yes — the person added the date selection improvement in this run.

## Technical considerations
- Node 20 ESM, no dependencies, vanilla front end, `node --test`.
- Free hosting: about twice the source requests; warm-up runs regions one after another.
- Server caps a range at 31 days; the picker keeps the same cap.

## Source check (done in this step, 2026-12-07)
- NOSPR `nospr.org.pl/pl/kalendarz`: readable static HTML (day rows with date, hour, title, category, hall).
- Teatr Śląski `teatrslaski.art.pl/repertuar`: readable (day "5.09", month in `data-date`, hour, title, stage, ticket link).
- Spodek `spodekkatowice.pl/pl/wydarzenia/61/`: readable list (Polish date, title, price "od"); no hour on the list.
- Opera Śląska `opera-slaska.pl/repertuar`: readable (date "05 grudnia 2026", hour, place "Bytom, …").
- Teatr Rozrywki `teatr-rozrywki.pl/repertuar.html?date=YYYY-MM`: readable (date and hour spans, stage, link).
- ultramaryna.pl: page is script-built, but its public GraphQL (`admin.ultramaryna.pl/graphql`, GET) answers `events` with title and link.
- Biletyna ids: Katowice 14, Gliwice 8, Zabrze 47, Bytom 89, Sosnowiec 79, Tychy 41, Ruda Śląska 259, Dąbrowa Górnicza 5, Siemianowice Śląskie 278, Mysłowice 67, Piekary Śląskie 437, Świętochłowice 263, Jaworzno 75, Mikołów 407; Chorzów not reached (look up at `biletyna.pl/Chorzow`, `data-ajax_params` → `ct`).
- KupBilecik ids: Katowice 61, Gliwice 65, Zabrze 21, Bytom 79, Chorzów 62, Sosnowiec 58, Tychy 140, Ruda Śląska 46, Dąbrowa Górnicza 119, Siemianowice Śląskie 296, Mysłowice 226, Piekary Śląskie 504, Świętochłowice 209, Jaworzno 312; Mikołów has none.

## Stated assumptions
- Spodek's hour is read from each event's own page, a limited number per read — stated assumption.
- The city list beside search is not remembered; it resets on reload and on region switch — stated assumption.
- Server warm-up runs Trójmiasto first, then Silesia — stated assumption.
- Date picker design (calendar popover, presets "14 dni", "Następny weekend", "Do końca miesiąca", a second click before the start begins the range again from that day, 31-day cap) — drafted, not confirmed.
- "Pora": an end time before the start swaps the two — drafted, not confirmed.
- Trójmiasto's English brand changes to "Kultura Tricity" — confirmed by the person.
