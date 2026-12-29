# Component tokens — audit

A component token is a value a component reads from the theme instead of having it written in, so one theme can change a shape without touching the component. Before this audit two existed: `--badge-radius` (`rounded-badge`) and `--table-row-height` (`h-table-row`).

Duo needs more of them: pill buttons, 16px cards, taller controls. This page lists every fixed shape and size in the coded components, what Duo needs, and the tokens added in package 0.11.0. **Classic's values are today's values, so adding the tokens changes nothing for E-Approval.**

Sources: every `.tsx` file in [`../components/src/`](../components/src/) (2026-11-26), and the Duo style guide's components (Figma `CWIyerZWpc1pNJ6ZYyYJK3`: B/Button, B/Search, B/Select, B/FormField, B/Tab, B/SegmentedTab, B/Checkbox, B/KPICard, B/PRTable).

## Tokens

| Token | Utility | Used by | Classic (unchanged) | Duo | Duo source |
|---|---|---|---|---|---|
| `--button-radius` | `rounded-button` | Button, IconButton | 6px | full (pill) | B/Button |
| `--button-height-md` | `h-button-md` | Button, IconButton `md` | 32px | 40px (36px until 0.20.0) | Duo Components B/Button size 40 (default) |
| `--button-height-sm` | `h-button-sm` | Button, IconButton `sm` | 24px | 32px (28px until 0.20.0) | Duo Components B/Button size 32 |
| `--button-padding-md` / `--button-padding-sm` | `px-button-padding-md` / `-sm` | Button sides | 8px / 8px | 16px / 12px | B/Button (pills need room) |
| `--field-radius` | `rounded-field` | TextInput, TextArea, Dropdown trigger | 6px | 12px (a rounded rectangle, not a pill) | B/FormField, B/Select |
| `--search-radius` | `rounded-search` | TextInput with `type="search"` | 6px | full (pill) | B/Search. Search is a pill, form fields are rounded rectangles, as on Airbnb, Google and YouTube |
| `--field-height` | `h-field` | TextInput, Dropdown trigger | 32px | 40px (44px until 0.20.0) | Duo Components B/FormField, same height as the md button |
| `--field-padding` | `px-field-padding` | TextInput, Dropdown trigger sides | 8px | 12px | B/FormField |
| `--badge-border-width`, `--badge-height`, `--badge-padding`, `--badge-font-size`, `--badge-line-height` | `border-(length:--badge-border-width)`, `h-badge`, `px-badge-padding`, `text-(length:--badge-font-size)`, `leading-(--badge-line-height)` | Badge | 1px border, 20px high, 8px sides, 14/20px text | no border, 24px high, 10px sides, 12/16px text | Org Chart Studio's badges (borderless soft pills). Duo keeps its darker status text: OCS's bright text on soft tints is about 2.5:1 |
| `--chip-radius` | `rounded-chip` | Chip (default shape) | 6px | full | B/StatusChip, B/Tag |
| `--card-radius` | `rounded-card` | Shell content card, RadioCard, ToggleCard, Dialog, Callout | 8px | 16px | Decided in the foundations pass. RadioCard and ToggleCard keep their visible border in both themes: they sit on white forms, where Duo's soft shadow would hide their edge |
| `--card-border` | `border-card` | Shell content card | `border-primary-subtle` | transparent (the shadow replaces it) | B/KPICard |
| `--card-shadow` | `shadow-card` | Shell content card | none | `shadow-xs` (new: 0 2px 8px, 3% black) | B/Elevation/Soft |
| `--popover-radius` | `rounded-popover` | Menu panel, Dropdown list, Calendar card | 8px | 12px | B/Select (12px family) |
| `--checkbox-radius` | `rounded-checkbox` | Checkbox | 4px | 6px | B/Checkbox |
| `--checkbox-size-sm` (0.21.0) | `size-checkbox-sm` | Checkbox `size={14}` (table rows, multi-select Dropdown rows since 0.21.1) | 14px | 16px: one checkbox size in Duo (at 14px, 6px corners read almost like a radio) | Duo Components B/Checkbox |
| `--table-row-height` (exists) | `h-table-row` | Table rows | 36px | 48px (draft row 61px) | B/PRTable/Row |

### Focus tokens (0.20.0)

| Token | Utility | Classic / PayGenix | Duo |
|---|---|---|---|
| `--border-focus` | `border-focus`, `inset-ring-focus`, `outline-focus`, `ring-focus` | `indigo-500` | `indigo-500` |
| `--border-focus-halo` | `ring-focus-halo` (also `border-`, `outline-`) | `indigo-300` at 50% (not used) | `indigo-300` at 50% |

Components don't write a focus style themselves: they use the theme's `focus-ring` utility (`focus-visible:focus-ring`, `focus-within:focus-ring`). Classic and PayGenix keep the 2px `outline-focus` outline with a 2px gap. Duo draws a 3px `ring-focus-halo` halo right against the control, no gap. `focus-ring-bordered` adds Duo's 1px `--border-focus` edge, for controls whose edge changes on focus (Outline Default and Ghost buttons); in Classic it is the same as `focus-ring`. Fields turn their own edge `inset-ring-focus`, or keep it red in the error state.

Using it today (0.21.0): every component. `focus-ring-bordered`: Outline Default and Ghost buttons and icon buttons, outlined (Secondary) chips. `focus-ring-border` (new in 0.21.0): controls drawn with a CSS `border`. Duo turns that border `--border-focus` as well as the halo (an inset ring would draw a second line inside it), so every bordered control shows the 3:1 edge; Classic and PayGenix: the same outline as `focus-ring`. Used by unselected, non-error Checkbox and Radio (selected or indeterminate ones are filled, so halo only; error ones keep their red border), RadioCard and ToggleCard. Plain `focus-ring`: everything else. Launcher tiles and List filter chips also have a CSS border but are not yet decided, so they stay halo-only for now.

Each token goes into both theme files, so `npm run check-themes` keeps them in step. PayGenix gets Classic's values.

## Variants, not tokens

Some Duo differences change structure, not a value. They become an option on the component, and a Duo app chooses it.

| Component | Today | Duo | Proposed |
|---|---|---|---|
| Tabs | Underline tabs | Two pill styles: **dark pill** for page-level status tabs (B/Tab), **white pill in a grey track** for switching inside a card (B/SegmentedTab) | `variant="underline"` (default) · `"pill"` · `"segmented"` |
| Workspace shell | Labelled sidebar, one content card | Icon rail that can expand, cards straight on the page, large page title, round search button in the header | `layout="sidebar"` (default) · `"rail"` (added in 0.12.0) |

## Stays fixed in both themes

These match in Classic and Duo, or are too small to matter, so they keep their written values.

- Menu rows (6px), sidebar rows and breadcrumb items (4px), calendar day cells (4px)
- Fully round parts: avatars, radios, toggle switches, step indicators, the floating action button, notification dots
- Square avatar corners (2px / 4px), sidebar icon chips (4px), the loading shimmer
- Tooltip (6px) and Toast (6px): Duo has no design for them yet
- Bottom sheet top corners (already 16px)

## Decisions

Made with the design owner on 2026-11-26:

1. **Field height: 44px** (`spacing-11`), the closest step to the draft's 46px. *Changed in 0.20.0 to 40px with 40 / 32px buttons, to match the Duo Components Figma file.*
2. **Card edge: soft shadow.** Duo cards use the style guide's very soft shadow instead of a border. This adds one Foundations primitive, `shadow-xs` (0 2px 8px, 3% black). Classic's `--card-shadow` is `none`, so nothing changes there.
3. **Table rows: 48px** (`spacing-12`), more rows per screen than the draft's 61px.
4. **Field corners: 12px rounded rectangles.** Search fields are the exception: they're pills (`--search-radius`), so search stands out in headers and toolbars while form fields stack and align cleanly.

## How it was built

1. Added the tokens to `workspace.css`, `paygenix.css` and `duo.css`, with Classic's values matching what was written in, and `shadow-xs` to Foundations.
2. Replaced the written values in the components above with the new utilities.
3. Checked that Classic and PayGenix look exactly the same: every Storybook story in both themes was measured before and after (size, corners, borders, shadows, colours, padding of every element) and compared.
4. Added the Tabs variants (`variant="pill"` and `"segmented"`, plus a `count` on `Tab`).
5. Package 0.11.0: new tokens and a new prop, no breaking change.

The shell's `rail` layout follows as its own step, together with the Duo shell prototype.
