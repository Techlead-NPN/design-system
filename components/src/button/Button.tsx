import type { ComponentProps, ReactNode } from 'react'

export type ButtonHierarchy = 'primary' | 'outline' | 'ghost'
export type ButtonAccent = 'default' | 'danger' | 'blue'
export type ButtonSize = 'sm' | 'md'

export interface ButtonProps extends ComponentProps<'button'> {
  /** Primary = the one main action; Outline = secondary; Ghost = lowest emphasis. */
  hierarchy?: ButtonHierarchy
  accent?: ButtonAccent
  /** sm = 24px high, md = 32px high in Classic; 32 / 40px in Duo (`--button-height-*`). */
  size?: ButtonSize
  /** 14px icon before the label. */
  prefixIcon?: ReactNode
  /** 14px icon after the label. */
  suffixIcon?: ReactNode
  /** Keyboard shortcut hint shown after the label, e.g. "⌘O". */
  shortcut?: ReactNode
}

// Spec: projects/e-approval/components/button.md
// Focus comes from the theme (`focus-ring`): Classic a 2px outline with a gap, Duo a soft halo.
// Outline Default and Ghost take `focus-ring-bordered`, which adds Duo's 1px focus edge.
const base =
  'inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-button text-body-small-medium ' +
    'disabled:cursor-not-allowed disabled:text-disabled'

const focus: Record<ButtonHierarchy, Record<ButtonAccent, string>> = {
  primary: { default: 'focus-visible:focus-ring', danger: 'focus-visible:focus-ring', blue: 'focus-visible:focus-ring' },
  outline: { default: 'focus-visible:focus-ring-bordered', danger: 'focus-visible:focus-ring', blue: 'focus-visible:focus-ring' },
  ghost: { default: 'focus-visible:focus-ring-bordered', danger: 'focus-visible:focus-ring-bordered', blue: 'focus-visible:focus-ring-bordered' },
}

const sizes: Record<ButtonSize, string> = { sm: 'h-button-sm px-button-padding-sm', md: 'h-button-md px-button-padding-md' }

const styles: Record<ButtonHierarchy, Record<ButtonAccent, string>> = {
  primary: {
    default: 'bg-secondary text-secondary inset-ring inset-ring-primary enabled:hover:bg-primary-hover',
    danger: 'bg-danger text-primary-inverse enabled:hover:bg-danger-bolder',
    blue: 'bg-accent-indigo text-primary-inverse enabled:hover:bg-accent-indigo-bolder',
  },
  outline: {
    default: 'text-secondary inset-ring inset-ring-primary enabled:hover:bg-primary-hover',
    danger: 'text-danger inset-ring inset-ring-danger enabled:hover:bg-danger-subtle',
    blue: 'text-accent-indigo inset-ring inset-ring-accent-indigo enabled:hover:bg-accent-indigo-subtlest',
  },
  ghost: {
    default: 'text-secondary enabled:hover:bg-primary-hover',
    danger: 'text-danger enabled:hover:bg-danger-subtle',
    blue: 'text-accent-indigo enabled:hover:bg-accent-indigo-subtlest',
  },
}

// Shortcut hint: a 16px separator line and the hint text, tinted per accent.
const shortcutTone: Record<ButtonAccent, { line: string; text: string }> = {
  default: { line: 'border-primary-subtle', text: 'text-tertiary' },
  danger: { line: 'border-accent-blush', text: 'text-accent-blush' },
  blue: { line: 'border-accent-sky', text: 'text-accent-indigo-subtle' },
}

// One disabled rule per hierarchy, whatever the accent.
const disabled: Record<ButtonHierarchy, string> = {
  primary: 'disabled:bg-disabled disabled:inset-ring-0',
  outline: 'disabled:inset-ring-primary',
  ghost: '',
}

export function Button({
  hierarchy = 'primary',
  accent = 'default',
  size = 'md',
  prefixIcon,
  suffixIcon,
  shortcut,
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  // On a filled Blue or Danger button a tinted hint is unreadable, so it takes the label's color.
  const filledHint = hierarchy === 'primary' && accent !== 'default'
  return (
    <button
      type={type}
      className={`${base} ${sizes[size]} ${styles[hierarchy][accent]} ${focus[hierarchy][accent]} ${disabled[hierarchy]} ${className}`}
      {...rest}
    >
      {prefixIcon}
      {children}
      {suffixIcon}
      {shortcut != null && (
        <>
          <span aria-hidden="true" className={`h-4 border-l ${shortcutTone[accent].line}`} />
          <span className={`text-support-caption ${rest.disabled ? '' : filledHint ? 'text-primary-inverse' : shortcutTone[accent].text}`}>{shortcut}</span>
        </>
      )}
    </button>
  )
}
