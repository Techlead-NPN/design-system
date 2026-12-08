/*
 * Builds a self-contained prompt that an AI coding agent (Claude Code, Cursor,
 * Copilot, …) can follow to set up the Techlead design system with one of its
 * official themes. Everything it needs is inline — install, stylesheet order,
 * the rules from foundations/BUILD_GUIDE.md — and it points at the repo files
 * as the source of truth so the agent reads them instead of guessing.
 */
import { fontLabel } from './themes'
import type { Theme } from './themes'

const REPO = 'https://github.com/Techlead-NPN/design-system'
const fence = '```'

/** What is specific to each look, beyond the shared setup. */
const lookNotes: Record<string, string> = {
  classic: `- Use Classic for **E-Approval** and internal apps that keep its look. Start every desktop screen from \`projects/e-approval/patterns/app-shell.md\`.
- \`projects/e-approval/BUILD_GUIDE.md\` lists which doc to read for which screen. It also says not to build a dark mode: Classic is light only.`,
  duo: `- Use Duo for a **new internal app** in the employee workspace. Copy the structure of the starter app in \`components/starter/leave/\` and follow \`workspace/README.md\`.
- Wrap the app in \`DSWorkspaceShell\` with \`layout="rail"\`.
- Before building a part the package doesn't have, check \`workspace/app-parts.md\`. If another app already built it, say so instead of building a second one.
- Thai is the main language. Load **Inter and IBM Plex Sans Thai** yourself, e.g. \`npm install @fontsource-variable/inter @fontsource/ibm-plex-sans-thai\` and import both in the entry file. Duo's \`--font-sans\` already lists both.
- Duo has no 700 weight. The bold text styles use 600, so never add \`font-bold\`.`,
  paygenix: `- Use PayGenix only for the **PayGenix Merchant Dashboard**. Follow \`projects/paygenix-merchant/BUILD_GUIDE.md\`.
- \`bg-brand\` and the brand ramp are for the logo and the email template only. Interactive colour is still \`accent-indigo\`.
- Chart series use the \`bg-data-visualize-*\` / \`fill-data-visualize-*\` colours, never the status colours.`,
}

export function buildPrompt(t: Theme): string {
  return `# Task: set up the Techlead design system with the "${t.name}" theme

Set up this project to use the Techlead design system (${REPO}) with its official **${t.name}** theme (\`themes/${t.file}\`), exactly as specified below. Do not improvise any color, spacing, radius or type value. If something you need is not covered here or in the repo docs, stop and ask me rather than picking a near match.

## 0. Read the source of truth first

Open the repo (\`git clone ${REPO}.git\`) and read these in order before writing any UI code:

1. \`CLAUDE.md\`: which kind of project this is, and the rules
2. \`foundations/BUILD_GUIDE.md\`: setup, token → class mapping (§3), rules (§4)
3. \`themes/CONTRACT.md\`: which app uses which theme
${t.docs.map((d, i) => `${i + 4}. \`${d}\``).join('\n')}

The \`.css\` files are the source of truth for values. ${t.name} is for ${t.usedBy}. Internal apps use Classic or Duo, and no app gets a theme of its own. If this project is none of these (a client project, say), stop and ask me which look to use.

## 1. Install

Stack: React 19+, Tailwind CSS v4 (\`@tailwindcss/vite\` or \`@tailwindcss/postcss\`), Tabler Icons.

The components are published to GitHub Packages. Create \`.npmrc\` in the project root:

${fence}ini
@techlead-npn:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=\${NPM_TOKEN}
${fence}

Then install:

${fence}bash
npm install @techlead-npn/design-system @tabler/icons-react
${fence}

\`NPM_TOKEN\` must be a GitHub personal access token with \`read:packages\`. If it is not set, ask me for it. Do not copy component source files or the theme file into the app instead.

## 2. Main stylesheet, in exactly this order

${fence}css
@import "tailwindcss";
@import "@techlead-npn/design-system/tokens/foundations.css";
@import "@techlead-npn/design-system/tokens/${t.file}";
@source "../node_modules/@techlead-npn/design-system/dist"; /* adjust the path to where this stylesheet sits */
${fence}

Import exactly one theme. Do not add any other \`@theme\` block, colour, or token definition, and do not override the theme's variables.

Typeface: ${fontLabel(t)}.

## 3. ${t.name}-specific rules

${lookNotes[t.id]}

## 4. Build rules (from foundations/BUILD_GUIDE.md §3–4, all must hold)

1. **Use only classes that come from the tokens.** Tailwind's palette and type scale are removed: \`bg-blue-500\`, \`text-sm\`, \`rounded-lg\`, \`xl:\` produce no CSS here.
2. **No arbitrary values for token-driven properties**: no \`bg-[#…]\`, \`p-[13px]\`, \`rounded-[10px]\`, \`text-[15px]\`, and no inline \`style\` colors or spacing. Arbitrary values are allowed only for a component's outer width/height and layout (grid templates, \`calc()\` widths).
3. **Spacing steps only:** \`0 0.5 1 1.5 2 2.5 3 3.5 4 5 6 7 8 9 10 11 12 14 16 20 24 28 32 36 40 44 48 52 56 60 64 72 80 96\`.
4. **Text = one text-style class**, e.g. \`text-heading-h5\`, \`text-body-small-medium\`, \`text-body-mini-regular\`, \`text-support-label\`, \`text-support-caption\`. Never add \`font-bold\`, \`leading-*\` or \`tracking-*\` on top.
5. **Shapes come from component tokens**: use the components, and \`rounded-card\` / \`rounded-badge\` / \`h-table-row\` and the other names in \`themes/COMPONENT_TOKENS.md\` for your own parts, so the theme decides corners and sizes.
6. **Color by meaning:** \`accent-indigo\` is the interactive color. Status uses \`success | warning | danger | info | idle | urgent\`, taking bg, text and border from the same family, and never color alone. The other accents (\`sky ocean emerald teal sun fuchsia blossom blush peach stone\`) are decorative only (avatars, sidebar icons).
7. **Focus ring** on every custom interactive element: \`focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-indigo\`.
8. **Icons** are Tabler (\`@tabler/icons-react\`) and get their color from the text color.
9. **Reuse before you build.** Import coded components from the package. Every export has a \`DS\` prefix (\`DSButton\`, \`DSBadge\`, \`DSTextInput\`, \`DSDropdown\`, \`DSTable\`, \`DSToast\`, \`DSWorkspaceShell\`, …). Check the full list in \`components/src/index.ts\`, the props in \`components/src/<family>/*.tsx\`, and the examples in the \`*.stories.tsx\` files or the live Storybook at https://techlead-npn.github.io/design-system/ (pick **${t.name}** in the toolbar).
10. **If nothing fits, stop and say so.** Name the gap; never invent a value.

## 5. Smoke test: render this once to prove the setup

${fence}tsx
import { DSBadge, DSButton, DSTextInput } from '@techlead-npn/design-system'
import { IconPlus } from '@tabler/icons-react'

export function ThemeCheck() {
  return (
    <div className="min-h-screen bg-secondary p-8">
      <div className="mx-auto flex max-w-xl flex-col gap-4 rounded-card border border-primary-subtle bg-primary p-6">
        <h1 className="text-heading-h5 text-primary">${t.name}</h1>
        <p className="text-body-small-regular text-tertiary">If this card matches the ${t.name} theme in Storybook, the setup is right.</p>
        <DSTextInput label="Title" placeholder="Purchase request" />
        <div className="flex items-center gap-2">
          <DSButton accent="blue" prefixIcon={<IconPlus size={16} />}>Create</DSButton>
          <DSButton hierarchy="outline">Cancel</DSButton>
          <DSBadge state="success">Approved</DSBadge>
        </div>
      </div>
    </div>
  )
}
${fence}

Compare it with the same components in Storybook with **${t.name}** selected.

## 6. Definition of done

- [ ] The stylesheet imports are exactly as in step 2, with one theme.
- [ ] No hex/rgb colors, no Tailwind palette classes, no arbitrary \`[…]\` values for tokens. Check with: \`grep -rnE "#[0-9a-fA-F]{3,6}\\b|(bg|text|border)-(red|blue|green|gray|slate|zinc|indigo)-[0-9]|-\\[#|text-\\[|p-\\[|rounded-\\[" src\`
- [ ] Every interactive element is a \`DS*\` component or has the focus ring from rule 7.
- [ ] The \`ThemeCheck\` screen renders and matches Storybook.
- [ ] Report any gap you hit instead of working around it.
`
}
