/*
 * The design system's three official themes, read straight from themes/*.css.
 *
 * Nothing here defines a value: the gallery takes each file's `:root` variables
 * and `@utility` text styles and scopes them to `[data-theme="<id>"]`, so a
 * preview shows exactly what an app importing that file gets.
 * Which app uses which theme is in themes/CONTRACT.md.
 */
import classicCss from '../../themes/classic.css?raw'
import duoCss from '../../themes/duo.css?raw'
import paygenixCss from '../../themes/paygenix.css?raw'

export interface Theme {
  id: string
  name: string
  tagline: string
  /** File in themes/ and in the package's tokens/ folder. */
  file: string
  /** Raw CSS of that file. */
  css: string
  /** Who uses it (themes/CONTRACT.md). */
  usedBy: string
  /** Docs an agent reads for this look, in order. */
  docs: string[]
  mode: 'light' | 'dark'
  /** Accent ramp, for the gallery's own glow only. */
  accent: string
  /** Corner style, for labels and for Portal's own radius variables in the preview. */
  shape: 'default' | 'soft'
  /** Typefaces to load (Google Fonts names) besides Inter. */
  fonts: string[]
  isNew?: boolean
}

/** Every custom property declared in the file's `:root` blocks (comments stripped). */
function rootVars(css: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const block of css.matchAll(/(?:^|\n):root\s*\{([\s\S]*?)\n\}/g))
    for (const m of block[1].replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim()
  return out
}

const fontSans = (css: string) => css.match(/--font-sans:\s*([^;]+);/)?.[1].trim() ?? '"Inter", ui-sans-serif, system-ui, sans-serif'

/** The theme's variables, plus the gallery's `--theme-font` / `--theme-scheme`. */
export function themeTokens(t: Theme): Record<string, string> {
  return { ...rootVars(t.css), '--theme-font': fontSans(t.css).replace('"Inter"', '"Inter Variable", "Inter"'), '--theme-scheme': t.mode }
}

/** The file's @utility blocks (text styles, shimmers), applied only inside the theme's scope. */
function scopedUtilities(t: Theme): string {
  const rules = [...t.css.matchAll(/@utility\s+([\w-]+)\s*\{([^}]*)\}/g)].map(
    ([, name, body]) => `  .${name} { ${body.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').trim()} }`)
  // `to ([data-theme])` stops at a nested theme, so a card in another theme keeps its own type.
  return `@scope ([data-theme="${t.id}"]) to ([data-theme]) {\n${rules.join('\n')}\n}`
}

/** CSS for one theme, scoped to `[data-theme="<id>"]`. */
export function themeCss(t: Theme): string {
  const body = Object.entries(themeTokens(t)).map(([k, val]) => `  ${k}: ${val};`).join('\n')
  return `[data-theme="${t.id}"] {\n${body}\n}\n${scopedUtilities(t)}`
}

/** The theme file itself, exactly as it ships. */
export const exportCss = (t: Theme) => t.css

const gf: Record<string, string> = {
  Inter: 'Inter:wght@400;500;600;700',
  'IBM Plex Sans Thai': 'IBM+Plex+Sans+Thai:wght@400;500;600;700',
}
export const fontsHref = (t: Theme) => `https://fonts.googleapis.com/css2?${['Inter', ...t.fonts].map((f) => `family=${gf[f]}`).join('&')}&display=swap`
export const fontLabel = (t: Theme) => ['Inter', ...t.fonts].join(' + ')

export const themes: Theme[] = [
  {
    id: 'classic', name: 'Classic', file: 'classic.css', css: classicCss, mode: 'light', accent: 'indigo', shape: 'default', fonts: [],
    tagline: 'The reference look: E-Approval and the internal apps that keep it. Calm neutrals, confident indigo.',
    usedBy: 'E-Approval and other internal apps that keep its look',
    docs: ['projects/e-approval/BUILD_GUIDE.md', 'projects/e-approval/DESIGN.md', 'projects/e-approval/patterns/app-shell.md'],
  },
  {
    id: 'duo', name: 'Duo', file: 'duo.css', css: duoCss, mode: 'light', accent: 'indigo', shape: 'soft', fonts: ['IBM Plex Sans Thai'], isNew: true,
    tagline: 'The softer look for new internal apps: 16px cards, borderless status pills, Inter with IBM Plex Sans Thai.',
    usedBy: 'new internal apps in the employee workspace',
    docs: ['workspace/README.md', 'themes/DUO.md', 'components/starter/leave/README.md'],
  },
  {
    id: 'paygenix', name: 'PayGenix', file: 'paygenix.css', css: paygenixCss, mode: 'light', accent: 'blue', shape: 'default', fonts: [],
    tagline: "PayGenix Merchant Dashboard: Classic's base with its own brand ramp, chart colours and denser tables.",
    usedBy: 'the PayGenix Merchant Dashboard',
    docs: ['projects/paygenix-merchant/BUILD_GUIDE.md', 'projects/paygenix-merchant/DESIGN.md'],
  },
]

/** All themes as one stylesheet, injected once by the app. */
export const allThemesCss = themes.map(themeCss).join('\n\n')
