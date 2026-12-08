import { useEffect, useState } from 'react'
import { fontsHref, themeTokens } from './themes'
import type { Theme } from './themes'

/* Real E-Approval pages, snapshotted 1:1 by scripts/snapshot-portal.mjs
 * (DOM + compiled CSS). Each theme is overlaid as CSS variables, so the page is
 * pixel-identical to Portal under "Classic" and re-skinned otherwise. */

export const PORTAL_W = 1440
export const PORTAL_H = 900

/** Pages snapshotted from E-Approval. Keep in sync with PAGES in scripts/snapshot-portal.mjs. */
export const PAGES = [
  { id: 'home', label: 'Home', path: '/home' },
  { id: 'e-approval', label: 'E-Approval', path: '/e-approval' },
] as const
export type PageId = (typeof PAGES)[number]['id']

const snapshots = new Map<PageId, Promise<string>>()
const loadSnapshot = (page: PageId) => {
  if (!snapshots.has(page)) snapshots.set(page, fetch(`${import.meta.env.BASE_URL}portal-${page}.html`).then((r) => r.text()))
  return snapshots.get(page)!
}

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

export function PortalFrame({ theme, page = 'home', lazy = false }: { theme: Theme; page?: PageId; lazy?: boolean }) {
  const [html, setHtml] = useState<{ page: PageId; text: string } | null>(null)
  useEffect(() => { let live = true; loadSnapshot(page).then((text) => live && setHtml({ page, text })); return () => { live = false } }, [page])
  if (!html || html.page !== page) return <div className="bg-secondary" style={{ width: PORTAL_W, height: PORTAL_H }} />
  const doc = html.text.replace('<style id="theme-css"></style>',
    `<link rel="stylesheet" href="${fontsHref(theme)}" /><style id="theme-css">${portalThemeCss(theme)}</style>`)
  return (
    <iframe title={`E-Approval ${page} — ${theme.name}`} srcDoc={doc} loading={lazy ? 'lazy' : 'eager'} tabIndex={-1}
      className="block border-0" style={{ width: PORTAL_W, height: PORTAL_H, pointerEvents: 'none' }} />
  )
}
