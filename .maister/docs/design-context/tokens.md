# Design tokens — Kultura Trójmiasto / Śląsk

Harvested from `public/style.css` (the only stylesheet; plain CSS custom properties, no framework,
no component library). Values are resolved. The page has two region themes switched by
`html[data-region]`: **Trójmiasto** (default, sea blue) and **Śląsk** (yellow). UI copy is Polish by
default with an English switch (`strings/pl.json`, `strings/en.json`).

## Colours

| Token | Trójmiasto (default) | Śląsk (`html[data-region="slask"]`) | Use |
|---|---|---|---|
| `--bg` | `#f6f4ef` | same | page background, sticky filter bar, sticky day headings |
| `--card` | `#fff` | same | cards, chips, inputs, picker, empty box |
| `--ink` | `#1d2433` | same | body text, titles; header text on Śląsk |
| `--muted` | `#667085` | same | labels, meta lines, summary, footer, range text |
| `--line` | `#e4e1d8` | same | borders of chips, cards, inputs, dividers |
| `--accent` | `#0b6e8a` ("morski – Gdynia") | `#f5c400` | header band, active chip fill, links, focus borders, spinner |
| `--accent-soft` | `#e3f1f5` | `#fdf5cc` | category tags, "Wczytuję dalej…" bar, picker in-range days, search focus ring |
| `--accent-ink` | `var(--accent)` = `#0b6e8a` | `#7a5a00` | text on soft accent and links on Śląsk (yellow text would not read); active region chip text |
| `--warm` | `#c2551b` | same | "Bilety" button fill, kid/nearby/closed/cancelled tag text, footer warning |

Literal colours (no token):

- tag `.tag.src` background `#f0eee8`, text `--muted` (hover `--ink`)
- tag `.tag.kid` background `#fdeee4`, text `--warm`
- footer status: ok `#2f7d32`, error `#b42318`, warn `--warm`
- header text and active chip text `#fff`; header chip border `rgba(255,255,255,.55)` (Śląsk: `rgba(29,36,51,.45)`)
- picker shadow colour `rgba(29,36,51,.18)`

Śląsk overrides: header text `--ink`; header chips `--ink` text, active header chip `--ink` fill with
`--accent` (yellow) text; links, tags, `.cal`, `.partial`, title hover use `--accent-ink`;
`.tag.src` stays `--muted`; `.title` stays `--ink`; `.buy` text stays `#fff`; active filter chips
(`.chips button.on`) use `--ink` text on yellow.

## Type

- Family: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` (set on `:root`), inherited everywhere (`font: inherit` on controls).
- Base size: browser default (16px).
- `h1` (header) `1.7rem`, letter-spacing `-.01em`; region word in `<span>` weight 400, opacity .8.
- Subtitle `.sub`: base size, opacity .85.
- Day heading `h2.day` `1.05rem` (bold), with `<small>` count in `--muted`, weight 400.
- Card title `.title` weight 600, no underline; time `.time` weight 700, `1.05rem`, tabular numerals; end time `.75rem` `--muted`.
- Meta `.meta` `.88rem` `--muted`; price `.88rem`; buttons in cards `.85rem`.
- Row label `.label` `.78rem` uppercase, letter-spacing `.06em`, `--muted`, width 52px.
- Chips `.9rem` (small chips `.84rem`); tags `.74rem`; footer `.82rem`; partial bar `.88rem`.

## Spacing, radii, shadows

- Content width: `.wrap` max 980px, centred, padding `0 16px`.
- `--radius: 12px` — cards, ongoing fold, empty box, picker.
- Radius 8px — inputs, search box, buttons `.buy`/`.cal`, partial bar, picker day cells.
- Radius 999px — chips, tags, `.ghost` button, picker nav and presets.
- Shadow: only the picker, `0 8px 24px rgba(29,36,51,.18)`. Cards are flat with a 1px `--line` border.
- Gaps: chip gap 6px; row gap `8px 12px`, row padding 4px 0; list gap 8px; card padding `12px 14px`, inner gap 12px; tags gap 4px.
- Header `.top` padding `22px 0 18px`; filter bar `.controls` padding 10px 0, bottom border `--line`.

## Component recipes (class names as in the code)

- **Chip** `.chips button`: `--card` bg, 1px `--line` border, `--ink` text, padding `6px 12px`, radius 999px; hover border `--accent`; active `.on` = `--accent` fill + border, white text (Śląsk: ink text). Count inside `<span class="n">` opacity .6, `.8em`. Small variant `.chips.small` padding `4px 10px`. Separator `.sep` 1px `--line` bar. "+ Okolice" chip `.okolice` dashed border, `--muted` text (solid when on).
- **Header chips** (`.region`, `.lang` inside `.top .tools`): transparent, white text, translucent white border; active = white fill, accent text (`--accent-ink`), region active weight 600. Region chips `3px 11px .84rem`; language chips `2px 9px .78rem`, separated by `|` at opacity .6.
- **Ghost button** `.ghost`: same as chip (used for "Odśwież dane ze stron" and "Wyczyść wyszukiwanie"); disabled opacity .55.
- **Search box** `.search`: magnifier SVG (stroke 1.75, 18px) absolutely at left 12px; input padding `10px 12px 10px 40px`, `1rem`, radius 8px; focus border `--accent` + 2px outline `--accent-soft`. City select `.city-filter` beside it: `.95rem`, padding `9px 10px`, radius 8px, max-width 45%.
- **Time inputs / date** `input[type=time]`: padding `5px 8px`, 1px `--line`, radius 8px.
- **Toggle** `.tog`: checkbox + label `.9rem` `--muted`.
- **Event card** `li.ev`: grid `64px 1fr auto`, gap 12px, `--card`, 1px `--line`, radius 12px, padding `12px 14px`. Columns: `.time` | title, `.meta` (venue · stage · city · until date · note), `.tags` | `.side` (right aligned column: `.price`, `.buy`, `.cal`). Cancelled card opacity .5, title struck through.
- **Tag** `.tag`: `.74rem`, padding `2px 8px`, radius 999px, `--accent-soft` bg, `--accent` text. Variants `.tag.kid` (warm), `.tag.src` (source link, `name ↗`).
- **Buy** `.buy`: `--warm` fill, white, `5px 10px`, radius 8px, `.85rem`, label "Bilety". **Calendar** `.cal`: `--card`, `--accent` text, 1px `--line`, `4px 10px`, radius 8px, label "📅 Do kalendarza".
- **Day heading** `h2.day`: sticky under the filter bar (`top: var(--controls-h)`), `--bg` background.
- **Ongoing fold** `details.ongoing`: card-like box (`--card`, border, radius 12px, padding `10px 14px`), summary bold; inner cards without border, separated by top `--line` border, grid `1fr auto` (no time column).
- **Summary line** `.summary`: `--muted`, margin `18px 0 8px`; loading state prepends a 12px spinner (2px `--accent` ring).
- **Partial bar** `.partial`: `--accent-soft` bg, `--accent` text, radius 8px, `.88rem`, 10px spinner; pending source names in `.pend` (`--muted`).
- **Empty state** `.empty`: padding 30px, centred, `--muted`, `--card`, 1px dashed `--line`, radius 12px; with a search it holds a `.ghost` "Wyczyść wyszukiwanie" button.
- **Range picker** `.picker`: popover under the "Zakres…" chip (left 64px), width 300px, padding 12px, `--card`, border, radius 12px, picker shadow. Head: round 32px nav buttons `‹` `›`, month name bold. Grid of day buttons 34px high, radius 8px; today bold with inset `--line` ring; days in range `--accent-soft`; start/end `--accent` fill white text; past days opacity .3. Presets as small round chips; hint `.78rem` `--muted`.
- **Footer** `.foot`: `.82rem` `--muted`, flex space-between; groups `.grp` each on its own line with bold `--ink` label ("Miejsca w Gdyni:") and source links joined by ` · `, each followed by status ✓ (`.ok`), `⚠ 0 wydarzeń` (`.warn`), `✗ błąd` (`.err`) or `…` (pending). Right side `.refresh-box`: ghost button + `<small>` note ("Dane z 19:42").

## Responsive

One breakpoint: `@media (max-width: 640px)` (phone). Desktop layout is a single centred 980px column.

Under 640px:

- header stacks: title block above the tools; region and language switches sit in one row;
- the filter bar stops being sticky (`.controls { position: static }`), day headings stick at top 0;
- row labels take the full width (label above its chips);
- search row wraps: city select goes full width under the search box;
- event card becomes `52px 1fr`; the side column (price, Bilety, calendar) moves under the text as a wrapping row;
- the range picker becomes a bottom sheet (fixed, full width, top corners rounded, padding `16px 16px 20px`, day cells 40px);
- refresh box aligns left.

No sidebar, no navigation menu, no drawer: the app is one page.
