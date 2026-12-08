# Theme Market

A one-page gallery of the design system's three official themes — **Classic**, **Duo** and **PayGenix** — live at
https://techlead-npn.github.io/design-system/themes/ (published with Storybook by `.github/workflows/storybook.yml`).

- **Themes** (`src/themes.ts`): read straight from `themes/classic.css`, `themes/duo.css` and `themes/paygenix.css`. Each file's `:root` variables and `@utility` text styles are scoped to `[data-theme="<id>"]`, so a preview shows exactly what an app importing that file gets. Nothing in the gallery defines a value. Which app uses which theme: `themes/CONTRACT.md`.
- **Components**: the coded `DS*` components, straight from `../components/src`.
- **Portal preview** (`public/portal-home.html`): a 1:1 snapshot of E-Approval's `/home` (mock data) with each theme's variables overlaid (`src/PortalFrame.tsx`). E-Approval predates the theme files, so under Duo and PayGenix it shows their colours and type, not every shape.
- **AI prompt** (`src/prompt.ts`): "Copy AI prompt" gives a coding agent what it needs to set up the design system with one theme: the repo docs to read for that look, install, stylesheet order, look-specific rules, the build rules, a smoke test and a done checklist.

## Run

```bash
npm install
npm run dev   # http://localhost:5180
```

## Refresh the Portal snapshot

Start `portal-frontend` in mock mode, then run the script (it uses that repo's Playwright):

```bash
cd ../../portal-frontend && VITE_USE_MOCK_AUTH=true VITE_USE_MOCK_API=true npx vite --port 5174
node scripts/snapshot-portal.mjs http://localhost:5174 ../../portal-frontend
```

## Screenshots

With the dev server running: `node scripts/screenshots.mjs` rewrites `docs/screenshots/*.png`.

![Hero](docs/screenshots/1-hero.png)
![Themes](docs/screenshots/2-catalogue.png)
