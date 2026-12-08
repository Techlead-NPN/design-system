import { useEffect, useState } from 'react'
import { fontsHref, themeTokens } from './themes'
import type { Theme } from './themes'

/* The real Portal 2.0 /home page, snapshotted 1:1 by scripts/snapshot-portal.mjs
 * (DOM + compiled CSS). Each theme is overlaid as CSS variables, so the page is
 * pixel-identical to Portal under "Classic" and re-skinned otherwise. */

export const PORTAL_W = 1440
export const PORTAL_H = 900

let snapshot: Promise<string> | null = null
const loadSnapshot = () => (snapshot ??= fetch(`${import.meta.env.BASE_URL}portal-home.html`).then((r) => r.text()))

// Portal's own radius variables (it predates the theme files). Soft (Duo) follows the theme's card radius.
const portalRadius: Record<Theme['shape'], Record<string, string>> = {
  default: {},
  soft: { '--radius-lg': 'var(--card-radius)', '--radius-xl': 'var(--card-radius)', '--radius': 'var(--card-radius)' },
}

/** CSS that re-skins the Portal snapshot with a theme. Empty for the original look. */
export function portalThemeCss(t: Theme): string {
  if (t.id === 'classic') return ''
  const decl: string[] = []
  for (const [k, v] of Object.entries(themeTokens(t))) {
    decl.push(`${k}: ${v} !important;`)
    // Portal names text colors `--text-icon-*`; the DS calls them `--text-*`.
    if (k.startsWith('--text-')) decl.push(`--text-icon-${k.slice(7)}: ${v} !important;`)
    // Portal's Tailwind config reads `--rounded-N` for `rounded-N`.
    if (k.startsWith('--radius-') && /\d$/.test(k)) decl.push(`--rounded-${k.slice(9)}: ${v} !important;`)
  }
  for (const [k, v] of Object.entries(portalRadius[t.shape])) decl.push(`${k}: ${v} !important;`)
  return `:root, [data-theme="v2"] { ${decl.join(' ')} }
html, body, #root { background: var(--bg-secondary) !important; color-scheme: ${t.mode}; }
#root, #root *:not(svg):not(svg *) { font-family: ${themeTokens(t)['--theme-font']} !important; }`
}

export function PortalFrame({ theme, lazy = false }: { theme: Theme; lazy?: boolean }) {
  const [html, setHtml] = useState<string | null>(null)
  useEffect(() => { loadSnapshot().then(setHtml) }, [])
  if (!html) return <div className="bg-secondary" style={{ width: PORTAL_W, height: PORTAL_H }} />
  const doc = html.replace('<style id="theme-css"></style>',
    `<link rel="stylesheet" href="${fontsHref(theme)}" /><style id="theme-css">${portalThemeCss(theme)}</style>`)
  return (
    <iframe title={`Portal home — ${theme.name}`} srcDoc={doc} loading={lazy ? 'lazy' : 'eager'} tabIndex={-1}
      className="block border-0" style={{ width: PORTAL_W, height: PORTAL_H, pointerEvents: 'none' }} />
  )
}
