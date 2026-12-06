# Kultura Trójmiasto

Aplikacja webowa, która zbiera wydarzenia kulturalne z wielu stron i pokazuje,
co można robić w wybranym czasie, przede wszystkim w Gdyni, a także w Gdańsku, Sopocie i okolicach.

## Uruchomienie

```
npm start
```

Potem otwórz http://localhost:3000. Wymaga Node 20+ i nie ma zależności, więc `npm install` nie jest potrzebne.
Port można zmienić zmienną środowiskową `PORT`.

Przy starcie serwer od razu pobiera najbliższy tydzień dla Gdyni, żeby pierwsze wejście było szybkie.
Dane są trzymane w cache (`data/cache.json`) przez 3 godziny.

## Testy

```
npm test
```

Uruchamia `node --test` na plikach `test/*.test.js`: parsery na zapisanych stronach (`test/fixtures/`),
filtr regionu, łączenie duplikatów, plik kalendarza i serwer. Testy nie łączą się z internetem.

## Hosting na Render (publicznie)

Repozytorium zawiera `render.yaml` z jedną darmową usługą web (Node 20, start `node server.js`,
health check na `/`). Port podaje Render w zmiennej `PORT`, a serwer go używa.

1. Wrzuć projekt do repozytorium na GitHubie (lub GitLabie).
2. Na https://dashboard.render.com wybierz **New → Blueprint** i wskaż repozytorium. Render odczyta `render.yaml`.
3. Zatwierdź utworzenie usługi `kultura-trojmiasto` na planie **Free**. Po zbudowaniu strona jest pod adresem `https://<nazwa>.onrender.com`.
4. Każdy kolejny push na główną gałąź wdraża nową wersję automatycznie.

Na co uważać na darmowym planie:

- **Usypianie.** Po około 15 minutach bez ruchu usługa zasypia. Pierwsze wejście po przerwie budzi ją
  (to trwa do około minuty), a potem dane są pobierane od nowa. Strona pokazuje wtedy to, co już przyszło,
  i dociąga resztę (patrz „Wczytywanie stopniowe”).
- **Dysk jest czyszczony przy każdym restarcie i wdrożeniu**, więc `data/cache.json` znika. To nie szkodzi –
  cache po prostu buduje się ponownie przy pierwszych zapytaniach.

## Co umie strona

- **Gdzie: Gdynia, Gdańsk, Sopot i „+ Okolice”.** Okolice to Rumia, Reda, Wejherowo, Pruszcz Gdański,
  Kosakowo i Żukowo; domyślnie są wyłączone, a wydarzenia z nich mają znaczek „okolice”.
  Strony miejsc z danego miasta są czytane tylko wtedy, gdy to miasto jest wybrane.
- **📅 Do kalendarza.** Przycisk na karcie pobiera plik `.ics` (`/api/ics`), który można dodać do kalendarza
  w telefonie lub komputerze. Odwołane wydarzenia go nie mają.
- **Bilety.** Link do biletów pochodzi z tego źródła, które go ma (teatr, serwis biletowy albo trojmiasto.pl).
- **Wczytywanie stopniowe.** Pierwsza odpowiedź czeka najwyżej 4 sekundy na miejsca z Gdyni; jeśli część
  źródeł jeszcze się wczytuje, strona pokazuje pasek „Wczytuję dalej…”, liczby „(na razie)” i dopytuje serwer,
  aż dane będą kompletne.
- **Odświeżanie.** Przycisk „Odśwież dane ze stron” w stopce wymusza ponowne pobranie, ale najwyżej raz na
  5 minut (dla wszystkich odwiedzających razem). W międzyczasie przycisk pokazuje, za ile minut można znowu.
- **Stan źródeł.** Stopka grupuje źródła („Miejsca w Gdyni”, „Miejsca w Gdańsku”, „Miejsca w Sopocie”,
  „Serwisy”) i oznacza je: ✓, „⚠ 0 wydarzeń” (strona odpowiedziała, ale nic nie znaleziono) albo „✗ błąd”.
- **PL | EN.** Przełącznik w nagłówku zmienia język interfejsu (domyślnie polski, wybór jest zapamiętywany
  razem z miastami i kategoriami). Tytuły, miejsca i opisy wydarzeń zostają w języku źródła.

## Źródła

Wszystkie 28 źródeł działa (`npm run check`, 6 grudnia 2026). Żadne nie jest odłożone na później.

### Miejsca w Gdyni (8)

| Źródło | Uwagi |
|---|---|
| [Teatr Muzyczny](https://muzyczny.org/pl/repertuar) | pełny repertuar na kilka miesięcy, sceny, bilety |
| [Teatr Miejski im. Gombrowicza](https://miejskigdynia.pl/repertuar/) | repertuar, sceny, bilety |
| [Teatr Gdynia Główna](https://www.teatrgdyniaglowna.pl/repertuar/) | oznacza pokazy szkolne; „Bilety” prowadzi na stronę [biletów teatru](https://www.teatrgdyniaglowna.pl/bilety/) |
| [Gdyńskie Centrum Kultury](https://www.gck.gdynia.pl/kalendarium/) | Konsulat Kultury i inne sceny GCK; linki do biletów (tixsel) ze stron wydarzeń |
| [Gdyńskie Centrum Filmowe](https://gcf.org.pl/kino-studyjne/repertuar/) | repertuar kina studyjnego |
| [Muzeum Miasta Gdyni](https://muzeumgdynia.pl/wystawa/) | wystawy i wydarzenia |
| [Muzeum Emigracji](https://polska1.pl/wydarzenia/) | wydarzenia (strona polska1.pl) |
| [Polsat Plus Arena Gdynia](https://polsatplusarena.gdynia.pl/kalendarz-wydarzen/) | dawniej Gdynia Arena: koncerty i sport |

### Miejsca w Gdańsku (9)

| Źródło | Uwagi |
|---|---|
| [Teatr Wybrzeże](https://teatrwybrzeze.pl/repertuar) | także Scena Kameralna w Sopocie (liczona jako Sopot) |
| [Gdański Teatr Szekspirowski](https://teatrszekspirowski.pl/kalendarium/) | |
| [Opera Bałtycka](https://operabaltycka.pl/repertuar) | |
| [Polska Filharmonia Bałtycka](https://filharmonia.gda.pl/repertuar) | |
| [Teatr Miniatura](https://teatrminiatura.pl/repertuar/) | teatr lalek |
| [Klub Żak](https://klubzak.com.pl/pl/kalendarz) | koncerty, kino, spotkania |
| [Nadbałtyckie Centrum Kultury](https://www.nck.org.pl/pl/kalendarium) | |
| [B90](https://www.b90.pl/music_event/) | koncerty |
| [Stary Maneż](https://starymanez.pl/wydarzenia) | koncerty, stand-up |

### Miejsca w Sopocie (5)

| Źródło | Uwagi |
|---|---|
| [Teatr Atelier](https://teatratelier.pl/) | sezonowy (lipiec–sierpień); czyta stronę repertuaru bieżącego roku, więc poza sezonem nie daje wydarzeń |
| [Państwowa Galeria Sztuki](https://pgs.pl/wydarzenia/) | |
| [Opera Leśna](https://operalesna.pl/wydarzenia/) | sezonowa (głównie lato) |
| [Muzeum Sopotu](https://muzeumsopotu.pl/kalendarium-wydarzen/) | |
| [Dworek Sierakowskich](https://tps-dworek.pl/) | przez stronę Towarzystwa Przyjaciół Sopotu |

### Serwisy (6)

| Źródło | Uwagi |
|---|---|
| [trojmiasto.pl/imprezy](https://www.trojmiasto.pl/imprezy/) | cały region z okolicami: kluby, galerie, muzea, kina, koncerty, ceny, linki do biletów (JSON-LD) |
| [eBilet](https://www.ebilet.pl/) | serwis biletowy |
| [Biletyna](https://biletyna.pl/) | serwis biletowy |
| [Eventim](https://www.eventim.pl/) | serwis biletowy |
| [KupBilecik](https://www.kupbilecik.pl/) | serwis biletowy |
| [Alebilet](https://www.alebilet.pl/) | odsprzedaż biletów |

Te same wydarzenia z różnych źródeł są łączone w jedną kartę: ta sama data, godzina, miasto i podobny tytuł.
Karta zawiera wtedy linki do wszystkich źródeł, a cena lub link do biletów są uzupełniane z tego źródła, które je ma
(pierwszeństwo ma strona miejsca, potem serwis biletowy, potem trojmiasto.pl).

Dlaczego trojmiasto.pl jest pobierane po kategoriach: lista całego dnia jest ucinana do około 100 pozycji,
a lista „dzień + miasto” do 20 pozycji bez paginacji. Komplet daje dopiero rozbicie na kategorie.

## Gdy coś przestanie działać

Strony zmieniają układ, więc parsery mogą się psuć. Sprawdzisz to poleceniem:

```
npm run check
```

Polecenie przechodzi po wszystkich zarejestrowanych źródłach i wypisuje liczbę wydarzeń z każdego.
Przy „PUSTO” albo „BŁĄD” trzeba poprawić odpowiedni plik w `src/sources/`. W aplikacji stan źródeł widać też w stopce.

## Struktura

- `server.js` – serwer HTTP: `/api/events?from=&to=&cities=gdynia,sopot,gdansk&okolice=1`, `/api/ics` i pliki z `public/`
- `src/aggregate.js` – rejestr źródeł, pobieranie, cache, limit odświeżania, łączenie duplikatów
- `src/region.js` – miasta Trójmiasta i okolic
- `src/ics.js` – plik kalendarza `.ics`
- `src/sources/*.js` – po jednym parserze na stronę
- `public/` – interfejs: filtry czasu, pory dnia, miasta, kategorii, wyszukiwarka i przełącznik języka
- `render.yaml` – ustawienia hostingu na Render

## Pomysły na dalej

- Teatr Atelier: znaleźć stronę z repertuarem na bieżący sezon zamiast strony z rokiem w adresie
  i oznaczać w `npm run check` źródła, które mają tylko wydarzenia z przeszłości.
- Polski Teatr Tańca i inne mniejsze miejsca (galerie, kluby, biblioteki) mają własne kalendarze.
- Okolice: dodać strony domów kultury w Rumi, Redzie i Wejherowie.
- Trwałe przechowywanie cache poza dyskiem Render (np. darmowa baza), żeby restart nie zaczynał od zera.
