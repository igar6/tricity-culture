# Tokens — Kultura Trójmiasto

Harvested from `public/style.css` (the only stylesheet; plain CSS, no framework, no theme package, no dark theme).
All custom properties are declared on `:root`. Values below are resolved.

## Colours

| Token | Value | Use |
|---|---|---|
| `--bg` | `#f6f4ef` | page background (warm off-white); also the sticky controls bar and sticky day headings |
| `--card` | `#fff` | cards, chips, inputs, ongoing box, empty state |
| `--ink` | `#1d2433` | body text, event titles, chip text |
| `--muted` | `#667085` | labels, meta lines, summary, price, footer text |
| `--line` | `#e4e1d8` | all 1px borders, controls bottom border |
| `--accent` | `#0b6e8a` | "morski – Gdynia": header background, links, active chip, hover borders, title hover, category tag text, loading spinner |
| `--accent-soft` | `#e3f1f5` | category tag background |
| `--warm` | `#c2551b` | "Bilety" button background, warm tag text |
| `--radius` | `12px` | cards, ongoing box, empty state |

Literal colours used outside the tokens:

| Value | Where |
|---|---|
| `#fff` | header text, active chip text, `.buy` text |
| `#f0eee8` | source tag (`.tag.src`) background |
| `#fdeee4` | warm tag (`.tag.kid`: "dla dzieci", "rezerwacja grupowa", "odwołane") background |
| `#2f7d32` | footer source OK mark `.foot .ok` ("✓") |
| `#b42318` | footer source error mark `.foot .err` ("✗ błąd") |

## Typography

- Family: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` (set on `:root`; inputs/buttons use `font: inherit`).
- Root size: browser default (16px). Sizes in rem/em:
  - header `h1`: `1.7rem`, `letter-spacing: -.01em`, bold; the second word in `<span>` is `font-weight: 400; opacity: .8`
  - header subtitle `.sub`: base size, `opacity: .85`
  - row label `.label`: `.78rem`, uppercase, `letter-spacing: .06em`, `--muted`, width `52px`
  - chips / ghost button: `.9rem`; small chips (categories): `.84rem`; count `.n`: `.8em`, `opacity: .6`
  - day heading `.day` (h2): `1.05rem`; its `small`: `--muted`, weight 400
  - event time `.time`: `1.05rem`, weight 700, `tabular-nums`; end time `small`: `.75rem`, block, `--muted`
  - event title `.title`: weight 600, no underline, `--ink`
  - meta `.meta`: `.88rem`, `--muted`
  - tag `.tag`: `.74rem`
  - price `.price`: `.88rem`; `.buy`: `.85rem`
  - toggles `.tog`: `.9rem`; range text `.9rem`
  - footer `.foot`: `.82rem`

## Spacing and layout

- Content column `.wrap`: `max-width: 980px; margin: 0 auto; padding: 0 16px`.
- Header `.top`: padding `22px 0 18px`.
- Controls `.controls`: sticky at top, `z-index: 5`, `padding: 10px 0`, bottom border `1px solid --line`.
- Filter row `.row`: flex wrap, gap `8px 12px`, padding `4px 0`. Chip group gap `6px`.
- Summary: margin `18px 0 8px`. Day heading: margin `22px 0 8px`, padding `6px 0`, sticky under the controls (`top: var(--controls-h)`).
- Event list `.list`: grid, gap `8px`.
- Footer `.foot`: margin `40px auto 30px`, flex wrap, space-between, gap `10px`.

## Radii

- `--radius` `12px` — cards and boxes
- `999px` — chips, ghost button, tags (pills)
- `8px` — inputs, `.buy` button

## Shadows

None. The design uses no box-shadow anywhere; separation is by 1px `--line` borders on `--bg`.

## Component recipes

- **Chip** (`.chips button`): `1px solid --line`, `--card` bg, `--ink` text, padding `6px 12px`, pill radius, `.9rem`. Hover: border `--accent`. **Active** (`.on`): bg and border `--accent`, text `#fff`. Small variant (`.chips.small`): padding `4px 10px`, `.84rem`, with a count `<span class="n">` after the label.
- **Ghost button** (`.ghost`, e.g. "Odśwież dane ze stron"): same as a chip.
- **Input** (date, time, search): `font: inherit`, padding `5px 8px`, `1px solid --line`, radius `8px`, `--card` bg. Search: `flex: 1 1 220px; min-width: 180px`.
- **Toggle** (`.tog`): label with a native checkbox, `.9rem`, `--muted`, gap `4px`.
- **Event card** (`li.ev`): grid `64px 1fr auto`, gap `12px`, `--card` bg, `1px solid --line`, radius `12px`, padding `12px 14px`. Columns: `.time` | title link + `.meta` + `.tags` | `.side` (price above the "Bilety" button, right aligned). Cancelled (`.cancelled`): `opacity: .5`, title struck through.
- **Tag** (`.tag`): pill, padding `2px 8px`, `--accent-soft` bg, `--accent` text. `.tag.src` (source link with "↗"): `#f0eee8` bg, `--muted` text, hover `--ink`. `.tag.kid`: `#fdeee4` bg, `--warm` text.
- **Primary action "Bilety"** (`a.buy`): `--warm` bg, `#fff` text, padding `5px 10px`, radius `8px`, `.85rem`; hover `filter: brightness(1.1)`.
- **Ongoing box** (`details.ongoing`): `--card` bg, `1px solid --line`, radius `12px`, padding `10px 14px`; `summary` weight 600; cards inside are flat: two columns `1fr auto`, no border except `border-top: 1px solid --line`, padding `10px 0 4px`. Starts closed.
- **Empty state** (`.empty`): padding `30px`, centred, `--muted`, `--card` bg, radius `12px`, `1px dashed --line`.
- **Loading** (`.summary.loading`): a 12px ring spinner (`2px solid --accent`, right side transparent, `.8s` linear spin) before the text.

## Responsive

One breakpoint: `@media (max-width: 640px)`; otherwise a single fluid column capped at 980px.

Under 640px:
- the controls bar stops being sticky (`position: static`), and day headings stick at `top: 0`;
- a row label `.label` takes the full width, so the chips wrap onto the next line under it;
- the event card becomes two columns `52px 1fr`; the `.side` (price, "Bilety") moves under the text in column 2, laid out as a row, left aligned.

There is no navigation, sidebar or menu button at any width.
