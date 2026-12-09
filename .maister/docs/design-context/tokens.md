# Tokens — Kultura Trójmiasto

Harvested from `public/style.css` (the only stylesheet; plain CSS custom properties, no framework, no
theme package in `package.json`). Values are written as they resolve. The page has two colour themes,
switched by `html[data-region]`: **Trójmiasto** (default, sea blue) and **Śląsk** (yellow). There is no
dark theme.

## Colour

| Token | Trójmiasto (default, `:root`) | Śląsk (`html[data-region="slask"]`) | Use |
|---|---|---|---|
| `--bg` | `#f6f4ef` | same | page background, sticky filter bar, sticky day headings |
| `--card` | `#fff` | same | cards, chips, inputs, popovers |
| `--ink` | `#1d2433` | same | body text, titles; on Śląsk also the text on the yellow bar and on lit chips |
| `--muted` | `#667085` | same | labels, meta lines, prices, hints, footer |
| `--line` | `#e4e1d8` | same | every 1px border, separators |
| `--accent` | `#0b6e8a` ("morski – Gdynia") | `#f5c400` | header bar, lit chips (`.on`), links, focus outlines, range ends |
| `--accent-soft` | `#e3f1f5` | `#fdf5cc` | tag background, picker in-range days, partial bar, hour-list hover, focus halo |
| `--accent-ink` | `= --accent` → `#0b6e8a` | `#7a5a00` | accent text on light ground (links, tags, `.cal`, partial bar, hovered title, active hour column head, lit region button text) |
| `--warm` | `#c2551b` | same | "Bilety" button background, warm tag text, footer warning |
| `--controls-h` | runtime: height of `.controls` in px (set by `app.js`), fallback `0` | same | `top` of sticky `.day` headings |

Fixed colours (not tokens):

| Value | Where |
|---|---|
| `#fff` | header text (Trójmiasto), text on lit chips (Trójmiasto), `.buy` text (both themes) |
| `rgba(255,255,255,.55)` | header button borders (Trójmiasto); `#fff` on hover |
| `rgba(29,36,51,.45)` | header button borders (Śląsk) |
| `#f0eee8` | `.tag.src` (source link tag) background |
| `#fdeee4` | `.tag.kid` background (with `--warm` text) — used for "dla dzieci", "okolice", "rezerwacja grupowa", "odwołane" |
| `#2f7d32` | footer `.ok` |
| `#b42318` | footer `.err` ("✗ błąd") |
| `rgba(29,36,51,.18)` | popover shadow colour |
| `rgba(29,36,51,.35)` | phone sheet backdrop (`.pk-backdrop`) |

Śląsk overrides beyond the tokens: header text `--ink`; header buttons `--ink` text, lit button
background `--ink` with `--accent` (yellow) text; lit chips and lit hour buttons keep `--ink` text on
yellow; `.title` stays `--ink`, `.tag.src` stays `--muted`, `.buy` stays `#fff` on `--warm`.

## Type

- Family: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` (set on `:root`; all controls use
  `font: inherit`). No web fonts.
- Base size: browser default (16px). Sizes in use:

| Size | Where |
|---|---|
| `1.7rem`, letter-spacing `-.01em` | `h1` "Kultura **Trójmiasto**" (the region word in `span`, weight 400, opacity .8) |
| `1.05rem` | `.day` headings; `.time` (weight 700, tabular numerals) |
| `1rem` | search input; hour list buttons on phones |
| `.95rem` | city select |
| `.9rem` | chips, hour buttons, `.tog` checkboxes, picker day cells, hour list |
| `.88rem` | `.meta`, `.price`, `.partial`, `.pk-close` (weight 600) |
| `.85rem` | `.buy`, `.cal` |
| `.84rem` | small chips (`.chips.small`, categories), picker presets, region buttons |
| `.82rem` | footer |
| `.78rem` | `.label` (uppercase, letter-spacing .06em), lang buttons, picker and hour hints |
| `.75rem` | `.time small` (end time) |
| `.74rem` | `.tag` |
| `.72rem` | picker weekday heads, hour-column heads (uppercase, weight 600) |

- `font-variant-numeric: tabular-nums` on times and hour buttons.
- Weights: 700 time, 600 title / `summary` / footer group names, 400 elsewhere.

## Spacing, radii, shadows

- Content width: `.wrap { max-width: 980px; margin: 0 auto; padding: 0 16px }`.
- Header padding `22px 0 18px`; filter bar padding `10px 0`, rows `4px 0`, row gap `8px 12px`; chip gap `6px`.
- Label column: `.label` width `52px`; popovers sit at `left: 64px` under their row.
- Card: padding `12px 14px`, grid `64px 1fr auto`, gap `12px`; list gap `8px`.
- `--radius: 12px` — cards, ongoing fold, empty box, popovers.
- `8px` — inputs, `.buy`, `.cal`, partial bar, picker day cells, hour list items, search box.
- `999px` — chips, hour buttons, picker nav and presets, close button, tags.
- Shadow (popovers): `0 8px 24px rgba(29,36,51,.18)`. Open hour button: `box-shadow: 0 0 0 2px var(--accent-soft)`.
- Focus: `outline: 2px solid var(--accent); outline-offset: 1px`; search input focus `outline: 2px solid var(--accent-soft)` with `--accent` border.

## Component recipes (by class)

- **Chip** (`.chips button`, `.ghost`): `--card` ground, 1px `--line` border, radius 999px, `6px 12px`,
  `.9rem`; hover border `--accent`; lit `.on`: `--accent` ground and border, `#fff` text (Śląsk: `--ink`).
  Category chips (`.chips.small`) `4px 10px`, `.84rem`, with a count `<span class="n">` at opacity .6, `.8em`.
  "+ Okolice" chip (`.okolice`): dashed border, `--muted` text; lit: solid, `#fff`.
  `.sep`: 1px `--line` vertical rule between city chips and "+ Okolice".
- **Hour button** (`.hours button`): chip shape with tabular numerals; prefix `<span class="k">od</span>` in
  `--muted`; empty value shows `—:—`; lit when set; `aria-expanded="true"` adds the soft halo.
- **Header switch** (`.top .region`, `.top .lang`): transparent buttons with white 55% border; lit is
  `#fff` ground, accent text. Region above language, right-aligned. Language: `PL | EN` with a 60% bar.
- **Search** (`.search`): full-width input, `10px 12px 10px 40px`, radius 8px, 18px magnifier icon
  (stroke 1.75) at `left: 12px` in `--muted`, turns `--accent` on focus. Beside it the city `<select class="city-filter">` (max 45% width).
- **Event card** (`li.ev`): `--card`, 1px `--line`, radius 12px; columns time | body | side.
  Time `.time` bold with optional `<small>do 21:00</small>`; `.title` link weight 600 `--ink` (hover accent);
  `.meta` `venue · stage · city · do <date> · note` in `--muted`; `.tags`: category `.tag` (accent-soft /
  accent), warm tags `.tag.kid`, source links `.tag.src` "Name ↗". Side column right-aligned: `.price`
  ("od 60 zł" / "wstęp wolny"), `.buy` ("Bilety", `--warm` ground, white, radius 8px), `.cal`
  ("📅 Do kalendarza", card ground, accent text, `--line` border). Cancelled card: opacity .5, title struck through, no `.cal`.
- **Ongoing fold** (`details.ongoing`): card-like box, `summary` weight 600; inside, cards lose their border
  and time column and are separated by a top rule.
- **Day heading** (`h2.day`): sticky, `--bg` ground, `1.05rem`, with `<small>` count in `--muted`.
- **Summary line** (`.summary`): `--muted`; while loading, a 12px spinning ring in `--accent` before it.
- **Partial bar** (`.partial`): `--accent-soft` ground, accent text, radius 8px, spinner ring, pending names in `--muted`.
- **Empty state** (`.empty`): 30px padding, centred `--muted` text, card ground, 1px dashed `--line`, radius 12px; with search, a `.ghost` button "Wyczyść wyszukiwanie".
- **Popover** (`.picker`, `.hp`): 300px wide, 12px padding, card ground, `--line` border, radius 12px, popover shadow.
  Picker: header month name (capitalised) between round 32px nav buttons `‹` `›`; 7-column grid, weekday heads;
  day cells 34px high, radius 8px; `.out` muted .6; `.today` bold with inset `--line` ring; `.in` accent-soft
  square; `.start`/`.end` accent with white text; disabled opacity .3; presets as small chips; muted hint;
  full-width round "Zamknij" button (weight 600). Hour picker: two columns "Od" / "Do" (heads uppercase,
  active head `--accent-ink`), scrolling lists 232px high, first item "dowolnie" muted, selected item accent with white text.
- **Footer** (`.foot`): `.82rem` `--muted`; one line per source group `<b>Miejsca w Gdyni:</b> name ✓ · …`;
  status marks `✓` (plain), `.warn` "⚠ 0 wydarzeń", `.err` "✗ błąd", `…` while pending; right side a `.ghost`
  "Odśwież dane ze stron" with a small note under it ("Dane z 00:12"); disabled ghost at opacity .55.
- **Toggles** (`.tog`): checkbox with `.9rem` `--muted` label.

## Responsive

One breakpoint: **`max-width: 640px`** (phone). Above it the layout is the 980px centred column.

Under 640px:
- Header stacks: title block, then the region and language switches side by side in a row.
- Filter bar is no longer sticky (`position: static`); day headings stick at `top: 0`.
- `.label` takes the full row width, so each label sits above its chips.
- Search row wraps; the city select goes full width under the search box.
- Event card becomes two columns (`52px 1fr`); the side column (price, Bilety, calendar) moves under the body as a left-aligned row.
- Refresh box aligns left.
- Date and hour pickers become **bottom sheets**: fixed to the bottom, full width, top corners rounded
  12px, padding `16px 16px 20px`, over a dimmed backdrop `rgba(29,36,51,.35)` that closes them on tap; day
  cells 40px high; the hour sheet has a 40×4px grab handle, 300px lists and larger list items.

There is no navigation menu or sidebar: the product is a single page.

## Shell

The shell (`shell.html`) is taken from `public/index.html`: header bar, sticky filter bar, main column, footer. Not heuristic.
