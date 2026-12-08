/*
 * Snapshot E-Approval (Portal) pages 1:1 into public/portal-<name>.html.
 *
 * Opens a Portal dev server running in mock mode (no SSO, MSW data), signs in
 * with the mock button, then for each page in PAGES: waits for it, closes the
 * onboarding popups and saves the rendered DOM together with every compiled
 * stylesheet and inlined images. The gallery shows these files in an iframe
 * and overlays each theme's variables on top.
 *
 * Usage (Portal in mock mode on :5174):
 *   cd portal-frontend && VITE_USE_MOCK_AUTH=true VITE_USE_MOCK_API=true npx vite --port 5174
 *   node scripts/snapshot-portal.mjs [http://localhost:5174] [path/to/portal-frontend]
 */
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

/** Keep in sync with PAGES in src/PortalFrame.tsx. `title` is the document title once the page has loaded. */
const PAGES = [
  { name: 'home', path: '/home', title: 'Home' },
  { name: 'e-approval', path: '/e-approval', title: 'Requests' },
]

const here = path.dirname(fileURLToPath(import.meta.url))
const base = process.argv[2] ?? 'http://localhost:5174'
const portalDir = process.argv[3] ?? path.resolve(here, '../../../portal-frontend')
const { chromium } = createRequire(path.join(portalDir, 'package.json'))('playwright')

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })

// Mock sign-in (no password): the login page offers "Continue (Mock)" in mock mode.
await page.goto(`${base}/home`)
const mock = page.getByRole('button', { name: /continue \(mock\)/i })
await mock.waitFor({ timeout: 15000 }).then(() => mock.click()).catch(() => {})
await page.waitForURL(/\/home/, { timeout: 15000 }).catch(() => {})

for (const p of PAGES) {
  await page.goto(`${base}${p.path}`)
  await page.waitForFunction((t) => document.title === t, p.title, { timeout: 20000 })
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(1500)
  if (!page.url().endsWith(p.path)) throw new Error(`expected ${p.path}, landed on ${page.url()}`)

  // Close onboarding: tour, "what's new", LINE intro, toasts.
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: /^not now$/i }).click({ timeout: 500 }).catch(() => {})
    await page.waitForTimeout(300)
  }
  await page.evaluate(() => {
    document.querySelectorAll('.driver-popover, .driver-overlay, [data-sonner-toaster], [role="dialog"], [data-radix-popper-content-wrapper]').forEach((n) => n.remove())
  })
  await page.waitForTimeout(500)

  const doc = await page.evaluate(async () => {
    const toData = async (url) => {
      try {
        const blob = await (await fetch(url)).blob()
        return await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob) })
      } catch { return url }
    }
    const links = []
    let css = ''
    for (const s of document.styleSheets) {
      try { css += [...s.cssRules].map((r) => r.cssText).join('\n') + '\n' } catch { if (s.href) links.push(s.href) }
    }
    // Inline local url(...) assets referenced by CSS.
    for (const m of new Set([...css.matchAll(/url\(["']?(\/[^"')]+)["']?\)/g)].map((x) => x[1]))) {
      if (/\.(woff2?|ttf|otf)$/.test(m)) continue
      css = css.split(m).join(await toData(m))
    }
    const root = document.getElementById('root').cloneNode(true)
    for (const img of root.querySelectorAll('img')) {
      const src = img.getAttribute('src')
      if (src && !src.startsWith('data:')) img.setAttribute('src', await toData(new URL(src, location.href).href))
    }
    root.querySelectorAll('script, noscript').forEach((n) => n.remove())
    const attrs = (el) => [...el.attributes].map((a) => `${a.name}="${a.value.replace(/"/g, '&quot;')}"`).join(' ')
    return { html: root.outerHTML, css, links, htmlAttrs: attrs(document.documentElement), bodyAttrs: attrs(document.body) }
  })

  const out = `<!doctype html>
<html ${doc.htmlAttrs}>
<head>
<meta charset="utf-8" />
<!-- Snapshot of E-Approval ${p.path} (mock data), taken ${new Date().toISOString()} by scripts/snapshot-portal.mjs -->
${doc.links.map((h) => `<link rel="stylesheet" href="${h}" />`).join('\n')}
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=IBM+Plex+Sans+Thai:wght@400;500;600;700&display=swap" />
<style id="portal-css">${doc.css.replace(/<\/style/gi, '<\\/style')}</style>
<style id="theme-css"></style>
<style>html,body{overflow:hidden}*{pointer-events:none!important;animation:none!important;transition:none!important}</style>
</head>
<body ${doc.bodyAttrs}>
${doc.html}
</body>
</html>
`
  const file = path.resolve(here, `../public/portal-${p.name}.html`)
  writeFileSync(file, out)
  console.log(`${p.path} → ${path.basename(file)} (${(out.length / 1024).toFixed(0)} KB)`)
}

await browser.close()
