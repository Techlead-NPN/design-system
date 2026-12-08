import { useEffect, useMemo, useState } from 'react'
import { IconArrowLeft, IconArrowRight, IconCheck, IconCode, IconComponents, IconCopy, IconDownload, IconLayoutDashboard, IconWand, IconX } from '@tabler/icons-react'
import { DSBadge, DSButton, DSIconButton, DSTab, DSTabs } from '@ds'
import { PAGES, PortalFrame, PORTAL_H, PORTAL_W } from './PortalFrame'
import type { PageId } from './PortalFrame'
import { ComponentSheet } from './ComponentSheet'
import { exportCss, themes, themeTokens } from './themes'
import type { Theme } from './themes'
import { BrowserFrame, Orb, Scaled, downloadTheme, fontName } from './ui'
import { buildPrompt } from './prompt'

type Tab = PageId | 'components' | 'tokens' | 'prompt'
type Copied = { id: string; kind: 'prompt' | 'css' } | null

/** Full-screen live preview. The whole modal wears the theme being previewed. */
export function Detail({ t, startTab = 'home', onClose, onPick, onPrompt, onCss, copied }: { t: Theme; startTab?: Tab; onClose: () => void; onPick: (id: string) => void; onPrompt: () => void; onCss: () => void; copied: Copied }) {
  const [tab, setTab] = useState<Tab>(startTab)
  const css = useMemo(() => exportCss(t), [t])
  const prompt = useMemo(() => buildPrompt(t), [t])
  const did = (k: 'prompt' | 'css') => copied?.id === t.id && copied.kind === k
  const tokens = themeTokens(t)
  const i = themes.findIndex((x) => x.id === t.id)
  const step = (d: number) => onPick(themes[(i + d + themes.length) % themes.length].id)

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', key)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', key); document.body.style.overflow = '' }
  })


  return (
    <div className="fixed inset-0 z-50 flex backdrop-blur-md" style={{ background: 'rgb(0 0 0 / 0.55)' }} role="dialog" aria-modal="true" aria-label={t.name} onClick={onClose}>
      <div data-theme={t.id} className="theme-scope float-in m-4 flex flex-1 flex-col overflow-hidden rounded-24 shadow-xl transition-colors duration-500" onClick={(e) => e.stopPropagation()}>
        <header className="flex shrink-0 items-center gap-3 border-b border-primary-subtle bg-primary px-5 py-3">
          <div className="flex gap-1">
            <DSIconButton variant="outline" aria-label="Previous theme" onClick={() => step(-1)}><IconArrowLeft size={16} /></DSIconButton>
            <DSIconButton variant="outline" aria-label="Next theme" onClick={() => step(1)}><IconArrowRight size={16} /></DSIconButton>
          </div>
          <div className="min-w-0 shrink">
            <div className="theme-heading flex items-center gap-2 text-heading-h6 text-primary">{t.name}<DSBadge state="success">Free</DSBadge></div>
            <div className="text-body-mini-regular text-tertiary">themes/{t.file} · {t.mode === 'dark' ? 'Dark' : 'Light'} · {fontName(t)} · {t.shape} corners</div>
          </div>
          <DSTabs className="mx-auto">
            {PAGES.map((p) => (
              <DSTab key={p.id} size={32} selected={tab === p.id} onClick={() => setTab(p.id)} prefixIcon={<IconLayoutDashboard size={16} />}>{p.path}</DSTab>
            ))}
            <DSTab size={32} selected={tab === 'components'} onClick={() => setTab('components')} prefixIcon={<IconComponents size={16} />}>Components</DSTab>
            <DSTab size={32} selected={tab === 'tokens'} onClick={() => setTab('tokens')} prefixIcon={<IconCode size={16} />}>Theme CSS</DSTab>
            <DSTab size={32} selected={tab === 'prompt'} onClick={() => setTab('prompt')} prefixIcon={<IconWand size={16} />}>AI prompt</DSTab>
          </DSTabs>
          <DSIconButton variant="outline" aria-label={`Download ${t.file}`} title={`Download ${t.file}`} onClick={() => downloadTheme(t)}><IconDownload size={16} /></DSIconButton>
          <DSButton accent="blue" prefixIcon={did('prompt') ? <IconCheck size={16} /> : <IconWand size={16} />} onClick={onPrompt}>{did('prompt') ? 'Prompt copied' : 'Copy AI prompt'}</DSButton>
          <DSIconButton aria-label="Close" onClick={onClose}><IconX size={16} /></DSIconButton>
        </header>

        <div className="min-h-0 flex-1 overflow-auto bg-secondary p-8">
          {PAGES.map((p) => tab === p.id && (
            <BrowserFrame key={p.id} url={`e-approval.techlead.co${p.path} · ${t.name}`} className="mx-auto max-w-[1360px] shadow-xl">
              <Scaled width={PORTAL_W} height={PORTAL_H}><PortalFrame theme={t} page={p.id} /></Scaled>
            </BrowserFrame>
          ))}
          {tab === 'components' && <div className="mx-auto max-w-[1300px]"><ComponentSheet /></div>}
          {tab === 'tokens' && (
            <div className="mx-auto grid max-w-[1300px] gap-6 lg:grid-cols-[1fr_360px]">
              <div className="overflow-hidden rounded-16 shadow-lg" style={{ background: 'var(--zinc-950)', color: 'var(--zinc-200)' }}>
                <div className="flex items-center gap-2 px-4 py-3 text-body-small-medium" style={{ borderBottom: '1px solid var(--zinc-800)' }}>
                  <IconCode size={16} /> themes/{t.file}
                  <span className="text-body-mini-regular" style={{ color: 'var(--zinc-500)' }}>· {Object.keys(tokens).length - 2} variables · as shipped in the package</span>
                  <DSButton size="sm" accent="blue" className="ml-auto" prefixIcon={did('css') ? <IconCheck size={14} /> : <IconCopy size={14} />} onClick={onCss}>{did('css') ? 'Copied' : 'Copy'}</DSButton>
                </div>
                <pre className="max-h-[68vh] overflow-auto p-5 font-mono text-body-mini-regular">{css}</pre>
              </div>
              <div className="flex flex-col gap-4">
                <div className="rounded-16 border border-primary-subtle bg-primary p-5">
                  <h4 className="theme-heading mb-4 text-body-medium-bold">Palette</h4>
                  <div className="grid grid-cols-2 gap-3">
                    {['--bg-secondary', '--bg-primary', '--bg-accent-indigo', '--bg-accent-indigo-subtlest', '--text-primary', '--text-tertiary', '--border-primary', '--bg-danger'].map((k) => (
                      <div key={k} className="flex items-center gap-2">
                        <span className="size-8 shrink-0 rounded-8 border border-primary-subtle" style={{ background: `var(${k})` }} />
                        <code className="truncate text-body-mini-regular text-secondary">{tokens[k]?.replace(/var\(--|\)/g, '')}</code>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-16 border border-primary-subtle bg-primary p-5 text-body-small-regular text-secondary">
                  <h4 className="theme-heading mb-2 text-body-medium-bold text-primary">Use it in 3 steps</h4>
                  <ol className="list-decimal space-y-1 pl-5">
                    <li>Import <code>tokens/foundations.css</code> from <code>@techlead-npn/design-system</code>.</li>
                    <li>Import <code>tokens/{t.file}</code> after it (one theme only).</li>
                    <li>Done — every <code>DS*</code> component takes the look. For {t.usedBy}.</li>
                  </ol>
                </div>
              </div>
            </div>
          )}
          {tab === 'prompt' && (
            <div className="mx-auto max-w-[1100px] overflow-hidden rounded-16 shadow-lg" style={{ background: 'var(--zinc-950)', color: 'var(--zinc-300)' }}>
              <div className="flex items-center gap-2 px-4 py-3 text-body-small-medium" style={{ borderBottom: '1px solid var(--zinc-800)', color: 'var(--zinc-100)' }}>
                <IconWand size={16} /> Paste into Claude Code, Cursor or any coding agent
                <span className="text-body-mini-regular" style={{ color: 'var(--zinc-500)' }}>· {prompt.split('\n').length} lines · imports the theme from the package</span>
                <DSButton size="sm" accent="blue" className="ml-auto" prefixIcon={did('prompt') ? <IconCheck size={14} /> : <IconCopy size={14} />} onClick={onPrompt}>{did('prompt') ? 'Copied' : 'Copy prompt'}</DSButton>
              </div>
              <pre className="max-h-[68vh] overflow-auto p-5 font-mono text-body-mini-regular whitespace-pre-wrap">{prompt}</pre>
            </div>
          )}
        </div>

        <footer className="flex shrink-0 items-center justify-center gap-2 border-t border-primary-subtle bg-primary px-5 py-2.5">
          {themes.map((x) => (
            <button key={x.id} type="button" title={x.name} onClick={() => onPick(x.id)}
              className={`flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-infinite transition ${x.id === t.id ? 'ring-2 ring-accent-indigo' : 'opacity-70 hover:opacity-100'}`}>
              <Orb t={x} size={22} />
            </button>
          ))}
        </footer>
      </div>
    </div>
  )
}
