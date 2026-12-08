import { useLayoutEffect, useRef, useState } from 'react'
import type { HTMLAttributes, ReactNode } from 'react'
import { exportCss } from './themes'
import type { Theme } from './themes'
import { PAGES } from './PortalFrame'
import type { PageId } from './PortalFrame'

export { fontLabel as fontName } from './themes'

/** Copies a theme's CSS to the clipboard. */
export const copyTheme = (t: Theme) => navigator.clipboard.writeText(exportCss(t))

/** Saves the theme file (e.g. duo.css). */
export function downloadTheme(t: Theme) {
  const url = URL.createObjectURL(new Blob([exportCss(t)], { type: 'text/css' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: t.file })
  a.click()
  URL.revokeObjectURL(url)
}

/** Renders a fixed-size screen scaled down to whatever width its box has. */
export function Scaled({ width, height, children, interactive = false }: { width: number; height: number; children: ReactNode; interactive?: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.3)
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / width))
    ro.observe(box.current!)
    return () => ro.disconnect()
  }, [width])
  return (
    <div ref={box} className={`relative w-full overflow-hidden ${interactive ? '' : 'mini-preview'}`} style={{ height: height * scale }}>
      <div className="absolute top-0 left-0 origin-top-left" style={{ width, transform: `scale(${scale})` }}>{children}</div>
    </div>
  )
}

/** Clickable wrapper that may contain real buttons (a <button> inside a <button> is invalid HTML). */
export function Clickable({ onClick, children, ...rest }: { onClick: () => void; children: ReactNode } & Omit<HTMLAttributes<HTMLDivElement>, 'onClick'>) {
  return <div role="button" tabIndex={0} onClick={onClick} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick() } }} {...rest}>{children}</div>
}

/** Browser window chrome around a preview. Painted by whatever theme scope it sits in. */
export function BrowserFrame({ url, children, className = '' }: { url: string; children: ReactNode; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-16 border border-primary-subtle bg-primary ${className}`}>
      <div className="flex h-9 items-center gap-1.5 border-b border-primary-subtle bg-secondary px-3">
        <span className="size-2.5 rounded-infinite" style={{ background: 'var(--red-400)' }} />
        <span className="size-2.5 rounded-infinite" style={{ background: 'var(--amber-400)' }} />
        <span className="size-2.5 rounded-infinite" style={{ background: 'var(--green-400)' }} />
        <span className="mx-auto rounded-infinite bg-primary px-4 text-body-mini-regular text-tertiary">{url}</span>
        <span className="w-10" />
      </div>
      {children}
    </div>
  )
}

/** Small round swatch showing a theme's accent over its surface. */
export function Orb({ t, size = 20 }: { t: Theme; size?: number }) {
  return (
    <span data-theme={t.id} className="relative block shrink-0 rounded-infinite border border-primary" style={{ width: size, height: size, background: 'var(--bg-secondary)' }}>
      <span className="absolute inset-[22%] rounded-infinite" style={{ background: 'var(--bg-accent-indigo)' }} />
    </span>
  )
}

/** Home / E-Approval switch for the E-Approval preview. Stops clicks from reaching a clickable card behind it. */
export function PageSwitch({ value, onChange, dark = false }: { value: PageId; onChange: (p: PageId) => void; dark?: boolean }) {
  return (
    <div role="tablist" aria-label="E-Approval page" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}
      className="inline-flex gap-0.5 rounded-infinite p-0.5 shadow-sm"
      style={dark ? { background: 'rgb(255 255 255 / 0.08)', border: '1px solid rgb(255 255 255 / 0.12)' } : { background: 'var(--bg-primary)', border: '1px solid var(--border-primary-subtle)' }}>
      {PAGES.map((p) => {
        const on = p.id === value
        return (
          <button key={p.id} type="button" role="tab" aria-selected={on} onClick={() => onChange(p.id)}
            className="cursor-pointer rounded-infinite px-3 py-1 text-body-mini-semibold transition"
            style={on
              ? (dark ? { background: 'var(--zinc-50)', color: 'var(--zinc-950)' } : { background: 'var(--bg-accent-indigo)', color: 'var(--text-primary-inverse)' })
              : { color: dark ? 'var(--zinc-400)' : 'var(--text-secondary)' }}>
            {p.path}
          </button>
        )
      })}
    </div>
  )
}
