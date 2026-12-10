---
name: design-tokens
description: The Nuvoros CloudOps design tokens and how to use them - the Day shift (light) theme, surfaces and ink, the meaning of each colour role (verdigris = action, plum = human decision, ok blue, warn, danger, unknown with dashed edge), chart colours, the three font families and type styles, spacing, radii, sizes and shadows, plus tokens.css/tokens.json to install. Load before styling anything in a CloudOps frontend, choosing a colour, adding a theme, or setting up tokens in a new app.
---

# CloudOps design tokens

The source of truth is `tokens.json` next to this file. `tokens.css` is **generated** from it by
`build-tokens.mjs` (plain Node, no install): never edit the CSS by hand.

- Change a token: edit `tokens.json`, run `node build-tokens.mjs`, then regenerate each app's copy
  with `node build-tokens.mjs --out <app>/src/styles/tokens.css --no-font-import` (drop
  `--no-font-import` if the app doesn't load the fonts itself).
- Check copies (an app's `tokens.css`, the Design System artifact's `tokens.json`):
  `node build-tokens.mjs --check <file>...` exits 1 and lists every difference.
- In a new app, generate its copy as above and import it once at the root. Never redefine token
  values in components; if a value is missing, add a token here first.
- Styles with letter-spacing get a `--tracking-<style>` property next to `--type-<style>`, because the
  `font` shorthand can't carry it: `font: var(--type-panel); letter-spacing: var(--tracking-panel);`.

## Theme

- **Day shift** (white) is the only theme. Night shift (dark) was removed at the product owner's
  request (2026-11-28): don't add a dark theme, a theme toggle, `data-theme` switching or a
  `prefers-color-scheme: dark` block. Apps set `color-scheme: light` and keep the `ground` background.
- All text pairs pass WCAG AA (4.5:1), and control borders and
  the focus ring hold 3:1.

## Surfaces and ink

| Token | Use |
|---|---|
| `ground` | page background behind panels and the shell |
| `surface` | panels, lists, tables, cards, sheets, with a faint `line` edge and `radius-lg`. No shadow, no rule under the panel heading. |
| `surface-sunken` | wells: logs, diffs, code; avatar and icon tiles. Not a table header band. |
| `surface-overlay` | menus, popovers, dialogs, always with `shadow-overlay` and `radius-lg` |
| `surface-hover` | hover ground for rows, nav links, list items and secondary buttons. Never `ground` for hover: in Day shift ground and surface are both near-white |
| `line` | hairlines and panel edges, drawn faint; prefer whitespace to a line. Decorative only |
| `line-strong` | **resting** edge of inputs, selects, the header search and the organisation switcher: they are found by their edge, so it must hold 3:1 (WCAG 1.4.11; `line` is 1.4:1). Inputs darken to `ink-faint` on hover. Also the hover edge of secondary buttons, which may rest on `line` because their label identifies them |
| `ink` / `ink-muted` / `ink-faint` | content / descriptions and inline labels / list meta lines, timestamps, table headers, placeholders |

## Colour roles (the rules people break)

| Role | Means | Never |
|---|---|---|
| `verdigris` (+ `-strong`, `-soft`, `on-verdigris`) | **action**: primary buttons, links, selection, active nav, focus | a status, a chart "good" colour |
| `plum` (+ `-soft`) | **a human decision** is pending or was made: Awaiting approval, approver names, the approval panel | a warning, decoration |
| `ok` (+ `-soft`) | healthy, succeeded, compliant, plan creates. **Blue**, so success never relies on red/green | — |
| `warn` (+ `-soft`) | degraded, drift, updates in place, budget near threshold, missing tags | errors |
| `danger` (+ `-soft`, `on-danger`) | failed, unhealthy, destroy, replace, denied, the Production marker **inside a confirm**, destructive confirm | ordinary emphasis; the Production tag in headers and scope bars (a quiet `line-strong` outline with the lock, since 2026-12-05) |
| `unknown` (+ `-soft`) | unknown, stale, unverified, reconciliation required. **Always with a dashed edge** | to soften "failed" |

- Text in a status colour sits on `surface` or its own `-soft` ground, nowhere else.
- Pills and callouts are borderless soft grounds; only `unknown` keeps an edge, dashed.
- Every status also carries a word and a glyph; colour is never the only signal.

## Customer identity

`customer-1 … customer-5` (+ `-soft`): indigo, olive, umber, magenta, ochre (product owner,
2026-12-05: "we might mistake and change settings for some other customer"). Each customer gets one,
auto-assigned (least used first) and changeable by an admin, plus a two-letter mark.

- Used only for **who this is**: the 4px band across the top of a customer workspace, and the mark
  (letters in `customer-n` on `customer-n-soft`) in the breadcrumb switcher, header, lists and every
  confirm dialog's "You are changing" line.
- Never a status, a chart series or an action. The hues avoid verdigris, plum, ok blue, warn, danger
  and unknown on purpose; don't add one that is close to a role colour.
- Always next to the customer's name and mark: the colour is a second cue, never the only one.

## Charts

`chart-1` (deep teal) for the selected or first series, then `chart-2` (ok blue), `chart-3` (ochre,
deliberately not plum), `chart-4` (slate, also Unallocated). They step **dark to light, about 10 L*
apart**, so series that sit next to each other differ in lightness, not only hue (WCAG 1.4.1), and each
is at least 3:1 on `surface` (1.4.11). At most four series: show the top three and fold the rest into
"Other"; Unallocated is always `chart-4` with a hatch. Every chart has a table alternative. Gridlines
`chart-grid`. Status colours are not series colours; a budget line is an `ink-faint` dashed reference labelled in text ink, and only a value over budget says so, in words (2026-12-05: red made every month look like a problem). (Until
NDP-243, chart-1 was verdigris and chart-3 ok blue: two series with the same lightness.)

## Type

- **Bricolage Grotesque** (`display`) for page and section headings only; **IBM Plex Sans**
  (`sans`) for the interface; **JetBrains Mono** (`mono`) for anything a machine generated
  (account ids, ARNs, regions, resource addresses, job ids, logs, plan output).
- Page title `headline`; panel heading `panel` (display, 17px); dialog and empty-state titles
  `section`; card title `title`; list item title `body-strong`; default `body`; metadata and table
  headers `small` (sentence case); pill and badge labels, chip text and footers `caption` (12px; weight 600 on pills); eyebrows and scope keys `label` (the only uppercase, 0.08em
  tracking); metric values `figure` (display, 32px) with `font-variant-numeric: tabular-nums`;
  machine text `code` / `code-small` in tables and chips.
- `display` at most once per page (sign-in, overview greeting, empty states).

## Calm by default (product owner, 2026-12-05)

"Don't show it like things are alerting, that puts anyone in fear." Status colour marks the one item
it belongs to, small (a glyph, a pill), never a full-width banner over a page that is mostly fine.
Gather what needs a person into one plain-words list (the overview's "Worth a look"), and keep
progress (setup 6/7) as a quiet count. A `warn` or `danger` banner is for a page whose main content
is actually affected.

## Space, shape, size

Clean, not tabular (product owner, 2026-11-28): generous space, soft shapes, whitespace before lines.

- 4px grid: `space-1 … space-12`. Panel padding `space-6`; gaps between panels `space-5`, between
  sections `space-8`; page padding `space-10` (`space-4` on phones).
- Soft radii: `radius-pill` for pills, chips, plan counts, the header search and the Production tag;
  `radius-md` buttons, inputs and list-row hover; `radius-lg` panels, tiles, callouts, the scope bar
  and dialogs; `radius-sm` small buttons and icon tiles; `radius-xs` diff markers only.
- Controls `control` (36px); decisions (Approve, Apply) `control-lg` (40px). Table rows `row` (52px),
  `row-compact` (40px) when the user picks Compact; list items size to their content. Nav rail
  `shell-rail` (232px).

## Motion

Only the Running glyph turns. Respect `prefers-reduced-motion` (tokens.css does).
