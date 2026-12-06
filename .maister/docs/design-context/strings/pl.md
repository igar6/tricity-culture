# Strings — pl (the only locale)

The project has no i18n catalogue: every string is Polish, written inline in `public/index.html`
and `public/app.js`. Excerpted here verbatim.

## Page and header (index.html)

- `<title>`: Kultura Trójmiasto – co dziś w Gdyni?
- h1: Kultura **Trójmiasto** (second word lighter)
- subtitle: Teatry, koncerty, wystawy i wydarzenia z kilku źródeł naraz. Najpierw Gdynia.

## Filters (index.html; row labels are rendered uppercase)

- Kiedy: Teraz · Dziś · Jutro · Weekend · 7 dni · Zakres… (Zakres shows two date inputs "–" between them)
- Pora: Cały dzień · Rano (do 12) · Popołudnie (12–17) · Wieczór (od 17) · then "od [time] do [time]"
- Gdzie: Gdynia · Sopot · Gdańsk
- Co (categories, built in app.js, each with a count, only those with events or selected):
  Teatr · Koncerty · Wystawy · Kino · Dla dzieci · Spotkania · Warsztaty · Rozrywka i taniec ·
  Okolicznościowe · Festiwale · Kulinaria · Targi · Sport · Inne
- search placeholder: Szukaj: tytuł, miejsce…
- toggles: dla dzieci · tylko z biletem online · ukryj pokazy szkolne (checked by default)

## Defaults

Kiedy = Dziś, Pora = Cały dzień, Gdzie = Gdynia (saved in localStorage `kultura-prefs`), no category, "ukryj pokazy szkolne" on.

## Summary line and states (app.js)

- loading: Pobieram wydarzenia ze stron teatrów, centrów kultury i trojmiasto.pl… (pierwszy raz może to potrwać kilkanaście sekund)
- error: Nie udało się pobrać danych: {message}
- loaded: {n} wydarzeń o konkretnej godzinie + {m} trwających · {span}
  - span: one day → "niedziela, 6 grudnia"; range → "6 grudnia – 12 grudnia"
- ongoing fold summary: Trwające w tym czasie: wystawy, iluminacje, jarmarki… ({m})
- day heading: "Dziś, niedziela, 6 grudnia" / "Jutro, poniedziałek, 7 grudnia" / "wtorek, 8 grudnia", then small "{n} wydarzenie" (1) or "{n} wydarzeń"
- empty: Nic nie pasuje do filtrów. Spróbuj poszerzyć porę dnia, dodać miasto albo wyczyścić kategorie.

## Event card (app.js card())

- time "—" when none; end time: "do {HH:MM}"
- meta: "{venue} · {stage} · {city}" + " · do {6 grudnia}" for multi-day + " · {note}"
- price: "wstęp wolny" (0) / "od {price} zł"
- tags: {category label} · dla dzieci · rezerwacja grupowa · odwołane · "{source name} ↗" per source link
- ticket button: Bilety

## Footer (index.html, app.js)

- "Źródła: " + per source "{name} ✓" or "{name} ✗ błąd" (error text in the tooltip), joined by " · "
- source names: Teatr Miejski Gdynia · Teatr Muzyczny Gdynia · Teatr Gdynia Główna · Gdyńskie Centrum Kultury / Konsulat Kultury · trojmiasto.pl
- button: Odśwież dane ze stron
