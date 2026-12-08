import { useEffect, useState } from 'react'
import {
  IconArrowRight, IconBrandGithub, IconCheck, IconCode, IconCopy, IconEye, IconMoon, IconPalette,
  IconSearch, IconSparkles, IconSun, IconTerminal2, IconWand,
} from '@tabler/icons-react'
import { DSBadge, DSButton, DSIconButton, DSTextInput, DSToast } from '@ds'
import { PAGES, PortalFrame, PORTAL_H, PORTAL_W } from './PortalFrame'
import type { PageId } from './PortalFrame'
import { Detail } from './Detail'
import { buildPrompt } from './prompt'
import { allThemesCss, themes } from './themes'
import type { Theme } from './themes'
import { BrowserFrame, Clickable, Orb, PageSwitch, Scaled, copyTheme, fontName } from './ui'

const byId = (id: string) => themes.find((t) => t.id === id)!

type Copied = { id: string; kind: 'prompt' | 'css' } | null

/* ------------------------------------------------------------------ hero */

function Hero({ onOpen, onPrompt, copied }: { onOpen: (id: string, page?: PageId) => void; onPrompt: (t: Theme) => void; copied: Copied }) {
  const [active, setActive] = useState('duo')
  const [page, setPage] = useState<PageId>('home')
  const [auto, setAuto] = useState(true)
  const t = byId(active)

  useEffect(() => {
    if (!auto) return
    const id = setInterval(() => setActive((a) => themes[(themes.findIndex((x) => x.id === a) + 1) % themes.length].id), 3200)
    return () => clearInterval(id)
  }, [auto])

  const pick = (id: string) => { setAuto(false); setActive(id) }
  const ink = { color: 'var(--zinc-50)' }
  const muted = { color: 'var(--zinc-400)' }

  return (
    <header className="relative overflow-hidden" style={{ background: 'var(--zinc-950)' }}>
      {/* Glows follow the theme on show */}
      <div className="pointer-events-none absolute inset-0 transition-[background] duration-1000" style={{
        background: `radial-gradient(60% 50% at 15% 10%, color-mix(in srgb, var(--${t.accent}-500) 35%, transparent), transparent 70%),
                     radial-gradient(50% 45% at 90% 30%, color-mix(in srgb, var(--${t.accent}-300) 22%, transparent), transparent 70%)`,
      }} />
      <div className="pointer-events-none absolute inset-0 opacity-40" style={{ backgroundImage: 'linear-gradient(var(--zinc-800) 1px, transparent 1px), linear-gradient(90deg, var(--zinc-800) 1px, transparent 1px)', backgroundSize: '56px 56px', maskImage: 'radial-gradient(ellipse at 50% 0%, black 20%, transparent 70%)' }} />

      <div className="relative mx-auto max-w-[1320px] px-6 pt-20 pb-16 text-center">
        <span className="float-in inline-flex items-center gap-2 rounded-infinite px-3 py-1 text-body-mini-semibold" style={{ ...ink, background: 'rgb(255 255 255 / 0.08)', border: '1px solid rgb(255 255 255 / 0.12)' }}>
          <IconSparkles size={14} style={{ color: `var(--${t.accent}-300)` }} /> Free for every dev · AI-ready · Built on Techlead DS
        </span>
        <h1 className="float-in mx-auto mt-6 max-w-4xl text-display-mobile lg:text-display-desktop" style={{ ...ink, animationDelay: '80ms' }}>
          Pick a look.<br />
          <span className="bg-clip-text text-transparent transition-all duration-700" style={{ backgroundImage: `linear-gradient(90deg, var(--${t.accent}-300), var(--${t.accent}-500))` }}>Ship it with one prompt.</span>
        </h1>
        <p className="float-in mx-auto mt-6 max-w-2xl text-body-large-regular" style={{ ...muted, animationDelay: '160ms' }}>
          The design system's three official looks — Classic, Duo and PayGenix — on the same <code style={ink}>DS*</code> components.
          Copy the AI prompt and your coding agent sets it up exactly, rules included.
        </p>
        <div className="float-in mt-8 flex flex-wrap justify-center gap-3" style={{ animationDelay: '240ms' }}>
          <a href="#themes" className="inline-flex h-11 items-center gap-2 rounded-infinite px-5 text-body-medium-semibold transition hover:opacity-90" style={{ background: 'var(--zinc-50)', color: 'var(--zinc-950)' }}>
            Browse themes <IconArrowRight size={18} />
          </a>
          <button type="button" onClick={() => onPrompt(t)} className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-infinite px-5 text-body-medium-semibold transition hover:opacity-90" style={{ ...ink, background: `var(--${t.accent}-600)` }}>
            {copied?.id === t.id && copied.kind === 'prompt' ? <IconCheck size={18} /> : <IconWand size={18} />}
            {copied?.id === t.id && copied.kind === 'prompt' ? 'Prompt copied' : `Copy AI prompt · ${t.name}`}
          </button>
        </div>

        {/* Theme dock */}
        <div className="float-in mx-auto mt-12 flex max-w-5xl flex-wrap justify-center gap-2" style={{ animationDelay: '320ms' }}>
          {themes.map((x) => {
            const on = x.id === active
            return (
              <button key={x.id} type="button" onClick={() => pick(x.id)}
                className="relative inline-flex cursor-pointer items-center gap-2 overflow-hidden rounded-infinite py-1.5 pr-3.5 pl-1.5 text-body-small-medium transition"
                style={on ? { background: 'var(--zinc-50)', color: 'var(--zinc-950)' } : { ...muted, background: 'rgb(255 255 255 / 0.06)' }}>
                <Orb t={x} size={22} />{x.name}
                {on && auto && <span key={active} className="dock-progress absolute bottom-0 left-0 h-0.5" style={{ background: `var(--${x.accent}-500)` }} />}
              </button>
            )
          })}
        </div>

        {/* Big live preview */}
        <div className="float-in relative mx-auto mt-10 max-w-[1180px]" style={{ animationDelay: '400ms' }} onMouseEnter={() => setAuto(false)}>
          <div className="absolute -inset-4 rounded-24 opacity-60 blur-2xl transition-[background] duration-1000" style={{ background: `color-mix(in srgb, var(--${t.accent}-500) 30%, transparent)` }} />
          <div data-theme={t.id} className="theme-scope relative text-left">
            <BrowserFrame url={`e-approval.techlead.co${PAGES.find((p) => p.id === page)!.path} · ${t.name}`} className="shadow-xl">
              <Scaled width={PORTAL_W} height={PORTAL_H}><PortalFrame theme={t} page={page} /></Scaled>
            </BrowserFrame>
          </div>
          <div className="relative mt-5 flex flex-wrap items-center justify-center gap-3 text-body-small-regular" style={muted}>
            <PageSwitch dark value={page} onChange={(p) => { setAuto(false); setPage(p) }} />
            <span><b style={ink}>{t.name}</b> · {t.mode} · {fontName(t)} · {t.shape} corners</span>
            <button type="button" onClick={() => onOpen(t.id, page)} className="inline-flex cursor-pointer items-center gap-1 underline-offset-4 hover:underline" style={ink}>Open full preview <IconArrowRight size={14} /></button>
          </div>
        </div>
      </div>
    </header>
  )
}

/* ------------------------------------------------------------------ cards */

function ThemeCard({ t, i, onOpen, onPrompt, onCss, onTry, copied, trying }: {
  t: Theme; i: number; onOpen: (page: PageId) => void; onPrompt: () => void; onCss: () => void; onTry: () => void; copied: Copied; trying: boolean
}) {
  const did = (k: 'prompt' | 'css') => copied?.id === t.id && copied.kind === k
  const [page, setPage] = useState<PageId>('home')
  return (
    <article data-theme={t.id} className="theme-scope float-in group flex flex-col rounded-24 border border-primary-subtle p-3 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl" style={{ animationDelay: `${(i % 6) * 60}ms` }}>
      <div className="relative">
      <Clickable onClick={() => onOpen(page)} aria-label={`Open live preview of ${t.name}`} className="relative cursor-pointer overflow-hidden rounded-16 border border-primary-subtle">
        <div className="transition duration-500 group-hover:scale-[1.015]">
          <Scaled width={PORTAL_W} height={PORTAL_H}><PortalFrame theme={t} page={page} lazy /></Scaled>
        </div>
        <div className="absolute inset-0 flex items-end justify-center bg-linear-to-t from-[rgb(0_0_0/0.45)] to-transparent to-50% pb-5 opacity-0 transition duration-300 group-hover:opacity-100">
          <span className="flex items-center gap-1.5 rounded-infinite bg-primary px-4 py-2 text-body-small-semibold text-primary shadow-lg"><IconEye size={16} /> Open live preview</span>
        </div>
      </Clickable>
      <div className="absolute top-2 right-2"><PageSwitch value={page} onChange={setPage} /></div>
      </div>

      <div className="flex flex-1 flex-col gap-4 px-2 pt-5 pb-2">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="theme-heading text-heading-h6 text-primary">{t.name}</h3>
              <DSBadge state="accent">Official</DSBadge>
              {t.isNew && <DSBadge state="success">New</DSBadge>}
            </div>
            <p className="mt-1 line-clamp-2 text-body-small-regular text-secondary">{t.tagline}</p>
          </div>
          <DSBadge state="success">Free</DSBadge>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-body-mini-medium text-secondary">
          <span className="inline-flex items-center gap-1 rounded-infinite bg-secondary px-2.5 py-0.5">{t.mode === 'dark' ? <IconMoon size={12} /> : <IconSun size={12} />}{t.mode === 'dark' ? 'Dark' : 'Light'}</span>
          <span className="rounded-infinite bg-secondary px-2.5 py-0.5">themes/{t.file}</span>
          <span className="rounded-infinite bg-secondary px-2.5 py-0.5">Aa {fontName(t)}</span>
          <span className="rounded-infinite bg-secondary px-2.5 py-0.5 capitalize">{t.shape} corners</span>
        </div>

        <div className="mt-auto flex flex-wrap gap-2">
          <DSButton accent="blue" className="flex-1" prefixIcon={did('prompt') ? <IconCheck size={16} /> : <IconWand size={16} />} onClick={onPrompt}>{did('prompt') ? 'Prompt copied' : 'Copy AI prompt'}</DSButton>
          <DSButton hierarchy="outline" prefixIcon={did('css') ? <IconCheck size={16} /> : <IconCode size={16} />} onClick={onCss}>{did('css') ? 'Copied' : 'CSS'}</DSButton>
          <DSButton hierarchy="outline" prefixIcon={trying ? <IconCheck size={16} /> : <IconPalette size={16} />} onClick={onTry}>{trying ? 'On this page' : 'Try on page'}</DSButton>
        </div>
      </div>
    </article>
  )
}

/* ------------------------------------------------------------------ how it works */

function HowItWorks({ t, onPrompt, copied }: { t: Theme; onPrompt: () => void; copied: boolean }) {
  const lines = buildPrompt(t).split('\n')
  const steps = [
    { icon: IconPalette, title: 'Pick a theme', body: 'Browse, open the live preview, or try it on this very page.' },
    { icon: IconWand, title: 'Copy the AI prompt', body: 'It carries the full theme CSS, the import order, the build rules and a smoke test.' },
    { icon: IconTerminal2, title: 'Paste into your agent', body: 'Claude Code, Cursor or Copilot reads the repo docs, installs the package and applies the theme exactly.' },
  ]
  return (
    <section id="ai" className="border-t border-primary-subtle bg-primary">
      <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-6 py-24 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <DSBadge state="accent" icon={<IconSparkles size={12} />}>AI-ready</DSBadge>
          <h2 className="theme-heading mt-4 text-heading-h3 text-primary">One prompt. Your agent does the rest.</h2>
          <p className="mt-4 max-w-lg text-body-large-regular text-secondary">The prompt has everything inline, so the agent has nothing to guess. It still points at <code>foundations/BUILD_GUIDE.md</code> and the token files as the source of truth.</p>
          <ol className="mt-8 flex flex-col gap-5">
            {steps.map(({ icon: Icon, title, body }, i) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-12 bg-accent-indigo-subtlest text-accent-indigo"><Icon size={20} /></span>
                <div>
                  <div className="text-body-medium-semibold text-primary">{i + 1}. {title}</div>
                  <div className="text-body-small-regular text-tertiary">{body}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="overflow-hidden rounded-16 shadow-xl" style={{ background: 'var(--zinc-950)', color: 'var(--zinc-300)', border: '1px solid var(--zinc-800)' }}>
          <div className="flex items-center gap-2 px-4 py-3 text-body-small-medium" style={{ borderBottom: '1px solid var(--zinc-800)', color: 'var(--zinc-100)' }}>
            <IconTerminal2 size={16} /> prompt · {t.name}
            <span className="text-body-mini-regular" style={{ color: 'var(--zinc-500)' }}>{lines.length} lines</span>
            <DSButton size="sm" accent="blue" className="ml-auto" prefixIcon={copied ? <IconCheck size={14} /> : <IconCopy size={14} />} onClick={onPrompt}>{copied ? 'Copied' : 'Copy prompt'}</DSButton>
          </div>
          <pre className="relative max-h-[460px] overflow-hidden p-5 font-mono text-body-mini-regular whitespace-pre-wrap">
            {lines.slice(0, 34).join('\n')}
            <span className="absolute inset-x-0 bottom-0 h-32" style={{ background: 'linear-gradient(transparent, var(--zinc-950))' }} />
          </pre>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ page */

export function App() {
  const [site, setSite] = useState('classic')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const [openPage, setOpenPage] = useState<PageId>('home')
  const openAt = (id: string, page: PageId = 'home') => { setOpenPage(page); setOpen(id) }
  const [copied, setCopied] = useState<Copied>(null)
  const [toast, setToast] = useState<{ title: string; body: string } | null>(null)

  const list = themes.filter((t) =>
    q === '' || `${t.name} ${t.tagline} ${t.file} ${t.usedBy} ${fontName(t)}`.toLowerCase().includes(q.toLowerCase()))

  const flash = (id: string, kind: 'prompt' | 'css', title: string, body: string) => {
    setCopied({ id, kind }); setToast({ title, body })
    setTimeout(() => { setCopied(null); setToast(null) }, 2800)
  }
  const copyPrompt = async (t: Theme) => {
    await navigator.clipboard.writeText(buildPrompt(t))
    flash(t.id, 'prompt', `AI prompt for ${t.name} copied`, 'Paste it into Claude Code, Cursor or any coding agent.')
  }
  const copyCss = async (t: Theme) => {
    await copyTheme(t)
    flash(t.id, 'css', `${t.file} copied`, `Or import @techlead-npn/design-system/tokens/${t.file} from the package.`)
  }
  const siteTheme = byId(site)

  return (
    <>
      <style>{allThemesCss}</style>
      <div data-theme={site} className="theme-scope min-h-screen transition-colors duration-500">
        <nav className="sticky top-0 z-40 border-b border-primary-subtle bg-primary/80 backdrop-blur-lg">
          <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-6 px-6">
            <a href="#" className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-8 bg-accent-indigo text-body-small-bold text-primary-inverse">TL</span>
              <span className="theme-heading text-body-medium-bold text-primary">Theme Market</span>
            </a>
            <div className="hidden gap-5 text-body-small-medium text-secondary md:flex">
              <a href="#themes" className="hover:text-primary">Themes</a>
              <a href="#ai" className="hover:text-primary">AI prompt</a>
              <a href="https://techlead-npn.github.io/design-system/" target="_blank" rel="noreferrer" className="hover:text-primary">Storybook</a>
            </div>
            <div className="ml-auto w-64"><DSTextInput aria-label="Search themes" placeholder="Search Classic, Duo, PayGenix…" prefix={<IconSearch size={16} />} value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <a href="https://github.com/Techlead-NPN/design-system" target="_blank" rel="noreferrer"><DSIconButton aria-label="GitHub"><IconBrandGithub size={18} /></DSIconButton></a>
          </div>
        </nav>

        <Hero onOpen={openAt} onPrompt={copyPrompt} copied={copied} />

        <main id="themes" className="mx-auto max-w-[1320px] scroll-mt-16 px-6 py-24">
          <div className="mb-10 flex flex-wrap items-end gap-6">
            <div className="flex-1">
              <h2 className="theme-heading text-heading-h3 text-primary">Three official looks</h2>
              <p className="mt-2 text-body-medium-regular text-tertiary">Internal apps use Classic or Duo; PayGenix is for its merchant dashboard (themes/CONTRACT.md). Each card wears its own theme — click to explore every component.</p>
            </div>
          </div>

          {list.length === 0 ? (
            <div className="rounded-24 border border-dashed border-primary p-16 text-center text-tertiary">
              No theme matches. <button type="button" className="cursor-pointer text-accent-indigo underline" onClick={() => setQ('')}>Clear search</button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {list.map((t, i) => (
                <ThemeCard key={t.id} t={t} i={i} onOpen={(page) => openAt(t.id, page)} onPrompt={() => copyPrompt(t)} onCss={() => copyCss(t)}
                  onTry={() => setSite(t.id)} copied={copied} trying={site === t.id} />
              ))}
            </div>
          )}
        </main>

        <HowItWorks t={siteTheme} onPrompt={() => copyPrompt(siteTheme)} copied={copied?.id === site && copied.kind === 'prompt'} />

        <footer className="border-t border-primary-subtle py-10 pb-28 text-center text-body-small-regular text-tertiary">
          Theme Market · free for every dev · built from <a className="text-accent-indigo" href="https://github.com/Techlead-NPN/design-system">Techlead-NPN/design-system</a>
        </footer>

        {/* Site-wide theme dock */}
        <div className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-infinite border border-primary-subtle bg-primary/90 py-1.5 pr-1.5 pl-4 shadow-xl backdrop-blur-lg">
          <span className="mr-2 hidden text-body-mini-semibold text-tertiary sm:inline">This page:</span>
          {themes.map((x) => (
            <button key={x.id} type="button" title={x.name} aria-label={`Apply ${x.name} to this page`} onClick={() => setSite(x.id)}
              className={`flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-infinite transition hover:scale-110 ${x.id === site ? 'ring-2 ring-accent-indigo' : ''}`}>
              <Orb t={x} size={22} />
            </button>
          ))}
          <span className="ml-2 hidden rounded-infinite bg-secondary px-3 py-1 text-body-mini-semibold text-primary md:inline">{siteTheme.name}</span>
        </div>
      </div>

      {open && <Detail key={openPage} startTab={openPage} t={byId(open)} onClose={() => setOpen(null)} onPick={setOpen} onPrompt={() => copyPrompt(byId(open))} onCss={() => copyCss(byId(open))} copied={copied} />}

      {toast && (
        <div className="fixed right-6 bottom-24 z-[60] float-in" data-theme={site}>
          <DSToast status="success" title={toast.title} description={toast.body} onClose={() => setToast(null)} className="bg-primary! shadow-xl" />
        </div>
      )}
    </>
  )
}
