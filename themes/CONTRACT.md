# Theme contract

A theme is one CSS file that gives the components their look. The components never use a raw colour; they use names such as `bg-primary`, `text-secondary` or `rounded-badge`. Any theme that defines those names restyles every component.

| Theme | Used by |
|---|---|
| [`classic.css`](classic.css) | Classic: E-Approval and other internal apps that keep its look. The reference theme. Called `workspace.css` until package 0.19.0; the package still ships that path as an alias until 1.0.0. |
| [`duo.css`](duo.css) | New internal apps that use the Duo look. Decisions and mapping in [`DUO.md`](DUO.md). |
| [`paygenix.css`](paygenix.css) | PayGenix Merchant Dashboard. An independent copy: a change in `classic.css` does not reach it. |

Internal apps use Classic or Duo; no app gets a theme of its own. A new theme is for a new look agreed for many apps, a product with a different brand, or a client.

## The rule

**A theme defines every name that `classic.css` defines.** That means:

1. Every CSS variable: the semantic colours in `:root` (`--text-primary`, `--bg-accent-indigo`, …), the component tokens (`--button-radius`, `--card-radius`, `--table-row-height`, … see [`COMPONENT_TOKENS.md`](COMPONENT_TOKENS.md)), and the variables in its `@theme` blocks that turn them into Tailwind classes.
2. Every `@utility`: the 30 text styles (`text-body-small-medium`, …) and the loading shimmers (`bg-loading-light`, …).
3. Every plain class rule: today the four `bg-*-subtle-A80` rules that ship the status fill as plain CSS, because Tailwind <4.2 never generates a utility for those uppercase class names (the components emit `bg-info-subtle-A80` and friends; a 4.1 app would render DSToast and DSAlert with no background). `ds-check-theme` checks them.

A theme may change any value and may add names of its own (PayGenix adds a brand ramp and chart colours). It may not leave a name out or rename one: a component that uses a missing name renders with no colour or the wrong size, and nothing warns you.

A theme changes the look (colours, type, radii, shadows, sizes set through tokens), not the structure. A component that should behave differently needs component work, not a theme.

## Making a new theme

1. Copy `classic.css` and rename it, e.g. `themes/<brand>.css`.
2. Change the values. Keep every name.
3. Run the check (below) until it passes.
4. In the app's stylesheet, import it instead of `classic.css`, after `foundations.css`.

A client's theme stays in the client's private repo, never in this repo, which is public.

## The check

The check compares a theme's names with `classic.css` and lists anything missing. It exits with code 1 if a name is missing.

In this repo (checks every theme in `themes/`; it also runs before every package publish):

```bash
cd components && npm run check-themes
```

In an app that installs `@techlead-npn/design-system` (0.8.0 or later), for example a client project:

```bash
npx ds-check-theme src/styles/client-theme.css
```

When a new name is added to `classic.css`, every other theme must add it too, or the check fails on the next publish.
