/*
 * Screenshots of the Theme Market for docs and PRs, into docs/screenshots/.
 *
 * Usage (gallery dev server on :5180): node scripts/screenshots.mjs [url] [path/to/portal-frontend]
 */
import { createRequire } from 'node:module'
import { mkdirSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const here = path.dirname(fileURLToPath(import.meta.url))
const url = process.argv[2] ?? 'http://localhost:5180/'
const portalDir = process.argv[3] ?? path.resolve(here, '../../../portal-frontend')
const { chromium } = createRequire(path.join(portalDir, 'package.json'))('playwright')
const out = path.resolve(here, '../docs/screenshots')
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
const shot = async (name) => { await page.mouse.move(2, 2); await page.screenshot({ path: path.join(out, `${name}.png`) }); console.log('saved', name) }
const settle = (ms = 1800) => page.waitForTimeout(ms)

await page.goto(url)
await page.waitForLoadState('networkidle')
// Hero: stop the rotation on one theme.
// The page scrolls smoothly; jump instantly so each shot is taken where it should be.
await page.addStyleTag({ content: 'html { scroll-behavior: auto !important }' })
const jump = (js) => page.evaluate(js)
await page.locator('header button', { hasText: /^Duo$/ }).click()
await jump(() => window.scrollTo(0, 0))
await settle(2500)
await shot('1-hero')

await jump(() => window.scrollTo(0, document.getElementById('themes').offsetTop - 64))
await settle(3500)
await shot('2-catalogue')

await jump(() => window.scrollTo(0, document.getElementById('ai').offsetTop - 64))
await settle()
await shot('3-ai-prompt-section')

const openTheme = async (name) => {
  await page.locator(`[aria-label="Open live preview of ${name}"]`).click()
  await settle(2500)
}
const tab = (label) => page.locator('[role=dialog] button', { hasText: new RegExp(`^${label}$`) }).click()

// Two E-Approval pages per theme, then Duo's components and prompt.
let n = 4
for (const name of ['Classic', 'Duo', 'PayGenix']) {
  await openTheme(name)
  for (const p of ['/home', '/e-approval']) {
    await tab(p); await settle(2000)
    await shot(`${n++}-${name.toLowerCase()}${p.replace('/', '-')}`)
  }
  if (name === 'Duo') {
    await tab('Components'); await settle(); await shot(`${n++}-duo-components`)
    await tab('AI prompt'); await settle(800); await shot(`${n++}-duo-ai-prompt`)
  }
  await page.keyboard.press('Escape')
  await settle(500)
}

await browser.close()
